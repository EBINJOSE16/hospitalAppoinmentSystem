import React, { useState } from "react";
import { Button, Col, Container, Form, Row } from "react-bootstrap";
import { useSelector } from "react-redux";
import "./profile.css";
import * as formik from "formik";
import * as yup from "yup";
import instance from "../components/axious";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaCalendarCheck, FaPen, FaEnvelope, FaUserShield, FaGaugeHigh, FaRegClock } from "react-icons/fa6";
import { Avatar, PageHeader } from "../components/ui";

const ROLE_LABEL = { user: "User", doctor: "Doctor", admin: "Admin" };

// where each role manages its appointments
const ROLE_LINK = {
    user: { to: "/appointments", label: "My Appointments", icon: FaCalendarCheck },
    doctor: { to: "/doctor-dashboard", label: "My Schedule", icon: FaCalendarCheck },
    admin: { to: "/admin", label: "Admin Panel", icon: FaGaugeHigh },
};

const Profile = () => {
    const { user, isAuthenticated } = useSelector((state) => state.user || {});
    const { Formik } = formik;

    const navigate = useNavigate();
    const [editMode, setEditMode] = useState(false);

    const schema = yup.object().shape({
        fullname: yup
            .string()
            .required("Please enter your full name")
            .min(2, "Name must be at least 2 characters"),
        email: yup
            .string()
            .required("Please enter your email")
            .email("Please enter a valid email address"),
        profilePhoto: yup
            .mixed()
            .nullable()
            .test("fileSize", "Photo must be smaller than 2 MB", (value) => {
                if (!value || !(value instanceof File)) return true;
                return value.size <= 1024 * 1024 * 2;
            })
            .test("fileType", "Only JPG, JPEG or PNG images are supported", (value) => {
                if (!value || !(value instanceof File)) return true;
                return ["image/jpeg", "image/jpg", "image/png"].includes(value.type);
            }),
    });

    const handleupdateprofile = async (values) => {
        const formdata = new FormData();
        for (let key in values) {
            formdata.append(key, values[key]);
        }

        try {
            const { data } = await instance.patch("/user/profile", formdata);

            toast.success(data?.message);
            setEditMode(false);
            navigate("/profile");
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message);
        }
    };

    const roleLink = ROLE_LINK[user?.role];

    return (
        <>
            <PageHeader eyebrow="Account" title="My profile" />
            <Container className="pb-5">
                <Row className="justify-content-center">
                    <Col lg={8}>
                        <div className="surface overflow-hidden">
                            <div className="profile-banner" />
                            <div className="profile-top">
                                <Avatar
                                    name={user?.fullname}
                                    photo={user?.profilePhoto}
                                    size={104}
                                    className="profile-avatar"
                                />
                                <div className="flex-grow-1">
                                    <h2 className="h4 mb-1">{user?.fullname}</h2>
                                    <span className="pill">
                                        <FaUserShield /> {ROLE_LABEL[user?.role] || user?.role}
                                    </span>
                                </div>
                                {!editMode && (
                                    <Button variant="outline-primary" onClick={() => setEditMode(true)}>
                                        <FaPen className="me-2" size={12} /> Edit profile
                                    </Button>
                                )}
                            </div>

                            <div className="p-4 pt-2">
                                {editMode ? (
                                    <Formik
                                        validationSchema={schema}
                                        onSubmit={handleupdateprofile}
                                        initialValues={{
                                            fullname: user?.fullname || "",
                                            email: user?.email || "",
                                            profilePhoto: null,
                                        }}
                                    >
                                        {({ handleSubmit, handleChange, handleBlur, values, errors, touched, setFieldValue, isSubmitting }) => (
                                            <Form noValidate onSubmit={handleSubmit}>
                                                <Row className="g-3">
                                                    <Col md={6}>
                                                        <Form.Group controlId="profile-name">
                                                            <Form.Label>Full name</Form.Label>
                                                            <Form.Control
                                                                name="fullname"
                                                                type="text"
                                                                value={values.fullname}
                                                                onChange={handleChange}
                                                                onBlur={handleBlur}
                                                                isInvalid={touched.fullname && !!errors.fullname}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.fullname}
                                                            </Form.Control.Feedback>
                                                        </Form.Group>
                                                    </Col>

                                                    <Col md={6}>
                                                        <Form.Group controlId="profile-email">
                                                            <Form.Label>Email</Form.Label>
                                                            <Form.Control
                                                                name="email"
                                                                type="email"
                                                                value={values.email}
                                                                onChange={handleChange}
                                                                onBlur={handleBlur}
                                                                isInvalid={touched.email && !!errors.email}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.email}
                                                            </Form.Control.Feedback>
                                                        </Form.Group>
                                                    </Col>

                                                    <Col xs={12}>
                                                        <Form.Group controlId="profile-photo">
                                                            <Form.Label>Profile photo</Form.Label>
                                                            <Form.Control
                                                                type="file"
                                                                name="profilePhoto"
                                                                accept="image/png, image/jpeg"
                                                                onChange={(event) => {
                                                                    setFieldValue("profilePhoto", event.currentTarget.files[0]);
                                                                }}
                                                                isInvalid={!!errors.profilePhoto}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.profilePhoto}
                                                            </Form.Control.Feedback>
                                                            <Form.Text>JPG or PNG, up to 2 MB.</Form.Text>
                                                        </Form.Group>
                                                    </Col>
                                                </Row>

                                                <div className="d-flex gap-2 mt-4">
                                                    <Button type="submit" variant="primary" disabled={isSubmitting}>
                                                        {isSubmitting ? "Saving…" : "Save changes"}
                                                    </Button>
                                                    <Button variant="light" type="button" onClick={() => setEditMode(false)}>
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </Form>
                                        )}
                                    </Formik>
                                ) : (
                                    <>
                                        <div className="profile-info">
                                            <div>
                                                <div className="small text-muted">Full name</div>
                                                <div className="fw-semibold">{user?.fullname}</div>
                                            </div>
                                            <div>
                                                <div className="small text-muted">Email</div>
                                                <div className="fw-semibold d-flex align-items-center gap-2">
                                                    <FaEnvelope className="text-muted" size={13} /> {user?.email}
                                                </div>
                                            </div>
                                        </div>

                                        {isAuthenticated && roleLink && (
                                            <Button as={Link} to={roleLink.to} variant="soft" className="btn-soft mt-4">
                                                <roleLink.icon className="me-2" />
                                                {roleLink.label}
                                            </Button>
                                        )}

                                        {/* doctors set their appointment times and leave on the schedule page */}
                                        {isAuthenticated && user?.role === "doctor" && (
                                            <Button
                                                as={Link}
                                                to="/doctor-dashboard#availability"
                                                variant="outline-primary"
                                                className="mt-4 ms-2"
                                            >
                                                <FaRegClock className="me-2" />
                                                Appointment times & leave
                                            </Button>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    );
};

export default Profile;
