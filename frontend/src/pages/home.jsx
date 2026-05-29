import { Container, Row, Col } from "react-bootstrap";
import Carouselmain from "../components/carouselmain";
import "./home.css";
import Department from "./homeComponents/department";
import Howworks from "./homeComponents/howWorks";
import Whyus from "./homeComponents/whyus";
import Doctor from "../components/Doctor.jsx";

import { useEffect, useState } from "react";
import axios from "axios";

const Home = () => {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/doctors");
        setDoctors(res.data.doctors);
      } catch (error) {
        console.log(error);
      }
    };

    fetchDoctors();
  }, []);

  return (
    <>
      <Carouselmain />
      <Howworks />

      <div className="container py-5">
        <div className="text-center mb-4">
          <h2>Our Doctors</h2>
          <p>Choose your specialist from our team of expert doctors</p>
        </div>

        <Container>
          <Row className="g-4 justify-content-center">
            {doctors.length > 0 ? (
              doctors.map((item) => (
                <Doctor key={item._id} doctor={item} />
              ))
            ) : (
              <Col className="text-center">
                <h5>No doctors available</h5>
              </Col>
            )}
          </Row>
        </Container>
      </div>

      <Department />
      <Whyus />
    </>
  );
};

export default Home;