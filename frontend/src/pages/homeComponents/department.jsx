import { Col, Container, Row } from "react-bootstrap";
import { FaChevronRight } from "react-icons/fa6";
import { departments } from "../../constants/departments";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../components/ui";
import "../home.css";

// `page` = shown on its own /departments page (adds a page header)
const Department = ({ page = false }) => {
  const navigate = useNavigate();

  const handleClick = (deptName) => {
    navigate(`/doctors/${deptName}`);
  };

  const grid = (
    <Row className="g-3">
      {departments.map((dept) => {
        const Icon = dept.icon;

        return (
          <Col xs={12} sm={6} lg={3} key={dept.name}>
            <button
              type="button"
              className="surface dept-card"
              onClick={() => handleClick(dept.name)}
            >
              <span className="icon-tile">
                <Icon size={20} />
              </span>
              {dept.name}
              <FaChevronRight className="arrow" size={12} />
            </button>
          </Col>
        );
      })}
    </Row>
  );

  if (page) {
    return (
      <>
        <PageHeader
          eyebrow="Departments"
          title="Departments & services"
          subtitle="Pick a department to see its doctors."
        />
        <Container className="pb-5">{grid}</Container>
      </>
    );
  }

  return (
    <section className="section bg-white border-top border-bottom">
      <Container>
        <div className="section-title">
          <span className="eyebrow">Departments</span>
          <h2>Departments & services</h2>
          <p>Comprehensive healthcare services across specialities.</p>
        </div>
        {grid}
      </Container>
    </section>
  );
};

export default Department;
