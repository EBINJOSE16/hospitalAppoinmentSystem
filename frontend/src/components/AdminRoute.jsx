import RoleRoute from "./RoleRoute";

const AdminRoute = ({ children }) => (
  <RoleRoute roles={["admin"]}>{children}</RoleRoute>
);

export default AdminRoute;
