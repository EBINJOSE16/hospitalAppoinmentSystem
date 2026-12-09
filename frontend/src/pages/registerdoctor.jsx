import React, { useState, useRef } from "react";
import { Container, Card, Form, Button } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import { departments } from "../constants/departments";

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
        "http://localhost:5000/api/doctors/register",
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

    <Container className="d-flex justify-content-center mt-5">

      <Card className="p-4 shadow" style={{ width: "420px" }}>

        <h4 className="text-center mb-3">
          Register Doctor
        </h4>

        <Form onSubmit={handleSubmit}>

          {/* Name */}
          <Form.Group className="mb-3">
            <Form.Label>Doctor Name</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </Form.Group>

          {/* Department */}
          <Form.Group className="mb-3">
            <Form.Label>Department</Form.Label>
            <Form.Select
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>
              {departments.map((dep, index) => (
                <option key={index} value={dep.name}>
                  {dep.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          {/* Qualification */}
          <Form.Group className="mb-3">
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

          {/* Experience */}
          <Form.Group className="mb-3">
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

          {/* Fees */}
          <Form.Group className="mb-3">
            <Form.Label>Consultation Fees</Form.Label>
            <Form.Control
              type="number"
              name="fees"
              value={formData.fees}
              onChange={handleChange}
              placeholder="e.g. 300, 500"
              required
            />
          </Form.Group>

          {/* Photo */}
          <Form.Group className="mb-3">
            <Form.Label>Doctor Photo</Form.Label>
            <Form.Control
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              ref={fileInputRef}
              required
            />
          </Form.Group>

          <Button
            type="submit"
            className="w-100"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register Doctor"}
          </Button>

        </Form>

      </Card>

    </Container>
  );
};

export default RegisterDoctor;