import "bootstrap/dist/css/bootstrap.min.css";
import { Routes, Route, BrowserRouter } from "react-router-dom";
import 'bootstrap-icons/font/bootstrap-icons.css';
import "react-toastify/dist/ReactToastify.css";
import "./index.css"; // theme: must load after Bootstrap

import Home from "./pages/home";
import Header from "./components/Header";
import Footer from "./components/footer";
import Login from "./components/login";
import Register from "./components/register";
import Book from "./pages/Book";
import { ToastContainer } from "react-toastify";
import Contact from "./pages/contact";
import About from "./pages/about";
import RegisterDoctor from "./pages/registerdoctor";
import DoctorPage from "./pages/doctorpage";
import DoctorByDepartment from "./pages/doctorbydep";
import Department from "./pages/homeComponents/department";
import Profile from "./pages/profile";

import ProtectedRoute from "./components/ProtectedRoute";
import DoctorDetails from "./pages/DoctorDetails";
import AdminRoute from "./components/AdminRoute";
import AdminPage from "./admin/AdminPage";
import Appointments from "./pages/myAppoinment";
import RoleRoute from "./components/RoleRoute";
import DoctorDashboard from "./pages/DoctorDashboard";

function App() {

  return (
    <BrowserRouter>

      <ToastContainer position="top-right" autoClose={3000} newestOnTop />

      <Header />

      <main className="app-main">
      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* BOOKING: any logged-in account (user, doctor or admin) */}
        <Route
          path="/book"
          element={
            <ProtectedRoute>
              <Book />
            </ProtectedRoute>
          }
        />

        <Route
          path="/book/:id"
          element={
            <ProtectedRoute>
              <Book />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route path="/contact" element={<Contact />} />

        <Route path="/about" element={<About />} />

        <Route
          path="/register-doctor"
          element={
            <AdminRoute>
              <RegisterDoctor />
            </AdminRoute>
          }
        />

        <Route
          path="/doctors"
          element={<DoctorPage />}
        />

        <Route
          path="/departments"
          element={<Department page />}
        />

        <Route
          path="/doctors/:department"
          element={<DoctorByDepartment />}
        />
        <Route path="/doctor/:id" element={<DoctorDetails />} />

        <Route
  path="/admin"
  element={
    <AdminRoute>
      <AdminPage />
    </AdminRoute>
  }
/>
        <Route
          path="/appointments"
          element={
            <ProtectedRoute>
              <Appointments />
            </ProtectedRoute>
          }
        />

        {/* DOCTOR-ONLY */}
        <Route
          path="/doctor-dashboard"
          element={
            <RoleRoute roles={["doctor"]}>
              <DoctorDashboard />
            </RoleRoute>
          }
        />
      </Routes>
      </main>

      <Footer />

    </BrowserRouter>
  );
}

export default App;