import { Col, Container, Row } from "react-bootstrap";
import { FaStethoscope, FaRegClock, FaRegCalendarCheck, FaTruckMedical } from "react-icons/fa6";

const reasons = [
  { icon: FaStethoscope, title: "Expert doctors", text: "Certified specialists with years of experience." },
  { icon: FaRegClock, title: "Book any time", text: "Book online 24/7, from anywhere, at your convenience." },
  { icon: FaRegCalendarCheck, title: "Easy scheduling", text: "See open slots instantly and book in a few clicks." },
  { icon: FaTruckMedical, title: "Emergency care", text: "Fast, reliable emergency services round the clock." },
];

const Whyus = () => {
  return (
    <section className="section">
      <Container>
        <div className="section-title">
          <span className="eyebrow">Why choose us</span>
          <h2>Care you can rely on</h2>
          <p>Comprehensive healthcare with the highest standard of medical excellence.</p>
        </div>

        <Row className="g-4">
          {reasons.map(({ icon: Icon, title, text }) => (
            <Col sm={6} lg={3} key={title}>
              <div className="surface feature-card">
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

export default Whyus;
