import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Container, Row, Col, Button } from "react-bootstrap";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaGraduationCap,
  FaBriefcaseMedical,
  FaIndianRupeeSign,
  FaHospital,
  FaUserDoctor,
} from "react-icons/fa6";
import instance from "../components/axious";
import { EmptyState, PageLoader, fileUrl, initials } from "../components/ui";
import "../components/doctor.css";

const DoctorDetails = () => {

  const { id } = useParams();
  const navigate = useNavigate();

  const { isAuthenticated, user } = useSelector(
    (state) => state.user || {}
  );

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await instance.get(`/doctors/${id}`);
        setDoctor(res.data.doctor);
      } catch (error) {
        console.log(error);
        toast.error("Failed to load doctor");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id]);

  const canBook = !isAuthenticated || user?.role === "user";

  const handleBooking = () => {
    if (!isAuthenticated) {
      toast.error("Please login to book appointment");
      navigate("/login");
      return;
    }

    navigate(`/book/${doctor?._id}`);
  };

  if (loading) {
    return <PageLoader />;
  }

  if (!doctor) {
    return (
      <Container className="py-5">
        <div className="surface">
          <EmptyState icon={FaUserDoctor} title="Doctor not found" text="This doctor may have been removed.">
            <Button as={Link} to="/doctors" variant="outline-primary">Browse all doctors</Button>
          </EmptyState>
        </div>
      </Container>
    );
  }

  const facts = [
    { icon: FaHospital, label: "Department", value: doctor?.department },
    { icon: FaGraduationCap, label: "Qualification", value: doctor?.qualification },
    { icon: FaBriefcaseMedical, label: "Experience", value: doctor?.experience },
    { icon: FaIndianRupeeSign, label: "Consultation fee", value: doctor?.fees ? `₹${doctor.fees}` : null },
  ];

  return (
    <Container className="py-4 pb-5">
      <Link to="/doctors" className="back-link mb-3">
        <FaArrowLeft size={12} /> All doctors
      </Link>

      <div className="surface overflow-hidden mt-3">
        <Row className="g-0">
          <Col md={5}>
            <div className="doctor-img-wrapper h-100" style={{ minHeight: 320 }}>
              {doctor?.photo ? (
                <img src={fileUrl(doctor.photo)} alt={`Dr. ${doctor.name}`} className="doctor-img" />
              ) : (
                <span className="doctor-initials">{initials(doctor?.name)}</span>
              )}
            </div>
          </Col>

          <Col md={7}>
            <div className="p-4 p-lg-5">
              <span className="pill mb-2">{doctor?.department}</span>
              <h1 className="h2 mb-4">Dr. {doctor?.name}</h1>

              <Row className="g-3 mb-4">
                {facts.map(({ icon: Icon, label, value }) => (
                  <Col sm={6} key={label}>
                    <div className="d-flex gap-3 align-items-center">
                      <span className="icon-tile" style={{ width: 44, height: 44 }}>
                        <Icon size={18} />
                      </span>
                      <div>
                        <div className="small text-muted">{label}</div>
                        <div className="fw-semibold">{value || "N/A"}</div>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>

              {canBook && (
                <Button variant="primary" size="lg" className="px-5" onClick={handleBooking}>
                  Book Appointment
                </Button>
              )}
            </div>
          </Col>
        </Row>
      </div>
    </Container>
  );
};

export default DoctorDetails;
