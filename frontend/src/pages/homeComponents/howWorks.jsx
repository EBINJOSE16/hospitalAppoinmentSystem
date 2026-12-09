import { Col, Container, Row } from "react-bootstrap";
import { FaUserPlus, FaUserDoctor, FaCalendarCheck } from "react-icons/fa6";

const steps = [
  { icon: FaUserPlus, title: "Create an account", text: "Sign up in under a minute with your name and email." },
  { icon: FaUserDoctor, title: "Find your doctor", text: "Browse by department and pick the specialist you need." },
  { icon: FaCalendarCheck, title: "Book a time slot", text: "Choose a date and an open slot, and you're booked." },
];

const Howworks = () => {
  return (
    <section className="section">
      <Container>
        <div className="section-title">
          <span className="eyebrow">How it works</span>
          <h2>Book your appointment in 3 steps</h2>
        </div>

        <Row className="g-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <Col md={4} key={title}>
              <div className="surface feature-card position-relative">
                <span className="step-number">{i + 1}</span>
                <span className="icon-tile"><Icon size={22} /></span>
                <h5>{title}</h5>
                <p>{text}</p>
              </div>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  );
};

export default Howworks;
