import { Button, Form } from "react-bootstrap";
import * as formik from "formik";
import * as yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaUserPlus } from "react-icons/fa6";
import instance from "../components/axious";
import { AuthCard } from "./ui";
import PasswordInput from "./PasswordInput";

const Register = () => {
    const { Formik } = formik;
    const navigate = useNavigate();
    const schema = yup.object().shape({
        fullname: yup.string().required("Please enter your full name").min(2, "Name must be at least 2 characters"),
        email: yup.string().required("Please enter your email").email("Please enter a valid email address"),
        password: yup.string().required("Please enter a password").min(4, "Password must be at least 4 characters").max(10, "Password must be 10 characters or fewer"),
        profilePhoto: yup.mixed().nullable()
            .test("fileSize", "Photo must be smaller than 1 MB", (value) => {
                if (!value || !(value instanceof File)) {
                    return true;
                }
                return value.size <= 1024 * 1024 * 1;
            })
            .test("fileType", "Only JPG, JPEG or PNG images are supported", (value) => {
                if (!value || !(value instanceof File)) {
                    return true;
                }
                return ["image/jpeg", "image/jpg", "image/png"].includes(value.type);
            }),
    });

    const handleregister = async (values) => {
        const formdata = new FormData();
        for (let key in values) {
            formdata.append(key, values[key]);
        }
        try {
            const { data } = await instance.post("/user/register", formdata);
            toast.success(data?.message);
            navigate("/login");
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message);
        }
    };

    return (
        <AuthCard
            icon={FaUserPlus}
            title="Create your account"
            subtitle="It takes less than a minute."
            footer={
                <>
                    Already have an account? <Link to="/login" className="fw-semibold">Log in</Link>
                </>
            }
        >
            <Formik
                validationSchema={schema}
                onSubmit={handleregister}
                initialValues={{
                    fullname: "",
                    email: "",
                    password: "",
                    profilePhoto: null,
                }}
                validateOnMount={false}
                validateOnBlur={true}
            >
                {({ handleSubmit, handleChange, handleBlur, values, errors, touched, setFieldValue, isSubmitting }) => (
                    <Form noValidate onSubmit={handleSubmit}>
                        <Form.Group className="mb-3" controlId="reg-name">
                            <Form.Label>Full name</Form.Label>
                            <Form.Control
                                name="fullname"
                                type="text"
                                autoComplete="name"
                                placeholder="e.g. Anu Joseph"
                                value={values.fullname}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                isValid={touched.fullname && !errors.fullname}
                                isInvalid={touched.fullname && !!errors.fullname}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.fullname}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="reg-email">
                            <Form.Label>Email address</Form.Label>
                            <Form.Control
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="name@example.com"
                                value={values.email}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                isValid={touched.email && !errors.email}
                                isInvalid={touched.email && !!errors.email}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.email}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="reg-password">
                            <Form.Label>Password</Form.Label>
                            <PasswordInput
                                name="password"
                                autoComplete="new-password"
                                placeholder="4 to 10 characters"
                                value={values.password}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                isValid={touched.password && !errors.password}
                                isInvalid={touched.password && !!errors.password}
                                feedback={errors.password}
                            />
                        </Form.Group>

                        <Form.Group className="mb-4" controlId="reg-photo">
                            <Form.Label>
                                Profile photo <span className="text-muted fw-normal">(optional)</span>
                            </Form.Label>
                            <Form.Control
                                type="file"
                                name="profilePhoto"
                                accept="image/png, image/jpeg"
                                onChange={(event) => {
                                    const file = event?.currentTarget?.files[0] ?? null;
                                    setFieldValue("profilePhoto", file);
                                }}
                                isInvalid={!!errors.profilePhoto}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.profilePhoto}
                            </Form.Control.Feedback>
                            <Form.Text>JPG or PNG, up to 1 MB.</Form.Text>
                        </Form.Group>

                        <Button type="submit" variant="primary" size="lg" className="w-100" disabled={isSubmitting}>
                            {isSubmitting ? "Creating account…" : "Create account"}
                        </Button>
                    </Form>
                )}
            </Formik>
        </AuthCard>
    );
};
export default Register;
