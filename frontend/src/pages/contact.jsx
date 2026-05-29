// src/pages/Contact.jsx
import React from "react";
import { Container, Card } from "react-bootstrap";
import "./contact.css";

const Contact = () => {
  return (
    <Container className="contact-page">
      <Card className="contact-card">
        <h3>Contact Us</h3>

        <p>
          If you have any questions about appointments, doctors, or services,
          feel free to contact us.
        </p>

        <hr />

        <div className="contact-details">
          <div className="contact-item">
            <span className="icon">📍</span>
            <p><strong>Address:</strong> Calicut, Kerala</p>
          </div>

          <div className="contact-item">
            <span className="icon">📞</span>
            <p><strong>Phone:</strong> +91 98765 43210</p>
          </div>

          <div className="contact-item">
            <span className="icon">📧</span>
            <p><strong>Email:</strong> support@healthcare.com</p>
          </div>
        </div>

        <hr />

        <p className="contact-footer">
          We are available 24/7 for emergency support.
        </p>
      </Card>
    </Container>
  );
};

export default Contact;