import React, { useEffect, useState } from "react";
import { Button, Container, Row, Col, Modal, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import instance from "../components/axious";
import {
  FaRegClock,
  FaRegCalendarXmark,
  FaTrashCan,
  FaPlus,
  FaCalendarDays,
  FaBan,
  FaNotesMedical,
  FaStar,
  FaPen,
  FaUmbrellaBeach,
  FaCircleCheck,
} from "react-icons/fa6";
import { Avatar, EmptyState, PageHeader, PageLoader } from "../components/ui";
import AppointmentSummary from "../components/AppointmentSummary";
import { Stars, StarInput } from "../components/Stars";
import { prettyDate, statusOf, todayLocal } from "../constants/slots";
import "./book.css";
import "../components/doctorSchedule.css";

const dateParts = (value) => {
  const d = new Date(`${value}T00:00:00`);
  return {
    day: d.toLocaleDateString("en-IN", { day: "2-digit" }),
    month: d.toLocaleDateString("en-IN", { month: "short" }),
    weekday: d.toLocaleDateString("en-IN", { weekday: "long" }),
    year: d.getFullYear(),
  };
};

// has today's slot already started? ("09:00 AM - 10:00 AM")
const slotStarted = (date, slot) => {
  if (date !== todayLocal()) return false;
  const [time, modifier] = slot.split(" - ")[0].split(" ");
  let [h, m] = time.split(":").map(Number);
  if (modifier === "PM" && h !== 12) h += 12;
  if (modifier === "AM" && h === 12) h = 0;
  const start = new Date();
  start.setHours(h, m, 0, 0);
  return start < new Date();
};

const isUpcoming = (a) => (a.status || "booked") === "booked" && a.date >= todayLocal();

const AppointmentCard = ({ appt, onAction }) => {
  const d = dateParts(appt.date);
  const status = statusOf(appt);
  const upcoming = isUpcoming(appt);
  const hasConsult = appt.consultation?.notes || appt.consultation?.prescription;

  return (
    <div className="surface appt-wrap h-100">
      <div className={`appt-card ${upcoming ? "" : "appt-past"}`}>
        <div className="appt-date">
          <span className="appt-day">{d.day}</span>
          <span className="appt-month">{d.month}</span>
        </div>

        <div className="flex-grow-1 min-w-0">
          <div className="d-flex align-items-center gap-2 mb-1">
            <Avatar name={appt.doctor?.name} photo={appt.doctor?.photo} size={30} />
            <strong className="text-truncate">Dr. {appt.doctor?.name || "Doctor not found"}</strong>
          </div>
          <div className="small text-muted mb-2">
            {appt.doctor?.department || "No department"} · {d.weekday}, {d.year}
          </div>
          <div className="d-flex flex-wrap gap-2">
            <span className="pill"><FaRegClock /> {appt.slot}</span>
            <span className={status.className}>{status.label}</span>
          </div>
          {appt.notes && (
            <div className="appt-notes mt-2" title={appt.notes}>Notes: {appt.notes}</div>
          )}
          {appt.status === "cancelled" && (
            <div className="small text-muted mt-2">
              Cancelled by {appt.cancelledBy === "user" || !appt.cancelledBy ? "you" : `the ${appt.cancelledBy}`}
              {appt.cancelReason && <>: “{appt.cancelReason}”</>}
            </div>
          )}
          {appt.review && (
            <div className="mt-2 small d-flex align-items-center gap-2">
              <span className="text-muted">Your rating</span> <Stars value={appt.review.rating} size={12} />
            </div>
          )}
        </div>
      </div>

      <div className="appt-actions">
        {upcoming && (
          <>
            <Button size="sm" variant="outline-primary" onClick={() => onAction("reschedule", appt)}>
              <FaCalendarDays className="me-1" /> Reschedule
            </Button>
            <Button size="sm" className="btn-soft-danger" variant="" onClick={() => onAction("cancel", appt)}>
              <FaBan className="me-1" /> Cancel
            </Button>
          </>
        )}

        {appt.status === "completed" && (
          <>
            {hasConsult && (
              <Button size="sm" variant="outline-primary" onClick={() => onAction("consultation", appt)}>
                <FaNotesMedical className="me-1" /> Consultation
              </Button>
            )}
            <Button size="sm" variant={appt.review ? "light" : "primary"} onClick={() => onAction("review", appt)}>
              {appt.review ? <><FaPen className="me-1" /> Edit review</> : <><FaStar className="me-1" /> Rate doctor</>}
            </Button>
          </>
        )}

        {(appt.status === "booked" || !appt.status) && !upcoming && (
          <span className="small text-muted">Waiting for the doctor to update this visit</span>
        )}

        {!upcoming && (
          <Button
            variant="link"
            className="appt-cancel ms-auto"
            onClick={() => onAction("remove", appt)}
            title="Remove from list"
            aria-label="Remove from list"
          >
            <FaTrashCan />
          </Button>
        )}
      </div>
    </div>
  );
};

// choose a new date and free slot for the same doctor
const ReschedulePicker = ({ appt, value, onChange }) => {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    if (!value.date) {
      setInfo(null);
      return;
    }
    let alive = true;
    instance
      .get(`/appointments/booked-slots?doctorId=${appt.doctor?._id}&date=${value.date}`)
      .then(({ data }) => alive && setInfo(data))
      .catch(() => alive && setInfo(null));
    return () => {
      alive = false;
    };
  }, [appt.doctor?._id, value.date]);

  return (
    <>
      <Form.Label htmlFor="new-date">New date</Form.Label>
      <Form.Control
        id="new-date"
        type="date"
        min={todayLocal()}
        value={value.date}
        onChange={(e) => onChange({ date: e.target.value, slot: "" })}
        style={{ maxWidth: 240 }}
        className="mb-3"
      />

      {info && !info.available && (
        <div className="leave-alert" role="alert">
          <FaUmbrellaBeach size={20} />
          <div>{info.message}</div>
        </div>
      )}

      {info?.available && (
        <>
          <div className="mb-2">New time</div>
          <Row className="g-2">
            {info.slots.map((slot) => {
              const current = value.date === appt.date && slot === appt.slot;
              const taken = !current && info.bookedSlots.includes(slot);
              const started = slotStarted(value.date, slot);
              const off = current || taken || started;
              return (
                <Col xs={12} sm={6} key={slot}>
                  <button
                    type="button"
                    disabled={off}
                    onClick={() => onChange({ ...value, slot })}
                    className={`slot-btn ${off ? "booked" : value.slot === slot ? "selected" : "available"}`}
                  >
                    <FaRegClock />
                    <span>{slot}</span>
                    {current && <span className="slot-tag">Current</span>}
                    {taken && <span className="slot-tag">Booked</span>}
                    {!current && !taken && started && <span className="slot-tag">Passed</span>}
                    {value.slot === slot && <FaCircleCheck className="ms-auto" />}
                  </button>
                </Col>
              );
            })}
          </Row>
        </>
      )}
    </>
  );
};

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // which popup is open: { type: "cancel" | "remove" | "reschedule" | "consultation" | "review", appt }
  const [popup, setPopup] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [move, setMove] = useState({ date: "", slot: "" });
  const [review, setReview] = useState({ rating: 0, comment: "" });

  const fetchAppointments = async () => {
    try {
      const { data } = await instance.get("/appointments/my");
      setAppointments(data?.appointments || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const onAction = (type, appt) => {
    setReason("");
    setMove({ date: "", slot: "" });
    setReview({ rating: appt.review?.rating || 0, comment: appt.review?.comment || "" });
    setPopup({ type, appt });
  };

  const close = () => !busy && setPopup(null);

  const run = async (request, onDone) => {
    setBusy(true);
    try {
      const { data } = await request();
      toast.success(data.message);
      await onDone?.(data);
      setPopup(null);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const appt = popup?.appt;

  const doCancel = () =>
    run(() => instance.patch(`/appointments/${appt._id}/status`, { status: "cancelled", reason }), fetchAppointments);

  const doRemove = () =>
    run(
      () => instance.delete(`/appointments/${appt._id}`),
      () => setAppointments((prev) => prev.filter((a) => a._id !== appt._id))
    );

  const doReschedule = () =>
    run(() => instance.patch(`/appointments/${appt._id}/reschedule`, move), fetchAppointments);

  const doReview = () =>
    run(
      () =>
        appt.review
          ? instance.put(`/reviews/${appt.review._id}`, review)
          : instance.post("/reviews", { appointmentId: appt._id, ...review }),
      fetchAppointments
    );

  const doDeleteReview = () => run(() => instance.delete(`/reviews/${appt.review._id}`), fetchAppointments);

  if (loading) {
    return <PageLoader />;
  }

  const sorted = [...appointments].sort((a, b) =>
    `${a.date}${a.slot}`.localeCompare(`${b.date}${b.slot}`)
  );
  const upcoming = sorted.filter(isUpcoming);
  const past = sorted.filter((a) => !isUpcoming(a)).reverse();

  return (
    <>
      <PageHeader
        eyebrow="My appointments"
        title="Your appointments"
        subtitle={
          upcoming.length
            ? `You have ${upcoming.length} upcoming appointment${upcoming.length === 1 ? "" : "s"}.`
            : "You have no upcoming appointments."
        }
      >
        <Button as={Link} to="/book">
          <FaPlus className="me-2" /> Book new
        </Button>
      </PageHeader>

      <Container className="pb-5">
        {appointments.length === 0 ? (
          <div className="surface">
            <EmptyState
              icon={FaRegCalendarXmark}
              title="No appointments yet"
              text="Book a visit with one of our doctors. It only takes a minute."
            >
              <Button as={Link} to="/book">Book an appointment</Button>
            </EmptyState>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <>
                <h5 className="mb-3">Upcoming</h5>
                <Row className="g-3 mb-5">
                  {upcoming.map((a) => (
                    <Col md={6} xl={4} key={a._id}>
                      <AppointmentCard appt={a} onAction={onAction} />
                    </Col>
                  ))}
                </Row>
              </>
            )}

            {past.length > 0 && (
              <>
                <h5 className="mb-3 text-muted">Past &amp; cancelled</h5>
                <Row className="g-3">
                  {past.map((a) => (
                    <Col md={6} xl={4} key={a._id}>
                      <AppointmentCard appt={a} onAction={onAction} />
                    </Col>
                  ))}
                </Row>
              </>
            )}
          </>
        )}
      </Container>

      {/* CANCEL / REMOVE */}
      <Modal show={popup?.type === "cancel" || popup?.type === "remove"} onHide={close} centered>
        {appt && (
          <>
            <Modal.Header closeButton={!busy}>
              <Modal.Title as="h5">
                {popup.type === "cancel" ? "Cancel this appointment?" : "Remove this appointment?"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="mb-3">
                Your appointment with <strong>Dr. {appt.doctor?.name}</strong> on{" "}
                <strong>{prettyDate(appt.date)}</strong> at <strong>{appt.slot}</strong> will be{" "}
                {popup.type === "cancel"
                  ? "cancelled and the time freed for others."
                  : "removed from your list. This can't be undone."}
              </p>
              <AppointmentSummary doctor={appt.doctor} date={appt.date} slot={appt.slot} notes={appt.notes} />
              {popup.type === "cancel" && (
                <Form.Control
                  as="textarea"
                  rows={2}
                  maxLength={300}
                  className="mt-3"
                  placeholder="Reason (optional)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  aria-label="Reason"
                />
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" onClick={close} disabled={busy}>Keep it</Button>
              <Button variant="danger" onClick={popup.type === "cancel" ? doCancel : doRemove} disabled={busy}>
                {popup.type === "cancel" ? "Yes, cancel it" : "Yes, remove it"}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

      {/* RESCHEDULE */}
      <Modal show={popup?.type === "reschedule"} onHide={close} centered size="lg">
        {appt && (
          <>
            <Modal.Header closeButton={!busy}>
              <Modal.Title as="h5">Reschedule with Dr. {appt.doctor?.name}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="text-muted">
                Now: <strong className="text-body">{prettyDate(appt.date)}</strong> at{" "}
                <strong className="text-body">{appt.slot}</strong>
              </p>
              <ReschedulePicker appt={appt} value={move} onChange={setMove} />
              {move.date && move.slot && (
                <div className="booked-banner surface mt-3 mb-0">
                  <FaCalendarDays />
                  <div>
                    Move to <strong>{prettyDate(move.date)}</strong> at <strong>{move.slot}</strong>?
                  </div>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" onClick={close} disabled={busy}>Go back</Button>
              <Button onClick={doReschedule} disabled={busy || !move.date || !move.slot}>
                {busy ? "Saving…" : "Confirm new time"}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

      {/* CONSULTATION */}
      <Modal show={popup?.type === "consultation"} onHide={close} centered size="lg">
        {appt && (
          <>
            <Modal.Header closeButton>
              <Modal.Title as="h5">Consultation with Dr. {appt.doctor?.name}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="text-muted">{prettyDate(appt.date)} · {appt.slot}</p>
              {appt.consultation?.notes && (
                <>
                  <div className="fw-semibold mb-1">Doctor's notes</div>
                  <div className="consult-box mb-3">{appt.consultation.notes}</div>
                </>
              )}
              {appt.consultation?.prescription && (
                <>
                  <div className="fw-semibold mb-1">Prescription</div>
                  <div className="consult-box">{appt.consultation.prescription}</div>
                </>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" onClick={() => window.print()}>Print</Button>
              <Button onClick={close}>Close</Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

      {/* RATE / REVIEW */}
      <Modal show={popup?.type === "review"} onHide={close} centered>
        {appt && (
          <>
            <Modal.Header closeButton={!busy}>
              <Modal.Title as="h5">{appt.review ? "Edit your review" : `Rate Dr. ${appt.doctor?.name}`}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="text-muted mb-2">Your visit on {prettyDate(appt.date)}</p>
              <StarInput value={review.rating} onChange={(rating) => setReview({ ...review, rating })} />
              <Form.Control
                as="textarea"
                rows={3}
                maxLength={500}
                className="mt-3"
                placeholder="How was your visit? (optional)"
                value={review.comment}
                onChange={(e) => setReview({ ...review, comment: e.target.value })}
                aria-label="Review comment"
              />
              <p className="small text-muted mt-2 mb-0">
                Shown on the doctor's profile with your first name.
              </p>
            </Modal.Body>
            <Modal.Footer>
              {appt.review && (
                <Button variant="link" className="text-danger me-auto" onClick={doDeleteReview} disabled={busy}>
                  Delete review
                </Button>
              )}
              <Button variant="light" onClick={close} disabled={busy}>Cancel</Button>
              <Button onClick={doReview} disabled={busy || !review.rating}>
                {busy ? "Saving…" : appt.review ? "Save review" : "Submit review"}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  );
};

export default Appointments;
