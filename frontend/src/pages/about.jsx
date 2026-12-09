// src/pages/About.jsx
import { Col, Container, Row } from "react-bootstrap";
import { FaUserDoctor, FaRegClock, FaHeartPulse } from "react-icons/fa6";
import { PageHeader } from "../components/ui";

const values = [
  { icon: FaRegClock, title: "Fast", text: "Find doctors, check availability and book without long waits." },
  { icon: FaUserDoctor, title: "Reliable", text: "Experienced specialists across 14 departments." },
  { icon: FaHeartPulse, title: "Caring", text: "We focus on patient comfort and care at every step." },
];

const About = () => {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Making doctor visits simple"
        subtitle="Your health is our priority."
      />
      <Container className="pb-5">
        <div className="surface p-4 p-md-5 mb-4">
          <p className="fs-5 mb-3">
            Welcome to our Hospital Appointment System. We aim to make booking
            medical appointments simple, fast, and convenient for everyone.
          </p>
          <p className="text-muted mb-0">
            Our platform lets you find doctors, check availability, and book
            appointments online, so you spend less time waiting and more time
            getting the care you need.
          </p>
        </div>

        <Row className="g-4">
          {values.map(({ icon: Icon, title, text }) => (
            <Col md={4} key={title}>
              <div className="surface p-4 h-100">
                <span className="icon-tile mb-3"><Icon size={22} /></span>
                <h5>{title}</h5>
                <p className="text-muted mb-0">{text}</p>
              </div>
            </Col>
          ))}
        </Row>
      </Container>
    </>
  );
};

export default About;
