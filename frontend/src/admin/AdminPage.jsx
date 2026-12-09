import React, { useEffect, useState } from "react";
import {
  Container,
  Tabs,
  Tab,
  Table,
  Button,
  Spinner,
  Modal,
  Form,
  Badge,
} from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { slots } from "../constants/slots";

const API = "http://localhost:5000/api";
const withCookie = { withCredentials: true };

const emptyNewUser = {
  fullname: "",
  email: "",
  password: "",
  role: "user",
  doctorId: "",
};

// Doctor profiles as <option>s, shared by the role picker and the Add User form
const DoctorOptions = ({ doctors }) => (
  <>
    <option value="">Select doctor…</option>
    {doctors.map((d) => (
      <option key={d._id} value={d._id}>
        Dr. {d.name} ({d.department})
      </option>
    ))}
  </>
);

// Active / Inactive switch for a login (users, admins and doctors)
const StatusSwitch = ({ user, disabled, onToggle }) => {
  const active = user.status !== false;
  return (
    <Form.Check
      type="switch"
      id={`status-${user._id}`}
      label={active ? "Active" : "Inactive"}
      checked={active}
      disabled={disabled}
      onChange={() => onToggle(user)}
    />
  );
};

const AdminPage = () => {
  const navigate = useNavigate();
  const { user: me } = useSelector((state) => state.user || {});

  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // delete confirm modal
  const [showModal, setShowModal] = useState(false);
  const [deleteType, setDeleteType] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  // add user modal
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState(emptyNewUser);
  const [saving, setSaving] = useState(false);

  // edit appointment modal
  const [editing, setEditing] = useState(null); // { _id, date, slot, label }

  // ================= FETCH DATA =================
  const fetchData = async () => {
    try {
      const [userRes, docRes, appRes] = await Promise.all([
        axios.get(`${API}/user/alluser`, withCookie),
        axios.get(`${API}/doctors`, withCookie),
        axios.get(`${API}/appointments`, withCookie),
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

  const showError = (error, fallback) =>
    toast.error(error.response?.data?.message || fallback);

  // ================= ROLE CHANGE =================
  // role: "user" | "doctor" | "admin"; doctorId is required for "doctor"
  const changeRole = async (id, role, doctorId) => {
    try {
      await axios.put(`${API}/user/change-role/${id}`, { role, doctorId }, withCookie);
      toast.success("Role updated");
      fetchData();
    } catch (error) {
      showError(error, "Role update failed");
    }
  };

  // the doctor login (role "doctor") linked to a doctor profile, if any
  const doctorLogin = (doctorId) =>
    users.find((u) => u.role === "doctor" && u.doctorProfile === doctorId);

  // ================= ACTIVE / INACTIVE =================
  const toggleStatus = async (u) => {
    try {
      await axios.patch(`${API}/user/user-status/${u._id}`, {}, withCookie);
      toast.success(`${u.fullname} is now ${u.status === false ? "active" : "inactive"}`);
      fetchData();
    } catch (error) {
      showError(error, "Status update failed");
    }
  };

  // ================= ADD USER =================
  const handleAddUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post(`${API}/user/admin-create`, newUser, withCookie);
      toast.success(`${newUser.fullname} added as ${newUser.role}`);
      setShowAddUser(false);
      setNewUser(emptyNewUser);
      fetchData();
    } catch (error) {
      showError(error, "Could not create user");
    } finally {
      setSaving(false);
    }
  };

  const setField = (field) => (e) =>
    setNewUser((prev) => ({ ...prev, [field]: e.target.value }));

  // ================= EDIT APPOINTMENT =================
  const handleEditAppointment = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(
        `${API}/appointments/${editing._id}`,
        { date: editing.date, slot: editing.slot },
        withCookie
      );
      toast.success("Appointment updated");
      setEditing(null);
      fetchData();
    } catch (error) {
      showError(error, "Could not update appointment");
    } finally {
      setSaving(false);
    }
  };

  // ================= DELETE =================
  const openModal = (type, id) => {
    setDeleteType(type);
    setSelectedId(id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      if (deleteType === "user") {
        await axios.delete(`${API}/user/${selectedId}`, withCookie);
        toast.success("User deleted");
      }

      if (deleteType === "doctor") {
        await axios.delete(`${API}/doctors/delete/${selectedId}`, withCookie);
        toast.success("Doctor deleted");
      }

      if (deleteType === "appointment") {
        await axios.delete(`${API}/appointments/${selectedId}`, withCookie);
        toast.success("Appointment deleted");
      }

      setShowModal(false);
      setSelectedId(null);
      setDeleteType("");
      fetchData();
    } catch (error) {
      showError(error, "Delete failed");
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
    <Container className="mt-4 mb-5">
      <h3 className="text-center mb-4">Admin Panel</h3>

      <Tabs defaultActiveKey="users" className="mb-3">

        {/* ================= USERS ================= */}
        <Tab eventKey="users" title="Users">
          <div className="d-flex justify-content-end mb-3">
            <Button
              variant="primary"
              onClick={() => {
                setNewUser(emptyNewUser);
                setShowAddUser(true);
              }}
            >
              + Add User
            </Button>
          </div>

          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {/* doctor logins are managed in the Doctors tab */}
              {users.filter((u) => u.role !== "doctor").map((u) => {
                const isMe = u._id === me?._id;
                const active = u.status !== false;

                return (
                  <tr key={u._id} className={active ? "" : "table-secondary"}>
                    <td>
                      {u.fullname} {isMe && <Badge bg="info">You</Badge>}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={u.role}
                        disabled={isMe}
                        onChange={(e) => changeRole(u._id, e.target.value)}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </Form.Select>
                    </td>
                    <td>
                      <StatusSwitch user={u} disabled={isMe} onToggle={toggleStatus} />
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={isMe}
                        onClick={() => openModal("user", u._id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <small className="text-muted">
            Inactive users cannot log in, and anyone already logged in is signed out on their next action.
          </small>
        </Tab>

        {/* ================= DOCTORS ================= */}
        <Tab eventKey="doctors" title="Doctors">
          <div className="d-flex justify-content-end mb-3">
            <Button variant="primary" onClick={() => navigate("/register-doctor")}>
              + Add Doctor
            </Button>
          </div>

          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Login email</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {doctors.map((d) => {
                const login = doctorLogin(d._id);
                const active = login?.status !== false;

                return (
                  <tr key={d._id} className={login && !active ? "table-secondary" : ""}>
                    <td>Dr. {d.name}</td>
                    <td>{d.department}</td>
                    <td>
                      {login ? (
                        login.email
                      ) : (
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => {
                            setNewUser({ ...emptyNewUser, fullname: d.name, role: "doctor", doctorId: d._id });
                            setShowAddUser(true);
                          }}
                        >
                          + Create login
                        </Button>
                      )}
                    </td>
                    <td>
                      {login ? (
                        <StatusSwitch user={login} onToggle={toggleStatus} />
                      ) : (
                        <span className="text-muted">No login</span>
                      )}
                    </td>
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
                );
              })}
            </tbody>
          </Table>
          <small className="text-muted">
            An inactive doctor cannot log in to My Schedule. Users can still see and book the doctor.
          </small>
        </Tab>

        {/* ================= APPOINTMENTS ================= */}
        <Tab eventKey="appointments" title="Appointments">
          <Table striped bordered hover responsive>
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
                  <td className="text-nowrap">
                    <Button
                      size="sm"
                      variant="warning"
                      className="me-2"
                      onClick={() =>
                        setEditing({
                          _id: a._id,
                          date: a.date,
                          slot: a.slot,
                          label: `${a.user?.fullname || "User"} with Dr. ${a.doctor?.name || "?"}`,
                        })
                      }
                    >
                      Edit
                    </Button>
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

      {/* ================= ADD USER MODAL ================= */}
      <Modal show={showAddUser} onHide={() => setShowAddUser(false)} centered>
        <Form onSubmit={handleAddUser}>
          <Modal.Header closeButton>
            <Modal.Title>Add User</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Full name</Form.Label>
              <Form.Control required minLength={2} value={newUser.fullname} onChange={setField("fullname")} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control required type="email" value={newUser.email} onChange={setField("email")} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                required
                type="password"
                minLength={6}
                autoComplete="new-password"
                value={newUser.password}
                onChange={setField("password")}
              />
              <Form.Text>Share this with the person so they can log in.</Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select value={newUser.role} onChange={setField("role")}>
                <option value="user">User</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </Form.Select>
            </Form.Group>

            {newUser.role === "doctor" && (
              <Form.Group className="mb-3">
                <Form.Label>Doctor profile</Form.Label>
                <Form.Select required value={newUser.doctorId} onChange={setField("doctorId")}>
                  <DoctorOptions doctors={doctors} />
                </Form.Select>
                <Form.Text>
                  The doctor will see this profile's appointments. No profile yet? Use “+ Add Doctor” first.
                </Form.Text>
              </Form.Group>
            )}
          </Modal.Body>

          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddUser(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving…" : "Add User"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* ================= EDIT APPOINTMENT MODAL ================= */}
      <Modal show={!!editing} onHide={() => setEditing(null)} centered>
        {editing && (
          <Form onSubmit={handleEditAppointment}>
            <Modal.Header closeButton>
              <Modal.Title>Edit Appointment</Modal.Title>
            </Modal.Header>

            <Modal.Body>
              <p className="text-muted">{editing.label}</p>

              <Form.Group className="mb-3">
                <Form.Label>Date</Form.Label>
                <Form.Control
                  required
                  type="date"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Time slot</Form.Label>
                <Form.Select
                  required
                  value={editing.slot}
                  onChange={(e) => setEditing({ ...editing, slot: e.target.value })}
                >
                  {slots.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Modal.Body>

            <Modal.Footer>
              <Button variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

      {/* ================= CONFIRM DELETE MODAL ================= */}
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
