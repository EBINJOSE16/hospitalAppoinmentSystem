import { useEffect, useState } from "react";
import { Col, Container, Row, Table } from "react-bootstrap";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaCalendarDay, FaCalendarWeek, FaCircleCheck, FaRegClock, FaRegCalendarXmark } from "react-icons/fa6";
import instance from "../components/axious";
import { Avatar, EmptyState, PageHeader, PageLoader, StatCard } from "../components/ui";

const today = () => new Date().toISOString().slice(0, 10);

const AppointmentTable = ({ items, emptyText }) =>
  items.length === 0 ? (
    <EmptyState icon={FaRegCalendarXmark} title={emptyText} />
  ) : (
    <Table hover responsive className="table-modern">
      <thead>
        <tr>
          <th>Date</th>
          <th>Slot</th>
          <th>User</th>
        </tr>
      </thead>
      <tbody>
        {items.map((a) => (
          <tr key={a._id}>
            <td className="text-nowrap">
              {a.date}{" "}
              {a.date === today() && <span className="pill ms-1">Today</span>}
            </td>
            <td className="text-nowrap">
              <span className="d-inline-flex align-items-center gap-2">
                <FaRegClock className="text-muted" /> {a.slot}
              </span>
            </td>
            <td>
              <div className="d-flex align-items-center gap-2">
                <Avatar name={a.user?.fullname} size={32} />
                <div>
                  <div className="fw-semibold">{a.user?.fullname || "N/A"}</div>
                  <div className="small text-muted">{a.user?.email || "N/A"}</div>
                </div>
              </div>
            </td>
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
    return <PageLoader />;
  }

  const upcoming = appointments.filter((a) => a.date >= today());
  const past = appointments.filter((a) => a.date < today()).reverse();
  const doctor = appointments[0]?.doctor;

  return (
    <>
      <PageHeader
        eyebrow={doctor ? doctor.department : "My schedule"}
        title={`Welcome, ${user?.fullname || "Doctor"}`}
        subtitle="Here are the appointments booked with you."
      />

      <Container className="pb-5">
        <Row className="g-3 mb-4">
          <Col sm={4}>
            <StatCard icon={FaCalendarDay} value={upcoming.filter((a) => a.date === today()).length} label="Today" />
          </Col>
          <Col sm={4}>
            <StatCard icon={FaCalendarWeek} value={upcoming.length} label="Upcoming" />
          </Col>
          <Col sm={4}>
            <StatCard icon={FaCircleCheck} value={past.length} label="Completed" />
          </Col>
        </Row>

        <div className="surface mb-4">
          <h5 className="p-3 mb-0 border-bottom">Upcoming appointments</h5>
          <AppointmentTable items={upcoming} emptyText="No upcoming appointments" />
        </div>

        <div className="surface">
          <h5 className="p-3 mb-0 border-bottom">Past appointments</h5>
          <AppointmentTable items={past} emptyText="No past appointments" />
        </div>
      </Container>
    </>
  );
};

export default DoctorDashboard;
