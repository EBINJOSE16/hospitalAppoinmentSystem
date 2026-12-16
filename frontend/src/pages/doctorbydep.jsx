import { useEffect, useState } from "react";
import axios from "axios";
import { Button, Container, Row } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaUserDoctor } from "react-icons/fa6";
import Doctor from "../components/Doctor";
import { EmptyState, PageHeader, PageLoader } from "../components/ui";
import { API } from "../constants/api";

const DoctorByDepartment = () => {
  const { department } = useParams();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);

        const res = await axios.get(
          `${API}/doctors/department/${department}`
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
    <>
      <Container className="pt-4">
        <Link to="/departments" className="back-link">
          <FaArrowLeft size={12} /> All departments
        </Link>
      </Container>
      <PageHeader
        eyebrow="Department"
        title={department}
        subtitle={loading ? "Loading doctors…" : `${doctors.length} doctor${doctors.length === 1 ? "" : "s"} in this department`}
      />

      <Container className="pb-5">
        {loading ? (
          <PageLoader />
        ) : doctors.length > 0 ? (
          <Row className="g-4">
            {doctors.map((doc) => (
              <Doctor key={doc._id} doctor={doc} />
            ))}
          </Row>
        ) : (
          <div className="surface">
            <EmptyState
              icon={FaUserDoctor}
              title="No doctors in this department yet"
              text="Try another department or browse all doctors."
            >
              <Button as={Link} to="/doctors" variant="outline-primary">
                Browse all doctors
              </Button>
            </EmptyState>
          </div>
        )}
      </Container>
    </>
  );
};

export default DoctorByDepartment;
