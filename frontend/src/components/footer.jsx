import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaHospital } from "react-icons/fa";

const linkStyle = { color: "#aab7bf", textDecoration: "none" };
const social = {
  width: 38,
  height: 38,
  borderRadius: "50%",
  background: "rgba(255,255,255,0.08)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const Footer = () => {
  return (
    <footer style={{ background: "#10232c", color: "#dfe7eb" }} className="pt-5 pb-4 mt-5">
      <Container>
        <Row className="gy-4">

          {/* Logo + About */}
          <Col md={4}>
            <h5 className="fw-bold d-flex align-items-center text-white">
              <FaHospital className="me-2" /> HealthCare
            </h5>
            <p style={{ color: "#aab7bf", maxWidth: 320 }}>
              Find the right doctor and book an appointment in minutes, without the waiting room queue.
            </p>
          </Col>

          {/* Quick Links */}
          <Col sm={6} md={2}>
            <h6 className="fw-semibold text-white mb-3">Quick Links</h6>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/" style={linkStyle}>Home</Link></li>
              <li className="mb-2"><Link to="/doctors" style={linkStyle}>Doctors</Link></li>
              <li className="mb-2"><Link to="/departments" style={linkStyle}>Departments</Link></li>
              <li className="mb-2"><Link to="/book" style={linkStyle}>Book Appointment</Link></li>
            </ul>
          </Col>

          {/* Contact Info */}
          <Col sm={6} md={3}>
            <h6 className="fw-semibold text-white mb-3">Contact</h6>
            <p className="mb-2" style={{ color: "#aab7bf" }}>
              <FaPhoneAlt className="me-2" /> +91 98765 43210
            </p>
            <p className="mb-2" style={{ color: "#aab7bf" }}>
              <FaEnvelope className="me-2" /> support@healthcare.com
            </p>
            <p style={{ color: "#aab7bf" }}>
              <FaMapMarkerAlt className="me-2" /> Calicut, Kerala
            </p>
          </Col>

          {/* Social Icons */}
          <Col md={3}>
            <h6 className="fw-semibold text-white mb-3">Follow Us</h6>
            <div className="d-flex gap-2">
              <span style={social}><FaFacebookF /></span>
              <span style={social}><FaInstagram /></span>
              <span style={social}><FaTwitter /></span>
            </div>
          </Col>
        </Row>

        {/* Bottom */}
        <div
          className="mt-4 pt-3 text-center small"
          style={{ borderTop: "1px solid rgba(255,255,255,0.1)", color: "#8798a2" }}
        >
          © {new Date().getFullYear()} HealthCare Hospital. All rights reserved.
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
