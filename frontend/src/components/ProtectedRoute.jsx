import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const ProtectedRoute = ({ children }) => {

  const { isAuthenticated } = useSelector(
    (state) => state.user || {}
  );

  if (!isAuthenticated) {
    toast.error("Please login to access this page");
    return <Navigate to="/login" />;
  }

  return children;
};

export default ProtectedRoute;