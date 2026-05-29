import { Button, Card, Col } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import "./doctor.css";

const Doctor = ({ doctor }) => {

  const navigate = useNavigate();

  const { isAuthenticated } = useSelector(
    (state) => state.user || {}
  );

  if (!doctor) return null;

  const handleBooking = () => {

    if (!isAuthenticated) {
      toast.error("Please login to book appointment");
      navigate("/login");
      return;
    }

    navigate(`/book/${doctor?._id}`);
  };

  return (
    <Col md={6} lg={4} xl={3} className="mt-4 d-flex align-items-stretch">

      <Card className="doctor-card w-100 d-flex flex-column">

        {/* IMAGE */}
        <Link to={`/doctor/${doctor?._id}`}>
          <div className="doctor-img-wrapper">
            <Card.Img
              src={
                doctor?.photo
                  ? `http://localhost:5000${doctor.photo}`
                  : "https://via.placeholder.com/300x200?text=No+Image"
              }
              className="doctor-img"
            />
          </div>
        </Link>

        {/* BODY */}
        <Card.Body className="d-flex flex-column flex-grow-1 text-center">

          <Card.Title className="mt-2 mb-1 fw-semibold">
            Name: {doctor?.name || "Unknown Doctor"}
          </Card.Title>

          <Card.Text className="text-muted mb-3">
            Dep: {doctor?.department || "N/A"}
          </Card.Text>

          <Button
            variant="primary"
            className="mt-auto w-100"
            onClick={handleBooking}
          >
            Book Appointment
          </Button>

        </Card.Body>
      </Card>

    </Col>
  );
};

export default Doctor;