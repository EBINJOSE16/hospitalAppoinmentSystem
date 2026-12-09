import { useEffect, useRef, useState } from "react";
import { Button, Form } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaRightToBracket } from "react-icons/fa6";
import { userLogin } from "../redux/userslice";
import instance from "../components/axious";
import { homePathFor } from "./RoleRoute";
import { AuthCard } from "./ui";
import PasswordInput from "./PasswordInput";

const login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useSelector((state) => state.user);

    const [validated, setValidated] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [logindata, setlogindata] = useState({
        email: "",
        password: "",
    });
    const emailref = useRef(null);

    const handlechange = (e) => {
        setlogindata((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    useEffect(() => {
        if (emailref.current) {
            emailref.current.focus();
        }

        // e.g. "Your account is inactive" after the admin deactivated this account
        const message = sessionStorage.getItem("loginMessage");
        if (message) {
            sessionStorage.removeItem("loginMessage");
            toast.error(message, { toastId: "login-message" });
        }
    }, []);

    const handlesubmit = async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        if (form.checkValidity() === false) {
            e.stopPropagation();
            setValidated(true);
            return;
        }

        setSubmitting(true);
        try {
            const { data } = await instance.post("/user/login", logindata);

            dispatch(userLogin(data?.user));
            toast.success(data?.message);
            navigate(homePathFor(data?.user?.role));
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (isAuthenticated) {
        return <Navigate to={homePathFor(user?.role)} replace />;
    }

    return (
        <AuthCard
            icon={FaRightToBracket}
            title="Welcome back"
            subtitle="Log in to book and manage your appointments."
            footer={
                <>
                    Don’t have an account? <Link to="/register" className="fw-semibold">Create one</Link>
                </>
            }
        >
            <Form noValidate validated={validated} onSubmit={handlesubmit}>
                <Form.Group className="mb-3" controlId="login-email">
                    <Form.Label>Email address</Form.Label>
                    <Form.Control
                        onChange={handlechange}
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        required
                        ref={emailref}
                    />
                    <Form.Control.Feedback type="invalid">
                        Please enter a valid email address.
                    </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-4" controlId="login-password">
                    <Form.Label>Password</Form.Label>
                    <PasswordInput
                        onChange={handlechange}
                        name="password"
                        autoComplete="current-password"
                        placeholder="Your password"
                        required
                        feedback="Please enter your password."
                    />
                </Form.Group>

                <Button type="submit" variant="primary" size="lg" className="w-100" disabled={submitting}>
                    {submitting ? "Logging in…" : "Log in"}
                </Button>
            </Form>
        </AuthCard>
    );
};
export default login;
