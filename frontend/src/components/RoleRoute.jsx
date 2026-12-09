import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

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

  if (!isAuthenticated || !user) {
    toast.error("Please login to access this page", { toastId: "login-required" });
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    toast.error("You don't have permission to access this page", { toastId: "no-permission" });
    return <Navigate to={homePathFor(user.role)} replace />;
  }

  return children;
};

export default RoleRoute;
