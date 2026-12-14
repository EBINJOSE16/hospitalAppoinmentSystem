import { Button, Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaCalendarCheck, FaUserDoctor, FaShieldHeart } from "react-icons/fa6";
import { homePathFor } from "./RoleRoute";

const Hero = () => {
  const { isAuthenticated, user } = useSelector((state) => state.user || {});
  // everyone can book; doctors and admins also get a shortcut to their dashboard
  const hasDashboard = isAuthenticated && (user?.role === "doctor" || user?.role === "admin");

  return (
    <section className="hero">
      <Container>
        <Row className="align-items-center gy-5">
          <Col lg={6}>
            <span className="eyebrow">Your health, on your schedule</span>
            <h1 className="hero-title">
              Book a trusted doctor <span>in minutes</span>
            </h1>
            <p className="hero-text">
              Choose from specialists across 14 departments, see open time slots
              and confirm your visit online. No phone calls, no waiting in line.
            </p>

            <div className="d-flex flex-wrap gap-2 mb-4">
              <Button as={Link} to="/book" size="lg">
                <FaCalendarCheck className="me-2" />
                Book Appointment
              </Button>
              {hasDashboard ? (
                <Button as={Link} to={homePathFor(user?.role)} size="lg" variant="outline-primary">
                  Go to my dashboard
                </Button>
              ) : (
                <Button as={Link} to="/doctors" size="lg" variant="outline-primary">
                  Find a Doctor
                </Button>
              )}
            </div>

            <div className="hero-points">
              <span><FaUserDoctor /> Qualified specialists</span>
              <span><FaShieldHeart /> Safe & private</span>
            </div>
          </Col>

          <Col lg={6}>
            <div className="hero-image">
              <img
                src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1000&auto=format&fit=crop&q=70"
                alt="Doctor using a tablet"
              />
              <div className="hero-badge surface">
                <span className="icon-tile"><FaCalendarCheck size={20} /></span>
                <div>
                  <strong>Flexible hours</strong>
                  <div className="small text-muted">Pick the time that suits you</div>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default Hero;
