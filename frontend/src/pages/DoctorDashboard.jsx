import { useEffect, useState } from "react";
import { Badge, Card, Col, Container, Row, Spinner, Table } from "react-bootstrap";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import instance from "../components/axious";

const today = () => new Date().toISOString().slice(0, 10);

const AppointmentTable = ({ items, emptyText }) =>
  items.length === 0 ? (
    <p className="text-muted">{emptyText}</p>
  ) : (
    <Table striped bordered hover responsive>
      <thead>
        <tr>
          <th>Date</th>
          <th>Slot</th>
          <th>Patient</th>
          <th>Email</th>
        </tr>
      </thead>
      <tbody>
        {items.map((a) => (
          <tr key={a._id}>
            <td>
              {a.date} {a.date === today() && <Badge bg="success">Today</Badge>}
            </td>
            <td>{a.slot}</td>
            <td>{a.user?.fullname || "N/A"}</td>
            <td>{a.user?.email || "N/A"}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );

const DoctorDashboard = () => {
  const { user } = useSelector((state) => state.user || {});
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    instance
      .get("/appointments/doctor/me")
      .then(({ data }) => setAppointments(data?.appointments || []))
      .catch((error) =>
        toast.error(error?.response?.data?.message || "Failed to load appointments")
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );
  }

  const upcoming = appointments.filter((a) => a.date >= today());
  const past = appointments.filter((a) => a.date < today()).reverse();
  const doctor = appointments[0]?.doctor;

  return (
    <Container className="mt-4 mb-5">
      <h3 className="mb-1">Doctor Dashboard</h3>
      <p className="text-muted mb-4">
        Welcome, {user?.fullname}
        {doctor && ` · ${doctor.department}`}
      </p>

      <Row className="mb-4">
        <Col md={4} className="mb-3">
          <Card className="shadow-sm text-center">
            <Card.Body>
              <h2>{upcoming.filter((a) => a.date === today()).length}</h2>
              <div className="text-muted">Today</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className="shadow-sm text-center">
            <Card.Body>
              <h2>{upcoming.length}</h2>
              <div className="text-muted">Upcoming</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className="shadow-sm text-center">
            <Card.Body>
              <h2>{past.length}</h2>
              <div className="text-muted">Completed</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <h5>Upcoming appointments</h5>
      <AppointmentTable items={upcoming} emptyText="No upcoming appointments." />

      <h5 className="mt-4">Past appointments</h5>
      <AppointmentTable items={past} emptyText="No past appointments." />
    </Container>
  );
};

export default DoctorDashboard;
