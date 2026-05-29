import { Container, Row, Col } from "react-bootstrap";
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaHospital } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-dark text-light pt-5 pb-3">
      <Container>

        <Row className="gy-4">

          {/* Logo + About */}
          <Col md={3}>
            <h5 className="fw-bold d-flex align-items-center">
              <FaHospital className="me-2" /> HealthCare
            </h5>
            <p className="text-secondary">
              Providing quality healthcare services with compassion and excellence since 1995.
            </p>
          </Col>

          {/* Quick Links */}
          <Col md={3}>
            <h6 className="fw-semibold">Quick Links</h6>
            <ul className="list-unstyled text-secondary">
              <li className="mb-2">Home</li>
              <li className="mb-2">Doctors</li>
              <li className="mb-2">Departments</li>
              <li className="mb-2">Book Appointment</li>
            </ul>
          </Col>

          {/* Contact Info */}
          <Col md={3}>
            <h6 className="fw-semibold">Contact Info</h6>
            <p className="text-secondary mb-2">
              <FaPhoneAlt className="me-2" /> +1 (555) 123-4567
            </p>
            <p className="text-secondary mb-2">
              <FaEnvelope className="me-2" /> info@healthcare.com
            </p>
            <p className="text-secondary">
              <FaMapMarkerAlt className="me-2" />
              123 Medical Center Dr,<br />
              New York, NY 10001
            </p>
          </Col>

          {/* Social Icons */}
          <Col md={3}>
            <h6 className="fw-semibold">Follow Us</h6>
            <div className="d-flex gap-3 mt-3">
              <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center" style={{width: "40px", height: "40px"}}>
                <FaFacebookF />
              </div>
              <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center" style={{width: "40px", height: "40px"}}>
                <FaInstagram />
              </div>
              <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center" style={{width: "40px", height: "40px"}}>
                <FaTwitter />
              </div>
            </div>
          </Col>

        </Row>

        {/* Bottom */}
        <div className="border-top border-secondary mt-4 pt-3 text-center text-secondary">
          © 2026 HealthCare Hospital. All rights reserved.
        </div>

      </Container>
    </footer>
  );
};

export default Footer;