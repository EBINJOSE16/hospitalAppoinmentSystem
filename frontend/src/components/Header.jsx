import { Button, Container, Nav, Navbar } from "react-bootstrap";

import "./header.css";
import { FaHospital } from "react-icons/fa6";
import { FiLogOut } from "react-icons/fi";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { userLogout } from "../redux/userslice";
import instance from "./axious";
import { Avatar } from "./ui";

const ROLE_LABEL = { user: "User", doctor: "Doctor", admin: "Admin" };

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
      expand="xl"
      sticky="top"
      className="custom-navbar"
    >
      <Container>

        {/* LOGO */}
        <Navbar.Brand as={NavLink} to="/" className="brand">
          <span className="brand-mark">
            <FaHospital />
          </span>
          HealthCare
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-nav" />

        <Navbar.Collapse id="main-nav">
          <Nav className="navbar-content mx-xl-auto">

            <Nav.Link as={NavLink} to="/" end>
              Home
            </Nav.Link>

            <Nav.Link as={NavLink} to="/doctors" end>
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

            {/* USER: MY APPOINTMENTS */}
            {isAuthenticated && role === "user" && (
              <Nav.Link as={NavLink} to="/appointments">
                My Appointments
              </Nav.Link>
            )}

            {/* DOCTOR: DASHBOARD */}
            {isAuthenticated && role === "doctor" && (
              <Nav.Link as={NavLink} to="/doctor-dashboard">
                My Schedule
              </Nav.Link>
            )}

            {/* ADMIN ONLY */}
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
          </Nav>

          {/* RIGHT SIDE */}
          <div className="nav-actions">
            {/* BOOK BUTTON (users and visitors only) */}
            {(!isAuthenticated || role === "user") && (
              <Button as={Link} to="/book" variant="primary">
                Book Appointment
              </Button>
            )}

            {isAuthenticated ? (
              <>
                <Link to="/profile" className="profile-chip" title="My profile">
                  <Avatar name={user?.fullname} photo={user?.profilePhoto} size={34} />
                  <span className="profile-text">
                    <span className="profile-name">{user?.fullname}</span>
                    <span className="profile-role">{ROLE_LABEL[role] || role}</span>
                  </span>
                </Link>

                <Button
                  variant="link"
                  className="logout-btn"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <FiLogOut size={18} />
                  <span className="d-xl-none ms-2">Logout</span>
                </Button>
              </>
            ) : (
              <Button as={NavLink} to="/login" variant="outline-primary">
                Login
              </Button>
            )}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
