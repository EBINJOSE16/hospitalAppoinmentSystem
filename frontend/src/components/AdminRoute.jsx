import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const AdminRoute = ({ children }) => {

  const { user } = useSelector((state) => state.user || {});

  if (!user || user.role !== "admin") {

    toast.error("You don't have permission to access this page");

    // return <Navigate to="/login" />;
  }

  return children;
};

export default AdminRoute;