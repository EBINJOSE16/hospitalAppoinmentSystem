import React, { useEffect, useState } from "react";
import {
  Card,
  Button,
  Container,
  Row,
  Col,
  Spinner,
  Modal,
} from "react-bootstrap";
import { toast } from "react-toastify";
import instance from "../components/axious";
import { useSelector } from "react-redux";
import {
  FaTrash,
  FaUserMd,
  FaClock,
  FaCalendarAlt,
  FaHospital,
} from "react-icons/fa";

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔥 modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const { user } = useSelector((state) => state.user || {});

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

      setAppointments((prev) =>
        prev.filter((a) => a._id !== selectedId)
      );

      toast.success("Appointment deleted");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
    } finally {
      setShowModal(false);
      setSelectedId(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <Container className="mt-4">
      <h3 className="mb-4">My Appointments</h3>

      {appointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <Row>
          {appointments.map((appt) => (
            <Col md={6} lg={4} key={appt._id} className="mb-3">
              <Card className="shadow-sm">
                <Card.Body>

                  {/* Doctor */}
                  <h5 className="d-flex align-items-center gap-2">
                    <FaUserMd />
                    Dr. {appt.doctor?.name || "Doctor not found"}
                  </h5>

                  {/* Department (NEW) */}
                  <p className="d-flex align-items-center gap-2 mb-1">
                    <FaHospital />
                    {appt.doctor?.department || "No Department"}
                  </p>

                  {/* Date */}
                  <p className="d-flex align-items-center gap-2 mb-1">
                    <FaCalendarAlt />
                    Date: {appt.date}
                  </p>

                  {/* Slot */}
                  <p className="d-flex align-items-center gap-2 mb-3">
                    <FaClock />
                    Slot: {appt.slot}
                  </p>

                  {/* Delete Button */}
                  <Button
                    variant="danger"
                    size="sm"
                    className="d-flex align-items-center gap-2"
                    onClick={() => confirmDelete(appt._id)}
                  >
                    <FaTrash />
                    Delete
                  </Button>

                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* 🔥 CONFIRMATION MODAL */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Are you sure you want to delete this appointment?
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>

          <Button variant="danger" onClick={handleDelete}>
            Yes, Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Appointments;