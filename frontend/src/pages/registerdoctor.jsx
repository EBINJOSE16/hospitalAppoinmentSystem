import React, { useState, useRef } from "react";
import { Container, Form, Button, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa6";
import { PageHeader } from "../components/ui";
import axios from "axios";
import { toast } from "react-toastify";
import { departments } from "../constants/departments";
import { API } from "../constants/api";

const RegisterDoctor = () => {

  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    department: "",
    qualification: "",
    experience: "",
    fees: "",
    photo: null,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

  };

  const handleFileChange = (e) => {

    setFormData({
      ...formData,
      photo: e.target.files[0],
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    setLoading(true);

    try {

      const data = new FormData();

      data.append("name", formData.name);
      data.append("department", formData.department);
      data.append("qualification", formData.qualification);
      data.append("experience", formData.experience);
      data.append("fees", formData.fees);
      data.append("photo", formData.photo);

      const res = await axios.post(
        `${API}/doctors/register`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true, // admin-only endpoint needs the login cookie
        }
      );

      toast.success(
        res.data.message || "Doctor registered successfully"
      );

      // RESET FORM
      setFormData({
        name: "",
        department: "",
        qualification: "",
        experience: "",
        fees: "",
        photo: null,
      });

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (error) {

      console.log(error.response?.data || error.message);

      toast.error(
        error?.response?.data?.message ||
        "Error registering doctor"
      );

    } finally {

      setLoading(false);

    }
  };


  return (
    <>
      <Container className="pt-4">
        <Link to="/admin" className="back-link">
          <FaArrowLeft size={12} /> Back to Admin Panel
        </Link>
      </Container>
      <PageHeader
        eyebrow="Admin"
        title="Add a doctor"
        subtitle="Create a doctor profile. Users can book this doctor once it's saved."
      />

      <Container className="pb-5">
        <div className="surface p-4 p-md-5 mx-auto" style={{ maxWidth: 760 }}>
          <Form onSubmit={handleSubmit}>
            <Row className="g-3">
              {/* Name */}
              <Col md={6}>
                <Form.Group controlId="doc-name">
                  <Form.Label>Doctor name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Anjali Thomas (without â€œDr.â€)"
                    required
                  />
                </Form.Group>
              </Col>

              {/* Department */}
              <Col md={6}>
                <Form.Group controlId="doc-dept">
                  <Form.Label>Department</Form.Label>
                  <Form.Select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select department</option>
                    {departments.map((dep, index) => (
                      <option key={index} value={dep.name}>
                        {dep.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              {/* Qualification */}
              <Col md={6}>
                <Form.Group controlId="doc-qual">
                  <Form.Label>Qualification</Form.Label>
                  <Form.Control
                    type="text"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleChange}
                    placeholder="e.g. MBBS, MD, BDS"
                    required
                  />
                </Form.Group>
              </Col>

              {/* Experience */}
              <Col md={6}>
                <Form.Group controlId="doc-exp">
                  <Form.Label>Experience</Form.Label>
                  <Form.Control
                    type="text"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    placeholder="e.g. 5 Years, 10+ Years"
                    required
                  />
                </Form.Group>
              </Col>

              {/* Fees */}
              <Col md={6}>
                <Form.Group controlId="doc-fees">
                  <Form.Label>Consultation fee (â‚¹)</Form.Label>
                  <Form.Control
                    type="number"
                    name="fees"
                    value={formData.fees}
                    onChange={handleChange}
                    placeholder="e.g. 300, 500"
                    required
                  />
                </Form.Group>
              </Col>

              {/* Photo */}
              <Col md={6}>
                <Form.Group controlId="doc-photo">
                  <Form.Label>Doctor photo</Form.Label>
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <div className="d-flex flex-wrap gap-2 mt-4">
              <Button type="submit" size="lg" disabled={loading}>
                {loading ? "Savingâ€¦" : "Add doctor"}
              </Button>
              <Button as={Link} to="/admin" variant="light" size="lg">
                Cancel
              </Button>
            </div>
          </Form>
        </div>
      </Container>
    </>
  );
};

export default RegisterDoctor;
