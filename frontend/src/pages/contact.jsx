// src/pages/Contact.jsx
import { Col, Container, Row } from "react-bootstrap";
import { FaLocationDot, FaPhone, FaEnvelope, FaTruckMedical } from "react-icons/fa6";
import { PageHeader } from "../components/ui";

const items = [
  { icon: FaLocationDot, label: "Address", value: "Calicut, Kerala" },
  { icon: FaPhone, label: "Phone", value: "+91 98765 43210", href: "tel:+919876543210" },
  { icon: FaEnvelope, label: "Email", value: "support@healthcare.com", href: "mailto:support@healthcare.com" },
];

const Contact = () => {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="We're here to help"
        subtitle="Questions about appointments, doctors or services? Get in touch."
      />
      <Container className="pb-5">
        <Row className="g-4 mb-4">
          {items.map(({ icon: Icon, label, value, href }) => (
            <Col md={4} key={label}>
              <div className="surface p-4 h-100 d-flex gap-3 align-items-start">
                <span className="icon-tile"><Icon size={20} /></span>
                <div>
                  <div className="text-muted small fw-semibold">{label}</div>
                  {href ? (
                    <a href={href} className="fw-semibold text-decoration-none">{value}</a>
                  ) : (
                    <div className="fw-semibold">{value}</div>
                  )}
                </div>
              </div>
            </Col>
          ))}
        </Row>

        <div className="surface p-4 d-flex gap-3 align-items-center" style={{ borderLeft: "4px solid var(--hc-accent)" }}>
          <FaTruckMedical size={24} color="var(--hc-accent)" />
          <div>
            <strong>Emergency?</strong>{" "}
            <span className="text-muted">We are available 24/7 for emergency support.</span>
          </div>
        </div>
      </Container>
    </>
  );
};

export default Contact;
