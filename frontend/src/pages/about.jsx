// src/pages/About.jsx
import React from "react";
import { Container, Card } from "react-bootstrap";
import "./about.css";

const About = () => {
  return (
    <Container className="about-page">
      <Card className="about-card">
        <h3>About Us</h3>

        <p>
          Welcome to our Hospital Appointment System. We aim to make booking
          medical appointments simple, fast, and convenient for everyone.
        </p>

        <hr />

        <p>
          Our platform allows patients to easily find doctors, check
          availability, and book appointments without long waiting times.
        </p>

        <p>
          We are committed to providing reliable healthcare services with a
          focus on patient comfort and care.
        </p>

        <hr />

        <p className="about-footer">
          Your health is our priority.
        </p>
      </Card>
    </Container>
  );
};

export default About;