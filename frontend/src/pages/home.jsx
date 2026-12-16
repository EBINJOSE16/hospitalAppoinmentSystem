import { Button, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import Hero from "../components/Hero";
import "./home.css";
import Department from "./homeComponents/department";
import Howworks from "./homeComponents/howWorks";
import Whyus from "./homeComponents/whyus";
import Doctor from "../components/Doctor.jsx";
import { EmptyState, PageLoader } from "../components/ui";
import { FaUserDoctor } from "react-icons/fa6";

import { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../constants/api";

// how many doctors to preview on the home page
const PREVIEW = 8;

const Home = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get(`${API}/doctors`);
        setDoctors(res.data.doctors);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  return (
    <>
      <Hero />
      <Howworks />

      <section className="section bg-white border-top border-bottom">
        <Container>
          <div className="section-title">
            <span className="eyebrow">Our team</span>
            <h2>Meet our doctors</h2>
            <p>Choose your specialist from our team of experienced doctors.</p>
          </div>

          {loading ? (
            <PageLoader />
          ) : doctors.length > 0 ? (
            <>
              <Row className="g-4">
                {doctors.slice(0, PREVIEW).map((item) => (
                  <Doctor key={item._id} doctor={item} />
                ))}
              </Row>
              {doctors.length > PREVIEW && (
                <div className="text-center mt-5">
                  <Button as={Link} to="/doctors" variant="outline-primary">
                    View all {doctors.length} doctors
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState icon={FaUserDoctor} title="No doctors available yet" />
          )}
        </Container>
      </section>

      <Department />
      <Whyus />
    </>
  );
};

export default Home;
