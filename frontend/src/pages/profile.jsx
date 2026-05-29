import React, { useState } from "react";
import { Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import "./profile.css";
import * as formik from "formik";
import * as yup from "yup";
import instance from "../components/axious";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaCalendarCheck } from "react-icons/fa6";

const Profile = () => {
    const { user, isAuthenticated } = useSelector((state) => state.user || {});
    const { Formik } = formik;

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [editMode, setEditMode] = useState(false);

    const schema = yup.object().shape({
        fullname: yup
            .string()
            .required("please enter your fullname")
            .min(2, "name must be more than two characters"),
        email: yup
            .string()
            .required("enter your email")
            .email("pls type proper one"),
        profilePhoto: yup
            .mixed()
            .nullable()
            .test("fileSize", "file size should be less than 2mb", (value) => {
                if (!value || !(value instanceof File)) return true;
                return value.size <= 1024 * 1024 * 2;
            })
            .test(
                "fileType",
                "unsupported file format-- only JPG,JPEG,PNG",
                (value) => {
                    if (!value || !(value instanceof File)) return true;
                    return ["image/jpeg", "image/jpg", "image/png"].includes(
                        value.type
                    );
                }
            ),
    });

    const handleEdit = () => {
        setEditMode(!editMode);
    };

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

    return (
        <Container className="mt-4 mb-4">
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Card className="shadow">
                        <Card.Header className="bg-primary text-light">
                            <h3>Profile</h3>
                        </Card.Header>

                        {/* PROFILE IMAGE */}
                        <div className="d-flex flex-column align-items-center mt-4">
                            <Card.Img
                                variant="top"
                                src={
                                    user?.profilePhoto
                                        ? `${import.meta.env.VITE_SERVER_URL}${user.profilePhoto}`
                                        : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                                }
                                alt={user?.fullname}
                                className="profilepic rounded-circle"
                            />
                        </div>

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
                                {({
                                    handleSubmit,
                                    handleChange,
                                    handleBlur,
                                    values,
                                    errors,
                                    touched,
                                    setFieldValue,
                                }) => (
                                    <Form noValidate onSubmit={handleSubmit}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Full Name</Form.Label>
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

                                        <Form.Group className="mb-3">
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

                                        <Form.Group className="mb-3">
                                            <Form.Label>Profile Photo</Form.Label>
                                            <Form.Control
                                                type="file"
                                                name="profilePhoto"
                                                onChange={(event) => {
                                                    setFieldValue(
                                                        "profilePhoto",
                                                        event.currentTarget.files[0]
                                                    );
                                                }}
                                                isInvalid={!!errors.profilePhoto}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {errors.profilePhoto}
                                            </Form.Control.Feedback>
                                        </Form.Group>

                                        <div className="d-flex gap-2">
                                            <Button type="submit" variant="success">
                                                Update
                                            </Button>
                                            <Button
                                                variant="danger"
                                                type="button"
                                                onClick={() => setEditMode(false)}
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    </Form>
                                )}
                            </Formik>
                        ) : (
                            <Card.Body className="d-flex flex-column align-items-center">
                                <Card.Title>Full name: {user?.fullname}</Card.Title>
                                <div>User ID: {user?._id}</div>
                                <div>Email: {user?.email}</div>
                                <div>Role: {user?.role}</div>

                                <Button className="mt-3" onClick={handleEdit}>
                                    Edit Profile
                                </Button>

                                {/* ✅ CLEAN APPOINTMENTS BUTTON */}
                                {isAuthenticated && (
                                    <Link to="/appointments" className="mt-3" style={{ textDecoration: "none" }}>
                                        <Button
                                            className="d-flex align-items-center gap-2 px-4 py-2"
                                            style={{
                                                background: "rgba(7, 51, 2, 0.1)",
                                                border: "1px solid #3b4b41",
                                                color: "#2d804a",
                                                borderRadius: "12px",
                                                fontWeight: "500",
                                                backdropFilter: "blur(10px)",
                                            }}
                                        >
                                            <FaCalendarCheck />
                                            My Appointments
                                        </Button>
                                    </Link>
                                )}
                            </Card.Body>
                        )}
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Profile;