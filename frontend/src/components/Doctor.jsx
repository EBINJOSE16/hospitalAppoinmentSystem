import { Button, Col } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaGraduationCap, FaBriefcaseMedical } from "react-icons/fa6";
import { fileUrl, initials } from "./ui";
import { RatingLine } from "./Stars";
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
    <Col sm={6} lg={4} xl={3} className="d-flex">

      <div className="doctor-card surface w-100">

        {/* IMAGE */}
        <Link to={`/doctor/${doctor?._id}`} className="doctor-img-wrapper">
          {doctor?.photo ? (
            <img src={fileUrl(doctor.photo)} alt={`Dr. ${doctor.name}`} className="doctor-img" />
          ) : (
            <span className="doctor-initials">{initials(doctor?.name)}</span>
          )}
          <span className="pill doctor-dept">{doctor?.department || "General"}</span>
        </Link>

        {/* BODY */}
        <div className="doctor-body">
          <Link to={`/doctor/${doctor?._id}`} className="doctor-name">
            Dr. {doctor?.name || "Unknown Doctor"}
          </Link>

          {doctor?.ratingCount > 0 && (
            <div className="mb-2">
              <RatingLine avg={doctor.ratingAvg} count={doctor.ratingCount} size={12} />
            </div>
          )}

          <div className="doctor-meta">
            {doctor?.qualification && (
              <span><FaGraduationCap /> {doctor.qualification}</span>
            )}
            {doctor?.experience && (
              <span><FaBriefcaseMedical /> {doctor.experience}</span>
            )}
          </div>

          <div className="doctor-actions">
            <Button variant="primary" className="w-100" onClick={handleBooking}>
              Book Appointment
            </Button>
            <Button as={Link} to={`/doctor/${doctor?._id}`} variant="link" size="sm" className="w-100 mt-1">
              View Profile
            </Button>
          </div>
        </div>
      </div>

    </Col>
  );
};

export default Doctor;
