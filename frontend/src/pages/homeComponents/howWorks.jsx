import { Col, Container, Row } from "react-bootstrap";
import { CgProfile } from "react-icons/cg";
import { CiCalendar } from "react-icons/ci";
import { GiConfirmed } from "react-icons/gi";

const Howworks=()=>{
    return(
        <>
            <div className="container py-5">
        <div className="text-center mb-4">
          <h2>How IT WORKS</h2>
          <p>Book your appoinment in just 3 steps</p>
        </div>


        <Container>
          <Row>

            <Col xs={6} md={4} className="text-center">
              <div className="icon-circle">
                <CgProfile size={60} color="#0d6efd" />

              </div>
              <h4>Create Account</h4>
              <p className="text-muted"> Sign up quickly and get started with our platform.</p>
            </Col>

            <Col xs={6} md={4} className="text-center">
              <div className="icon-circle">
                <CiCalendar size={60} color="#0d6efd" />

              </div>
              <h4>Find Doctor</h4>
              <p className="text-muted">Browse and select the best doctor for your needs.</p>
            </Col>

            <Col xs={6} md={4} className="text-center">
              <div className="icon-circle">
                <GiConfirmed size={60} color="#0d6efd" />

              </div>
              <h4>Book Appointment</h4>
              <p className="text-muted">Schedule your appointment easily in just a few clicks.</p>
            </Col>

          </Row>
        </Container>
        <div className="row g-4"></div>
      </div>

        </>
    )
}
export default Howworks;