import {
  Button,
  Container,
  Nav,
  Navbar,
  Image,
} from "react-bootstrap";

import "./header.css";
import { FaHospital } from "react-icons/fa6";
import { FaCalendarCheck } from "react-icons/fa"; // ✅ NEW ICON
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { userLogout } from "../redux/userslice";
import instance from "./axious";

const Header = () => {
  const { isAuthenticated, user } = useSelector(
    (state) => state.user || {}
  );

  const role = user?.role;

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    // clear the login cookie on the server too, so the next login starts clean
    await instance.post("/user/logout").catch(() => {});
    dispatch(userLogout());
    navigate("/login");
  };

  return (
    <Navbar
      collapseOnSelect
      expand="lg"
      className="custom-navbar bg-body-tertiary"
    >
      <Container>

        {/* LOGO */}
        <Navbar.Brand
          as={NavLink}
          to="/"
          className="d-flex align-items-center"
        >
          <FaHospital className="me-2" />
          HealthCare
        </Navbar.Brand>

        <Navbar.Toggle />

        <Navbar.Collapse className="justify-content-center">
          <Nav className="navbar-content">

            <Nav.Link as={NavLink} to="/">
              Home
            </Nav.Link>

            <Nav.Link as={NavLink} to="/doctors">
              Doctors
            </Nav.Link>

            <Nav.Link as={NavLink} to="/departments">
              Departments
            </Nav.Link>

            <Nav.Link as={NavLink} to="/about">
              About
            </Nav.Link>

            <Nav.Link as={NavLink} to="/contact">
              Contact
            </Nav.Link>

            {/* ✅ PATIENT: MY APPOINTMENTS */}
            {isAuthenticated && role === "user" && (
              <Nav.Link as={NavLink} to="/appointments">
                My Appointments
              </Nav.Link>
            )}

            {/* ✅ DOCTOR: DASHBOARD */}
            {isAuthenticated && role === "doctor" && (
              <Nav.Link as={NavLink} to="/doctor-dashboard">
                My Schedule
              </Nav.Link>
            )}

            {/* ✅ ADMIN PANEL (ONLY ADMIN) */}
            {isAuthenticated && role === "admin" && (
              <>
                <Nav.Link as={NavLink} to="/admin">
                  Admin Panel
                </Nav.Link>
                <Nav.Link as={NavLink} to="/register-doctor">
                  Add Doctor
                </Nav.Link>
              </>
            )}

            {isAuthenticated ? (
              <Nav.Link
                onClick={handleLogout}
                style={{ cursor: "pointer" }}
              >
                Logout
              </Nav.Link>
            ) : (
              <Nav.Link as={NavLink} to="/login">
                Login
              </Nav.Link>
            )}

          </Nav>
        </Navbar.Collapse>


        {/* RIGHT SIDE */}
        <div className="d-flex align-items-center gap-3">

          {isAuthenticated && (
            <div
              className="profile-section d-flex align-items-center gap-2"
              onClick={() => navigate("/profile")}
              style={{ cursor: "pointer" }}
            >

              <Image
                src={
                  user?.profilePhoto
                    ? `${import.meta.env.VITE_SERVER_URL}${user.profilePhoto}`
                    : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                roundedCircle
                className="profile-img"
              />

              <span className="profile-name">
                {user?.fullname}
              </span>

            </div>
          )}

          {/* BOOK BUTTON (patients and visitors only) */}
          {(!isAuthenticated || role === "user") && (
            <Link to="/book">
              <Button variant="primary">
                Book Appointment
              </Button>
            </Link>
          )}
       

        </div>
      </Container>
    </Navbar>
  );
};

export default Header;