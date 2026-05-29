import { Col, Container, Row } from "react-bootstrap"
import { CiCalendarDate } from "react-icons/ci"
import { FaRegClock, FaStethoscope } from "react-icons/fa6"
import { SlExclamation } from "react-icons/sl"

const Whyus=()=>{
    return(
        <>
        <div className="container py-5">
        <div className="text-center mb-4">
          <h2>Why Choose Us</h2>
          <p>We provide comprehensive helth care services with the highest standerd od medical exellence</p>
        </div>
        <Container>
          <Row>

            <Col xs={6} md={3} className="text-center">
              <div className="icon-circle">
                <FaStethoscope size={60} color="#0d6efd" />

              </div>
              <h4>Expert Doctors</h4>
              <p className="text-muted">Our certified doctors <br /> provide the best care <br />with years of experiance</p>
            </Col>

            <Col xs={6} md={3} className="text-center">
              <div className="icon-circle">
                <FaRegClock size={60} color="#0d6efd" />

              </div>
              <h4>24/7 Service</h4>
              <p className="text-muted">Book appointments <br /> anytime, anywhere at <br />your convenience</p>
            </Col>


            <Col xs={6} md={3} className="text-center">
              <div className="icon-circle">
                <CiCalendarDate size={60} color="#0d6efd" />

              </div>
              <h5>Easy Appointment</h5>

              <p className="text-muted">Book appointments quickly with our simple and user-friendly system.</p>
            </Col>

            <Col xs={6} md={3} className="text-center">
              <div className="icon-circle">
                <SlExclamation size={60} color="#0d6efd" />

              </div>
              <h5>Emergency Care</h5>

              <p className="text-muted">Fast and reliable emergency services available round the clock.</p>
            </Col>

          </Row>
        </Container>
        <div className="row g-4"></div>
      </div>
        </>
    )
}
export default Whyus;