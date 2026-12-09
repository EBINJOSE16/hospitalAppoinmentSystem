import { useEffect, useRef, useState } from "react";
import { Button, Col, Container, Form, Row } from "react-bootstrap"
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { userLogin } from "../redux/userslice";
import instance from "../components/axious";
import { homePathFor } from "./RoleRoute";
const login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate()
   const { isAuthenticated, user } = useSelector((state) => state.user);

    const [validated, setValidated] = useState(false);
    const [logindata, setlogindata] = useState({
        email: "",
        password: "",
    })
    const emailref = useRef(null);
    const handlekeyup = (e) => {
        setlogindata((prev) => {
            const updatedata = { ...prev }
            updatedata[e.target.name] = e.target.value;
            return updatedata;


        })

    }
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

    }, [])




    const handlesubmit = async (e) => {

        e.preventDefault();
        const form = e.currentTarget;
        if (form.checkValidity() === false) {
            e.stopPropagation();
            setValidated(true);
            return;
        }


        try {
            const { data } = await instance.post("/user/login", logindata)


            dispatch(userLogin(data?.user));
            toast.success(data?.message);
            navigate(homePathFor(data?.user?.role));
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message);
        }



        setTimeout(() => {

        }, 500);

    };


    // console.log("logindata--->", logindata);


    return (
        <>
<Container className="d-flex justify-content-center align-items-center" style={{ minHeight: "80vh" }}>
  <Row className="w-100 justify-content-center">
    <Col md={5} lg={4}>
      
      <div className="p-4 shadow rounded bg-white mb-4">
        <h3 className="text-center mb-4">Login</h3>

        {isAuthenticated ? (
          <Navigate to={homePathFor(user?.role)} replace />
        ) : (
          <>
            <Form noValidate validated={validated} onSubmit={handlesubmit}>
              
              <Form.Group className="mb-3">
                <Form.Label>Email address</Form.Label>
                <Form.Control
                  onChange={handlekeyup}
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  required
                  ref={emailref}
                />
                <Form.Control.Feedback type="invalid">
                  Please enter the email!
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  onChange={handlekeyup}
                  name="password"
                  type="password"
                  placeholder="xxxxxxxx"
                  required
                />
                <Form.Control.Feedback type="invalid">
                  Please enter the password!
                </Form.Control.Feedback>
              </Form.Group>

              <div className="d-grid mb-3">
                <Button type="submit" variant="primary">
                  Login
                </Button>
              </div>
            </Form>

            {/* REGISTER LINK */}
            <div className="text-center">
              <small>
                Don’t have an account?{" "}
                <Link to="/register">Register</Link>
              </small>
            </div>
          </>
        )}
      </div>

    </Col>
  </Row>
</Container>

        </>
    )
}
export default login;



