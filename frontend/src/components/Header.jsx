import { useEffect, useState } from "react";
import { Button, Container, Dropdown, Nav, Navbar } from "react-bootstrap";

import "./header.css";
import {
  FaHospital,
  FaBell,
  FaChevronDown,
  FaRegUser,
  FaCalendarPlus,
  FaUserPlus,
  FaRegClock,
} from "react-icons/fa6";
import { FiLogOut } from "react-icons/fi";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { userLogout } from "../redux/userslice";
import instance from "./axious";
import { Avatar } from "./ui";
import { ROLE_LABEL, isAdmin, isDoctor, roleKey } from "../constants/roles";

const Header = () => {
  const { isAuthenticated, user } = useSelector(
    (state) => state.user || {}
  );

  const role = user?.role;
  // doctors and admins get a shorter menu: their own pages instead of the public ones
  const isStaff = isAuthenticated && (isDoctor(user) || isAdmin(user));
  const roleLabel = user?.isSuperAdmin ? "Super Admin" : ROLE_LABEL[roleKey(user)] || role;

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // super admin only: number of "make admin" requests waiting for approval
  const [approvals, setApprovals] = useState({ isSuperAdmin: false, count: 0 });

  useEffect(() => {
    if (!isAuthenticated || role !== "admin") {
      setApprovals({ isSuperAdmin: false, count: 0 });
      return;
    }

    const load = () =>
      instance
        .get("/user/role-requests")
        .then(({ data }) =>
          setApprovals({ isSuperAdmin: !!data.isSuperAdmin, count: data.pending?.length || 0 })
        )
        .catch(() => {});

    load();
    const timer = setInterval(load, 30000); // check every 30 seconds
    window.addEventListener("role-requests-changed", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("role-requests-changed", load);
    };
  }, [isAuthenticated, role]);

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

            {/* public pages (still in the footer for doctors and admins) */}
            {!isStaff && (
              <>
                <Nav.Link as={NavLink} to="/departments">
                  Departments
                </Nav.Link>

                <Nav.Link as={NavLink} to="/about">
                  About
                </Nav.Link>

                <Nav.Link as={NavLink} to="/contact">
                  Contact
                </Nav.Link>
              </>
            )}

            {/* MY APPOINTMENTS (anyone can book, so anyone logged in has bookings) */}
            {isAuthenticated && (
              <Nav.Link as={NavLink} to="/appointments">
                My Appointments
              </Nav.Link>
            )}

            {/* DOCTOR: DASHBOARD */}
            {isAuthenticated && isDoctor(user) && (
              <Nav.Link as={NavLink} to="/doctor-dashboard">
                My Schedule
              </Nav.Link>
            )}

            {/* ADMIN ONLY */}
            {isAuthenticated && isAdmin(user) && (
              <>
                {/* "Add Doctor" is a button inside the Admin Panel */}
                <Nav.Link as={NavLink} to="/admin">
                  Admin Panel
                </Nav.Link>
              </>
            )}
          </Nav>

          {/* RIGHT SIDE */}
          <div className="nav-actions">
            {/* BOOK BUTTON (visitors and patients; doctors and admins book from a doctor's card) */}
            {!isStaff && (
              <Button as={Link} to="/book" variant="primary" className="book-btn">
                Book<span className="book-btn-long"> Appointment</span>
              </Button>
            )}

            {approvals.isSuperAdmin && (
              <Link
                to="/admin?tab=approvals"
                className={`bell-btn ${approvals.count ? "has-alerts" : ""}`}
                title={approvals.count ? `${approvals.count} admin request(s) need your approval` : "No requests waiting"}
                aria-label={`${approvals.count} approvals waiting`}
              >
                <FaBell size={17} />
                {approvals.count > 0 && <span className="bell-count">{approvals.count}</span>}
              </Link>
            )}

            {isAuthenticated ? (
              // PROFILE MENU: view profile, the extra links, and log out
              // opens to the left on wide screens, to the right in the folded phone menu
              <Dropdown align={{ xl: "end" }} className="profile-menu">
                <Dropdown.Toggle as="button" type="button" className="profile-chip" aria-label="Account menu">
                  <Avatar name={user?.fullname} photo={user?.profilePhoto} size={34} />
                  <span className="profile-text">
                    <span className="profile-name">{user?.fullname}</span>
                    <span className="profile-role">{roleLabel}</span>
                  </span>
                  <FaChevronDown size={11} className="text-muted ms-1" />
                </Dropdown.Toggle>

                <Dropdown.Menu className="profile-dropdown">
                  <Dropdown.Header>
                    <div className="fw-semibold text-body text-truncate">{user?.fullname}</div>
                    <div className="small text-truncate">{user?.email}</div>
                  </Dropdown.Header>
                  <Dropdown.Divider />
                  <Dropdown.Item as={Link} to="/profile">
                    <FaRegUser className="me-2" /> View profile
                  </Dropdown.Item>
                  {isStaff && (
                    <Dropdown.Item as={Link} to="/book">
                      <FaCalendarPlus className="me-2" /> Book appointment
                    </Dropdown.Item>
                  )}
                  {isAdmin(user) && (
                    <Dropdown.Item as={Link} to="/register-doctor">
                      <FaUserPlus className="me-2" /> Add doctor
                    </Dropdown.Item>
                  )}
                  {isDoctor(user) && (
                    <Dropdown.Item as={Link} to="/doctor-dashboard#availability">
                      <FaRegClock className="me-2" /> Appointment times &amp; leave
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item as="button" onClick={handleLogout} className="text-danger">
                    <FiLogOut className="me-2" /> Log out
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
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
