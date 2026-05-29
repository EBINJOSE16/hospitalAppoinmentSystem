import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Spinner
} from "react-bootstrap";

import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import instance from "../components/axious";

const DoctorDetails = () => {

  const { id } = useParams();

  const navigate = useNavigate();

  const { isAuthenticated } = useSelector(
    (state) => state.user || {}
  );

  const [doctor, setDoctor] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchDoctor = async () => {

      try {

        const res = await instance.get(
          `/doctors/${id}`
        );

        setDoctor(res.data.doctor);

      } catch (error) {

        console.log(error);

        toast.error(
          "Failed to load doctor"
        );

      } finally {

        setLoading(false);

      }
    };

    fetchDoctor();

  }, [id]);

  const handleBooking = () => {

    if (!isAuthenticated) {

      toast.error(
        "Please login to book appointment"
      );

      navigate("/login");

      return;
    }

    navigate(`/book/${doctor?._id}`);
  };

  if (loading) {

    return (

      <div className="text-center mt-5">

        <Spinner animation="border" />

      </div>

    );
  }

  if (!doctor) {

    return (

      <h3 className="text-center mt-5">

        Doctor not found

      </h3>

    );
  }

  return (

    <Container className="py-5">

      <Row className="justify-content-center">

        <Col md={8} lg={6}>

          <Card className="shadow border-0">

            <Card.Img
              variant="top"
              src={
                doctor?.photo
                  ? `http://localhost:5000${doctor.photo}`
                  : "https://via.placeholder.com/600x400?text=No+Image"
              }
              style={{
                height: "350px",
                objectFit: "cover"
              }}
            />

            <Card.Body className="text-center">

              <h2 className="fw-bold mb-3">

                Dr. {doctor?.name}

              </h2>

              <p className="text-muted fs-5">

                Department:
                {" "}
                {doctor?.department}

              </p>

              <p>

                Experience:
                {" "}
                {doctor?.experience || "N/A"}

              </p>

              <p>

                Qualification:
                {" "}
                {doctor?.qualification || "N/A"}

              </p>

              <p>

                Consultation Fee:
                {" "}
                ₹{doctor?.fees || "N/A"}

              </p>

              <Button
                variant="primary"
                size="lg"
                className="mt-3 w-100"
                onClick={handleBooking}
              >

                Book Appointment

              </Button>

            </Card.Body>

          </Card>

        </Col>

      </Row>

    </Container>
  );
};

export default DoctorDetails;