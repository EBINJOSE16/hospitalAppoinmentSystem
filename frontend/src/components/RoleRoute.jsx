import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { rolesOf } from "../constants/roles";

// Home page for each role, used after login and when someone opens a page
// that belongs to another role.
export const homePathFor = (role) => {
  if (role === "admin") return "/admin";
  if (role === "doctor") return "/doctor-dashboard";
  return "/";
};

// Only lets users with one of the given roles see the page.
const RoleRoute = ({ roles, children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.user || {});

  const loggedIn = isAuthenticated && user;
  // a "Doctor · Admin" may open both doctor and admin pages
  const allowed = loggedIn && roles.some((role) => rolesOf(user).includes(role));

  // show the message after rendering (a toast during render makes React warn)
  useEffect(() => {
    if (!loggedIn) {
      toast.error("Please login to access this page", { toastId: "login-required" });
    } else if (!allowed) {
      toast.error("You don't have permission to access this page", { toastId: "no-permission" });
    }
  }, [loggedIn, allowed]);

  if (!loggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (!allowed) {
    return <Navigate to={homePathFor(user.role)} replace />;
  }

  return children;
};

export default RoleRoute;
