import React, { useEffect, useState } from "react";
import {
  Container,
  Tabs,
  Tab,
  Table,
  Button,
  Spinner,
  Modal,
} from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const AdminPage = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // modal
  const [showModal, setShowModal] = useState(false);
  const [deleteType, setDeleteType] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  // ================= FETCH DATA =================
  const fetchData = async () => {
    try {
      const [userRes, docRes, appRes] = await Promise.all([
        axios.get(`${API}/user/alluser`, { withCredentials: true }),
        axios.get(`${API}/doctors`, { withCredentials: true }),
        axios.get(`${API}/appointments`, { withCredentials: true }),
      ]);

      setUsers(userRes.data.users || []);
      setDoctors(docRes.data.doctors || []);
      setAppointments(appRes.data.appointments || []);
    } catch (error) {
      toast.error("Failed to load admin data");
      console.log(error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ================= ROLE TOGGLE =================
  const changeRole = async (id, role) => {
    try {
      const newRole = role === "admin" ? "user" : "admin";

      await axios.put(
        `${API}/user/change-role/${id}`,
        { role: newRole },
        { withCredentials: true }
      );

      toast.success("Role updated");
      fetchData();
    } catch (error) {
      toast.error("Role update failed");
    }
  };

  // ================= MODAL OPEN =================
  const openModal = (type, id) => {
    setDeleteType(type);
    setSelectedId(id);
    setShowModal(true);
  };

  // ================= DELETE HANDLER =================
  const handleDelete = async () => {
    try {
      if (deleteType === "user") {
        await axios.delete(`${API}/user/${selectedId}`, {
          withCredentials: true,
        });
        toast.success("User deleted");
      }

      if (deleteType === "doctor") {
        await axios.delete(`${API}/doctors/delete/${selectedId}`, {
          withCredentials: true,
        });
        toast.success("Doctor deleted");
      }

      if (deleteType === "appointment") {
        await axios.delete(`${API}/appointments/${selectedId}`, {
          withCredentials: true,
        });
        toast.success("Appointment deleted");
      }

      setShowModal(false);
      setSelectedId(null);
      setDeleteType("");
      fetchData();
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <Container className="mt-4">
      <h3 className="text-center mb-4">Admin Panel</h3>

      <Tabs defaultActiveKey="users" className="mb-3">

        {/* ================= USERS ================= */}
        <Tab eventKey="users" title="Users">
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.fullname}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <Button
                      size="sm"
                      variant="warning"
                      className="me-2"
                      onClick={() => changeRole(u._id, u.role)}
                    >
                      Toggle Role
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => openModal("user", u._id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Tab>

        {/* ================= DOCTORS ================= */}
        <Tab eventKey="doctors" title="Doctors">
          
          {/* ADD DOCTOR BUTTON */}
          <div className="d-flex justify-content-end mb-3">
            <Button
              variant="primary"
              onClick={() => navigate("/register-doctor")}
            >
              + Add Doctor
            </Button>
          </div>

          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {doctors.map((d) => (
                <tr key={d._id}>
                  <td>Dr. {d.name}</td>
                  <td>{d.department}</td>
                  <td>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => openModal("doctor", d._id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Tab>

        {/* ================= APPOINTMENTS ================= */}
        <Tab eventKey="appointments" title="Appointments">
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>User</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date</th>
                <th>Slot</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map((a) => (
                <tr key={a._id}>
                  <td>{a.user?.fullname || "N/A"}</td>
                  <td>Dr. {a.doctor?.name || "N/A"}</td>
                  <td>{a.doctor?.department || "N/A"}</td>
                  <td>{a.date}</td>
                  <td>{a.slot}</td>
                  <td>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => openModal("appointment", a._id)}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Tab>

      </Tabs>

      {/* ================= CONFIRM MODAL ================= */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Are you sure you want to delete this {deleteType}?
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>

          <Button variant="danger" onClick={handleDelete}>
            Yes Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminPage;