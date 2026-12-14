import { useEffect, useState } from "react";
import { Button, Col, Container, Form, Modal, Row, Table } from "react-bootstrap";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  FaCalendarDay,
  FaCalendarWeek,
  FaCircleCheck,
  FaRegClock,
  FaRegCalendarXmark,
  FaStar,
  FaUserXmark,
  FaBan,
  FaNotesMedical,
  FaTriangleExclamation,
} from "react-icons/fa6";
import { useLocation } from "react-router-dom";
import instance from "../components/axious";
import DoctorSchedule from "../components/DoctorSchedule";
import { Avatar, EmptyState, PageHeader, PageLoader, StatCard } from "../components/ui";
import { Stars } from "../components/Stars";
import { prettyDate, statusOf, todayLocal } from "../constants/slots";

const byTime = (a, b) => `${a.date}${a.slot}`.localeCompare(`${b.date}${b.slot}`);

// who the appointment is with, its date/time and the booking notes
const WhoWhen = ({ a }) => (
  <>
    <div className="d-flex align-items-center gap-2">
      <Avatar name={a.user?.fullname} size={32} />
      <div>
        <div className="fw-semibold">{a.user?.fullname || "N/A"}</div>
        <div className="small text-muted">{a.user?.email || "N/A"}</div>
      </div>
    </div>
  </>
);

const AppointmentTable = ({ items, emptyText, actions }) =>
  items.length === 0 ? (
    <EmptyState icon={FaRegCalendarXmark} title={emptyText} />
  ) : (
    <Table hover responsive className="table-modern">
      <thead>
        <tr>
          <th>Date &amp; time</th>
          <th>User</th>
          <th>Notes</th>
          <th>Status</th>
          <th className="text-end">Action</th>
        </tr>
      </thead>
      <tbody>
        {items.map((a) => {
          const status = statusOf(a);
          return (
            <tr key={a._id}>
              <td className="text-nowrap">
                <div>
                  {prettyDate(a.date)}
                  {a.date === todayLocal() && <span className="pill ms-2">Today</span>}
                </div>
                <div className="small text-muted d-flex align-items-center gap-1">
                  <FaRegClock /> {a.slot}
                </div>
              </td>
              <td><WhoWhen a={a} /></td>
              <td style={{ maxWidth: 280 }}>
                {a.notes ? (
                  <div className="appt-notes" title={a.notes}>{a.notes}</div>
                ) : (
                  <span className="text-muted small">—</span>
                )}
              </td>
              <td className="text-nowrap">
                <span className={status.className}>{status.label}</span>
                {a.status === "cancelled" && a.cancelledBy && (
                  <div className="small text-muted mt-1">by {a.cancelledBy === "user" ? "the user" : a.cancelledBy}</div>
                )}
              </td>
              <td className="text-end text-nowrap">{actions(a)}</td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );

const DoctorDashboard = () => {
  const { user } = useSelector((state) => state.user || {});
  const location = useLocation();
  const [appointments, setAppointments] = useState([]);
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // popups
  const [consult, setConsult] = useState(null); // { appointment, notes, prescription }
  const [confirm, setConfirm] = useState(null); // { appointment, status: "no_show" | "cancelled", reason }
  const [busy, setBusy] = useState(false);

  const load = () =>
    instance
      .get("/appointments/doctor/me")
      .then(({ data }) => {
        setAppointments(data?.appointments || []);
        setDoctor(data?.doctor || null);
        if (data?.doctor?._id) {
          instance
            .get(`/reviews/doctor/${data.doctor._id}`)
            .then((r) => setReviews(r.data.reviews || []))
            .catch(() => {});
        }
      })
      .catch((error) =>
        toast.error(error?.response?.data?.message || "Failed to load appointments")
      )
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  // coming from "Appointment times & leave" on the profile: jump to that section
  useEffect(() => {
    if (loading || location.hash !== "#availability") return;
    const timer = setTimeout(() => {
      document.getElementById("availability")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 400); // after the schedule has loaded
    return () => clearTimeout(timer);
  }, [loading, location.hash]);

  if (loading) {
    return <PageLoader />;
  }

  const today = todayLocal();
  const booked = appointments.filter((a) => (a.status || "booked") === "booked");
  const upcoming = booked.filter((a) => a.date >= today).sort(byTime);
  const needsUpdate = booked.filter((a) => a.date < today).sort(byTime);
  const history = appointments
    .filter((a) => (a.status || "booked") !== "booked")
    .sort(byTime)
    .reverse();
  const completedCount = appointments.filter((a) => a.status === "completed").length;

  const replace = (updated) =>
    setAppointments((list) => list.map((a) => (a._id === updated._id ? { ...a, ...updated } : a)));

  const saveConsultation = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await instance.put(`/appointments/${consult.appointment._id}/consultation`, {
        notes: consult.notes,
        prescription: consult.prescription,
      });
      replace(data.appointment);
      toast.success(data.message);
      setConsult(null);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Couldn't save");
    } finally {
      setBusy(false);
    }
  };

  const setStatus = async (appointment, status, reason = "") => {
    setBusy(true);
    try {
      const { data } = await instance.patch(`/appointments/${appointment._id}/status`, { status, reason });
      replace(data.appointment);
      toast.success(data.message);
      setConfirm(null);
      setConsult(null);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Couldn't update");
    } finally {
      setBusy(false);
    }
  };

  const openConsult = (a) =>
    setConsult({
      appointment: a,
      notes: a.consultation?.notes || "",
      prescription: a.consultation?.prescription || "",
    });

  // buttons for a booked appointment
  const bookedActions = (a) => (
    <>
      {a.date <= today && (
        <>
          <Button size="sm" className="me-2" onClick={() => openConsult(a)}>
            <FaCircleCheck className="me-1" /> Complete
          </Button>
          <Button
            size="sm"
            variant="outline-secondary"
            className="me-2"
            onClick={() => setConfirm({ appointment: a, status: "no_show", reason: "" })}
          >
            <FaUserXmark className="me-1" /> No-show
          </Button>
        </>
      )}
      {a.date >= today && (
        <Button
          size="sm"
          className="btn-soft-danger"
          variant=""
          onClick={() => setConfirm({ appointment: a, status: "cancelled", reason: "" })}
        >
          <FaBan className="me-1" /> Cancel
        </Button>
      )}
    </>
  );

  const historyActions = (a) =>
    a.status === "completed" ? (
      <Button size="sm" variant="outline-primary" onClick={() => openConsult(a)}>
        <FaNotesMedical className="me-1" />
        {a.consultation?.notes || a.consultation?.prescription ? "View / edit notes" : "Add notes"}
      </Button>
    ) : a.status === "no_show" ? (
      <Button size="sm" variant="link" onClick={() => openConsult(a)}>
        They came after all
      </Button>
    ) : (
      a.cancelReason && <span className="small text-muted" title={a.cancelReason}>“{a.cancelReason}”</span>
    );

  return (
    <>
      <PageHeader
        eyebrow={doctor ? doctor.department : "My schedule"}
        title={`Welcome, ${user?.fullname || "Doctor"}`}
        subtitle="Your appointments, the times people can book you, and your leave."
      />

      <Container className="pb-5">
        <Row className="g-3 mb-4">
          <Col sm={6} lg={3}>
            <StatCard icon={FaCalendarDay} value={upcoming.filter((a) => a.date === today).length} label="Today" />
          </Col>
          <Col sm={6} lg={3}>
            <StatCard icon={FaCalendarWeek} value={upcoming.length} label="Upcoming" />
          </Col>
          <Col sm={6} lg={3}>
            <StatCard icon={FaCircleCheck} value={completedCount} label="Completed" />
          </Col>
          <Col sm={6} lg={3}>
            <StatCard
              icon={FaStar}
              value={doctor?.ratingCount ? Number(doctor.ratingAvg).toFixed(1) : "—"}
              label={doctor?.ratingCount ? `Rating (${doctor.ratingCount} review${doctor.ratingCount === 1 ? "" : "s"})` : "No reviews yet"}
            />
          </Col>
        </Row>

        {needsUpdate.length > 0 && (
          <div className="surface mb-4">
            <h5 className="p-3 mb-0 border-bottom d-flex align-items-center gap-2">
              <FaTriangleExclamation className="text-warning" />
              Needs an update
              <span className="small text-muted fw-normal">Past visits still marked booked: did they come?</span>
            </h5>
            <AppointmentTable items={needsUpdate} emptyText="" actions={bookedActions} />
          </div>
        )}

        <div className="surface mb-4">
          <h5 className="p-3 mb-0 border-bottom">Upcoming appointments</h5>
          <AppointmentTable items={upcoming} emptyText="No upcoming appointments" actions={bookedActions} />
        </div>

        {/* appointment times, working days and leave */}
        <DoctorSchedule />

        <div className="surface mb-4">
          <h5 className="p-3 mb-0 border-bottom">History</h5>
          <AppointmentTable items={history} emptyText="No completed or cancelled appointments yet" actions={historyActions} />
        </div>

        <div className="surface p-4">
          <h5 className="mb-1">What users say</h5>
          {reviews.length === 0 ? (
            <p className="text-muted mb-0">No reviews yet. Users can rate you after a completed visit.</p>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="review-item">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">{r.userName}</span>
                  <span className="small text-muted">{new Date(r.createdAt).toLocaleDateString("en-IN")}</span>
                </div>
                <Stars value={r.rating} />
                {r.comment && <p className="mb-0 mt-1">{r.comment}</p>}
              </div>
            ))
          )}
        </div>
      </Container>

      {/* COMPLETE VISIT / CONSULTATION NOTES */}
      <Modal show={!!consult} onHide={() => !busy && setConsult(null)} centered size="lg">
        {consult && (
          <Form onSubmit={saveConsultation}>
            <Modal.Header closeButton={!busy}>
              <Modal.Title as="h5">
                {consult.appointment.status === "completed" ? "Consultation notes" : "Complete this visit"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="text-muted">
                <strong className="text-body">{consult.appointment.user?.fullname}</strong> ·{" "}
                {prettyDate(consult.appointment.date)} · {consult.appointment.slot}
              </p>
              {consult.appointment.notes && (
                <div className="mb-3">
                  <div className="small text-muted mb-1">Their booking note</div>
                  <div className="consult-box">{consult.appointment.notes}</div>
                </div>
              )}
              <Form.Group className="mb-3" controlId="consult-notes">
                <Form.Label>Consultation notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  maxLength={2000}
                  value={consult.notes}
                  onChange={(e) => setConsult({ ...consult, notes: e.target.value })}
                  placeholder="Findings, diagnosis, advice…"
                />
              </Form.Group>
              <Form.Group controlId="consult-prescription">
                <Form.Label>Prescription</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  maxLength={2000}
                  value={consult.prescription}
                  onChange={(e) => setConsult({ ...consult, prescription: e.target.value })}
                  placeholder={"e.g. Paracetamol 500 mg, twice a day after food, 3 days"}
                />
              </Form.Group>
              <p className="small text-muted mt-2 mb-0">Only you and this user can see these notes.</p>
            </Modal.Body>
            <Modal.Footer>
              {consult.appointment.status !== "completed" && (
                <Button
                  variant="link"
                  className="me-auto"
                  disabled={busy}
                  onClick={() => setStatus(consult.appointment, "completed")}
                >
                  Complete without notes
                </Button>
              )}
              <Button variant="light" onClick={() => setConsult(null)} disabled={busy}>
                Close
              </Button>
              <Button type="submit" disabled={busy || (!consult.notes.trim() && !consult.prescription.trim())}>
                {busy ? "Saving…" : consult.appointment.status === "completed" ? "Save notes" : "Save & complete"}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

      {/* NO-SHOW / CANCEL CONFIRMATION */}
      <Modal show={!!confirm} onHide={() => !busy && setConfirm(null)} centered>
        {confirm && (
          <>
            <Modal.Header closeButton={!busy}>
              <Modal.Title as="h5">
                {confirm.status === "no_show" ? "Mark as no-show?" : "Cancel this appointment?"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p>
                <strong>{confirm.appointment.user?.fullname}</strong> on{" "}
                <strong>{prettyDate(confirm.appointment.date)}</strong> at{" "}
                <strong>{confirm.appointment.slot}</strong>
                {confirm.status === "no_show"
                  ? " will be marked as not having come."
                  : " will be cancelled and the slot freed. They'll see it as cancelled by you."}
              </p>
              {confirm.status === "cancelled" && (
                <Form.Control
                  as="textarea"
                  rows={2}
                  maxLength={300}
                  placeholder="Reason (optional, shown to the user)"
                  value={confirm.reason}
                  onChange={(e) => setConfirm({ ...confirm, reason: e.target.value })}
                  aria-label="Reason"
                />
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" onClick={() => setConfirm(null)} disabled={busy}>
                Go back
              </Button>
              <Button
                variant={confirm.status === "cancelled" ? "danger" : "secondary"}
                disabled={busy}
                onClick={() => setStatus(confirm.appointment, confirm.status, confirm.reason)}
              >
                {confirm.status === "no_show" ? "Yes, no-show" : "Yes, cancel it"}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  );
};

export default DoctorDashboard;
