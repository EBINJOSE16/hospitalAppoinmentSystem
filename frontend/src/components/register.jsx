import { Button, Col, Container, Form, Row } from "react-bootstrap"
import * as formik from 'formik';
import * as yup from 'yup';
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import instance from "../components/axious";



const Register = () => {
    const { Formik } = formik;
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const schema = yup.object().shape({
        fullname: yup.string().required("please enter your  fullname").min(2, "name must be more than two characters"),
        email: yup.string().required("enter your email").email("pls type proper one"),
        password: yup.string().required("enter your password").min(4, "password must be more than 4 characters").max(10, "password should be below 10 characters"),
        profilePhoto: yup.mixed().nullable()
            .test("fileSize","file size should be less than 1mb",(value ) => {
                if (!value||!(value instanceof File)) {
                    return true
                }
                return value.size <= 1024 * 1024 * 1;
            })
             .test("fileType","unsupported file format-- only support JPG,JPEG,PNG format",(value ) => {
                if (!value||!(value instanceof File)) {
                    return true
                }
                return ["image/jpeg","image/jpg","image/png"].includes(value.type); 
            }),
    });


    const handleregister = async (values) => {
        console.log("values--->", values);
            const formdata = new FormData();
            for (let key in values ) {
               formdata.append(key,values[key]);                
            }
        try {
            const { data } = await instance.post("/user/register", formdata)
            toast.success(data?.message);
            navigate("/login")

        } catch (error) {
            toast.error(error?.response?.data?.message || error.message);
        }

        // dispatch(userRegister(values))


    }
    return (
        <>
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: "90vh" }}>
  <Row className="w-100 justify-content-center">
    <Col md={6} lg={5}>
      
      <div className="p-4 shadow rounded bg-white mb-5">
        <h3 className="text-center mb-4">Register</h3>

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
          {({ handleSubmit, handleChange, handleBlur, values, errors, touched, setFieldValue }) => (

            <Form noValidate onSubmit={handleSubmit}>
              
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  name="fullname"
                  type="text"
                  placeholder="Full Name"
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

              <Form.Group className="mb-3">
                <Form.Label>Email address</Form.Label>
                <Form.Control
                  name="email"
                  type="email"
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

              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  name="password"
                  type="password"
                  placeholder="xxxxxxxx"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isValid={touched.password && !errors.password}
                  isInvalid={touched.password && !!errors.password}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.password}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Profile Photo</Form.Label>
                <Form.Control
                  type="file"
                  name="profilePhoto"
                  onChange={(event) => {
                    const file = event?.currentTarget?.files[0] ?? null;
                    setFieldValue("profilePhoto", file);
                  }}
                  isInvalid={!!errors.profilePhoto}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.profilePhoto}
                </Form.Control.Feedback>
              </Form.Group>

              <div className="d-grid mb-3">
                <Button type="submit" variant="primary">
                  Register
                </Button>
              </div>

              {/* LOGIN LINK */}
              <div className="text-center">
                <small>
                  Already have an account?{" "}
                  <Link to="/login">Login</Link>
                </small>
              </div>

            </Form>
          )}
        </Formik>

      </div>

    </Col>
  </Row>
</Container>
        </>
    )
}
export default Register;