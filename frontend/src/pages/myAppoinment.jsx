import React, { useEffect, useState } from "react";
import { Button, Container, Row, Col, Modal } from "react-bootstrap";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import instance from "../components/axious";
import { FaRegClock, FaRegCalendarXmark, FaTrashCan, FaPlus } from "react-icons/fa6";
import { Avatar, EmptyState, PageHeader, PageLoader } from "../components/ui";
import AppointmentSummary from "../components/AppointmentSummary";
import { prettyDate } from "../constants/slots";

const today = () => new Date().toISOString().slice(0, 10);

const dateParts = (value) => {
  const d = new Date(`${value}T00:00:00`);
  return {
    day: d.toLocaleDateString("en-IN", { day: "2-digit" }),
    month: d.toLocaleDateString("en-IN", { month: "short" }),
    weekday: d.toLocaleDateString("en-IN", { weekday: "long" }),
    year: d.getFullYear(),
  };
};

const AppointmentCard = ({ appt, past, onCancel }) => {
  const d = dateParts(appt.date);
  return (
    <div className={`surface appt-card h-100 ${past ? "appt-past" : ""}`}>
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
        <span className="pill">
          <FaRegClock /> {appt.slot}
        </span>
        {appt.notes && <div className="appt-notes mt-2" title={appt.notes}>Notes: {appt.notes}</div>}
      </div>

      <Button
        variant="link"
        className="appt-cancel"
        onClick={() => onCancel(appt._id)}
        title={past ? "Remove from list" : "Cancel appointment"}
        aria-label={past ? "Remove from list" : "Cancel appointment"}
      >
        <FaTrashCan />
      </Button>
    </div>
  );
};

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // confirm modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // GET APPOINTMENTS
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

  // OPEN MODAL
  const confirmDelete = (id) => {
    setSelectedId(id);
    setShowModal(true);
  };

  // ACTUAL DELETE
  const handleDelete = async () => {
    try {
      await instance.delete(`/appointments/${selectedId}`);

      setAppointments((prev) => prev.filter((a) => a._id !== selectedId));

      toast.success("Appointment cancelled");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
    } finally {
      setShowModal(false);
      setSelectedId(null);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  const sorted = [...appointments].sort((a, b) =>
    `${a.date}${a.slot}`.localeCompare(`${b.date}${b.slot}`)
  );
  const upcoming = sorted.filter((a) => a.date >= today());
  const past = sorted.filter((a) => a.date < today()).reverse();
  const selected = appointments.find((a) => a._id === selectedId);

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
                  {upcoming.map((appt) => (
                    <Col md={6} xl={4} key={appt._id}>
                      <AppointmentCard appt={appt} onCancel={confirmDelete} />
                    </Col>
                  ))}
                </Row>
              </>
            )}

            {past.length > 0 && (
              <>
                <h5 className="mb-3 text-muted">Past</h5>
                <Row className="g-3">
                  {past.map((appt) => (
                    <Col md={6} xl={4} key={appt._id}>
                      <AppointmentCard appt={appt} past onCancel={confirmDelete} />
                    </Col>
                  ))}
                </Row>
              </>
            )}
          </>
        )}
      </Container>

      {/* CONFIRMATION MODAL */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title as="h5">
            {selected && selected.date < today() ? "Remove this appointment?" : "Cancel this appointment?"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {selected ? (
            <>
              <p className="mb-3">
                Your appointment with <strong>Dr. {selected.doctor?.name}</strong> on{" "}
                <strong>{prettyDate(selected.date)}</strong> at <strong>{selected.slot}</strong> will be{" "}
                {selected.date < today() ? "removed from your list" : "cancelled"}. This can't be undone.
              </p>
              <AppointmentSummary
                doctor={selected.doctor}
                date={selected.date}
                slot={selected.slot}
                notes={selected.notes}
              />
            </>
          ) : (
            "This appointment will be removed. This can't be undone."
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="light" onClick={() => setShowModal(false)}>
            Keep it
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            {selected && selected.date < today() ? "Yes, remove it" : "Yes, cancel it"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Appointments;
