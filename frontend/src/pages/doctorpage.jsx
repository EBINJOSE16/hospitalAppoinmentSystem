import { Container, Row, Form, InputGroup } from "react-bootstrap";
import { useSelector, useDispatch } from "react-redux";
import Doctor from "../components/Doctor";
import { useEffect, useState } from "react";
import axios from "axios";
import { FaMagnifyingGlass, FaUserDoctor } from "react-icons/fa6";
import { setDoctors } from "../Redux/doctorslice";
import { EmptyState, PageHeader, PageLoader } from "../components/ui";
import { API } from "../constants/api";

const DoctorPage = () => {
  const dispatch = useDispatch();

  const doctorState = useSelector((state) => state.doctorstate) || {};
  const { doctors = [] } = doctorState;
  const [loading, setLoading] = useState(doctors.length === 0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get(`${API}/doctors`);
        dispatch(setDoctors(res.data.doctors));
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [dispatch]);

  const q = search.trim().toLowerCase();
  const shown = q
    ? doctors.filter((d) =>
        `${d.name} ${d.department}`.toLowerCase().includes(q)
      )
    : doctors;

  return (
    <>
      <PageHeader
        eyebrow="Doctors"
        title="Find a doctor"
        subtitle={`${doctors.length} specialists ready to see you.`}
      >
        <InputGroup style={{ minWidth: 280 }}>
          <InputGroup.Text className="bg-white"><FaMagnifyingGlass /></InputGroup.Text>
          <Form.Control
            placeholder="Search by name or department"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search doctors"
          />
        </InputGroup>
      </PageHeader>

      <Container className="pb-5">
        {loading ? (
          <PageLoader />
        ) : shown.length > 0 ? (
          <Row className="g-4">
            {shown.map((item) => (
              <Doctor key={item._id} doctor={item} />
            ))}
          </Row>
        ) : (
          <div className="surface">
            <EmptyState
              icon={FaUserDoctor}
              title="No doctors found"
              text={q ? `Nothing matches “${search}”. Try another name or department.` : undefined}
            />
          </div>
        )}
      </Container>
    </>
  );
};

export default DoctorPage;
