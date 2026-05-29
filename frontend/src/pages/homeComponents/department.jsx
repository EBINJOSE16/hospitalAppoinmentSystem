import { Card, Col, Container, Row } from "react-bootstrap";
import { departments } from "../../constants/departments";
import { useNavigate } from "react-router-dom";

const Department = () => {
  const navigate = useNavigate();

  const handleClick = (deptName) => {
    navigate(`/doctors/${deptName}`);
  };

  return (
    <div className="container py-5">

      <div className="text-center mb-4">
        <h2>Departments & Services</h2>
        <p>Comprehensive healthcare services across specialities</p>
      </div>

      <Container>
        <Row className="g-4">

          {departments.map((dept, index) => {
            const Icon = dept.icon;

            return (
              <Col md={3} sm={6} key={index}>
                <Card
                  className="dept-card text-center p-3 h-100"
                  style={{ cursor: "pointer" }}
                  onClick={() => handleClick(dept.name)}
                >
                  <div
                    className="icon-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: "60px",
                      height: "60px",
                      borderRadius: "50%",
                      backgroundColor: dept.color || "#f1f1f1",
                    }}
                  >
                    <Icon size={28} color="#333" />
                  </div>

                  <Card.Title className="fw-bold">
                    {dept.name}
                  </Card.Title>
                </Card>
              </Col>
            );
          })}

        </Row>
      </Container>

    </div>
  );
};

export default Department;