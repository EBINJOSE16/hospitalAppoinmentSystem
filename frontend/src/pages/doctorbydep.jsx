import { useEffect, useState } from "react";
import axios from "axios";
import { Container, Row, Col } from "react-bootstrap";
import { useParams } from "react-router-dom";
import Doctor from "../../src/components/Doctor";

const DoctorByDepartment = () => {
  const { department } = useParams();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);

        const res = await axios.get(
          `http://localhost:5000/api/doctors/department/${department}`
        );

        setDoctors(res.data.doctors || []);
      } catch (error) {
        console.log(error);
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [department]);

  return (
    <div className="py-5">
      <Container>

        <h3 className="mb-4">{department} Doctors</h3>

        {loading ? (
          <p>Loading doctors...</p>
        ) : doctors.length > 0 ? (
          <Row className="g-4">
            {doctors.map((doc) => (
              <div md={3} sm={6} key={doc._id}>
                <Doctor doctor={doc} />
              </div>
            ))}
          </Row>
        ) : (
          <p>No doctors found.</p>
        )}

      </Container>
    </div>
  );
};

export default DoctorByDepartment;