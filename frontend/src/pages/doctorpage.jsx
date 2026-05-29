import { Container, Row, Col } from "react-bootstrap";
import { useSelector, useDispatch } from "react-redux";
import Doctor from "../components/Doctor";
import { useEffect } from "react";
import axios from "axios";
import { setDoctors } from "../redux/doctorslice";

const DoctorPage = () => {
  const dispatch = useDispatch();

  const doctorState = useSelector((state) => state.doctorstate) || {};
  const { doctors = [] } = doctorState;

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/doctors");
        dispatch(setDoctors(res.data.doctors));
      } catch (error) {
        console.log(error);
      }
    };

    fetchDoctors();
  }, [dispatch]);

  return (
    <Container className="py-5">
      <h2 className="text-center mb-4">All Doctors</h2>

      <Row className="g-4">
        {doctors.length > 0 ? (
          doctors.map((item) => (
            <Doctor key={item._id} doctor={item} />
          ))
        ) : (
          <Col className="text-center">
            <h5>No doctors found</h5>
          </Col>
        )}
      </Row>
    </Container>
  );
};

export default DoctorPage;