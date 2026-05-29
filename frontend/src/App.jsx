import "bootstrap/dist/css/bootstrap.min.css";
import { Routes, Route, BrowserRouter } from "react-router-dom";
import 'bootstrap-icons/font/bootstrap-icons.css';

import Home from "./pages/home";
import Header from "./components/Header";
import Footer from "./components/footer";
import Login from "./components/login";
import Register from "./components/register";
import Book from "./pages/Book";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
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

function App() {

  return (
    <BrowserRouter>

      <ToastContainer />

      <Header />

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* PROTECTED BOOK ROUTES */}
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
          element={<RegisterDoctor />}
        />

        <Route
          path="/doctors"
          element={<DoctorPage />}
        />

        <Route
          path="/departments"
          element={<Department />}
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
      </Routes>

      <Footer />

    </BrowserRouter>
  );
}

export default App;