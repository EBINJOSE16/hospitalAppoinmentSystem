import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Container, Row, Col, Button, Modal } from "react-bootstrap";
import { RatingLine, Stars } from "../components/Stars";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaGraduationCap,
  FaBriefcaseMedical,
  FaIndianRupeeSign,
  FaHospital,
  FaUserDoctor,
  FaTrashCan,
} from "react-icons/fa6";
import instance from "../components/axious";
import { Avatar, EmptyState, PageLoader, fileUrl, initials } from "../components/ui";
import "../components/doctor.css";

const DoctorDetails = () => {

  const { id } = useParams();
  const navigate = useNavigate();

  const { isAuthenticated, user } = useSelector(
    (state) => state.user || {}
  );

  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [deleting, setDeleting] = useState(null); // review an admin is about to delete
  const [loading, setLoading] = useState(true);

  const loadReviews = () =>
    instance
      .get(`/reviews/doctor/${id}`)
      .then(({ data }) => setReviews(data.reviews || []))
      .catch(() => {});

  // ADMIN: remove a review, then refresh the rating and list
  const deleteReview = async () => {
    try {
      const { data } = await instance.delete(`/reviews/${deleting._id}`);
      toast.success(data.message);
      const res = await instance.get(`/doctors/${id}`);
      setDoctor(res.data.doctor);
      loadReviews();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Couldn't delete the review");
    } finally {
      setDeleting(null);
    }
  };

  useEffect(() => {
    loadReviews();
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
              <h1 className="h2 mb-1">Dr. {doctor?.name}</h1>
              <div className="mb-4">
                <a href="#reviews" className="text-decoration-none">
                  <RatingLine avg={doctor?.ratingAvg} count={doctor?.ratingCount} size={15} />
                </a>
              </div>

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

              <Button variant="primary" size="lg" className="px-5" onClick={handleBooking}>
                Book Appointment
              </Button>
            </div>
          </Col>
        </Row>
      </div>

      {/* REVIEWS */}
      <div id="reviews" className="surface p-4 mt-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <h5 className="mb-0">Reviews</h5>
          <RatingLine avg={doctor?.ratingAvg} count={doctor?.ratingCount} />
        </div>
        {reviews.length === 0 ? (
          <p className="text-muted mb-0">
            No reviews yet. Users can rate Dr. {doctor?.name} after a completed visit.
          </p>
        ) : (
          reviews.map((r) => (
            <div key={r._id} className="review-item">
              <div className="d-flex justify-content-between align-items-center gap-2">
                <div className="d-flex align-items-center gap-2">
                  <Avatar name={r.userName} size={30} />
                  <span className="fw-semibold">{r.userName}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="small text-muted">
                    {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                  {user?.role === "admin" && (
                    <Button
                      size="sm"
                      variant="link"
                      className="text-danger p-0"
                      title="Delete this review"
                      aria-label="Delete this review"
                      onClick={() => setDeleting(r)}
                    >
                      <FaTrashCan />
                    </Button>
                  )}
                </div>
              </div>
              <div className="mt-1"><Stars value={r.rating} /></div>
              {r.comment && <p className="mb-0 mt-1">{r.comment}</p>}
            </div>
          ))
        )}
      </div>

      <Modal show={!!deleting} onHide={() => setDeleting(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title as="h5">Delete this review?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {deleting && (
            <>
              <div className="d-flex align-items-center gap-2 mb-1">
                <strong>{deleting.userName}</strong> <Stars value={deleting.rating} />
              </div>
              {deleting.comment && <p className="text-muted mb-2">“{deleting.comment}”</p>}
              <p className="mb-0">It will be removed from Dr. {doctor?.name}'s profile and the rating recalculated.</p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={() => setDeleting(null)}>Keep it</Button>
          <Button variant="danger" onClick={deleteReview}>Yes, delete</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default DoctorDetails;
