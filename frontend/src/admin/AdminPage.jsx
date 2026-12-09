import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Tabs,
  Tab,
  Table,
  Button,
  Modal,
  Form,
  InputGroup,
} from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  FaUsers,
  FaUserDoctor,
  FaRegCalendarCheck,
  FaPlus,
  FaPen,
  FaTrashCan,
  FaMagnifyingGlass,
  FaRegClock,
} from "react-icons/fa6";
import { slots } from "../constants/slots";
import { Avatar, EmptyState, PageHeader, PageLoader, StatCard } from "../components/ui";

const API = "http://localhost:5000/api";
const withCookie = { withCredentials: true };

const emptyNewUser = {
  fullname: "",
  email: "",
  password: "",
  role: "user",
  doctorId: "",
};

// Doctor profiles as <option>s, used by the Add User form and the "make doctor" picker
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

// Active / Inactive switch for a login (users and doctors)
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

const SearchBox = ({ value, onChange, placeholder }) => (
  <InputGroup style={{ maxWidth: 320 }}>
    <InputGroup.Text className="bg-white"><FaMagnifyingGlass /></InputGroup.Text>
    <Form.Control
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={placeholder}
    />
  </InputGroup>
);

const matches = (q, ...fields) =>
  !q || fields.join(" ").toLowerCase().includes(q.trim().toLowerCase());

const AdminPage = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // search boxes, one per tab
  const [userQuery, setUserQuery] = useState("");
  const [doctorQuery, setDoctorQuery] = useState("");
  const [apptQuery, setApptQuery] = useState("");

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

  // "make this user a doctor" modal
  const [makeDoctor, setMakeDoctor] = useState(null); // { user, doctorId }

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
      return true;
    } catch (error) {
      showError(error, "Role update failed");
      return false;
    }
  };

  const handleRolePick = (u, role) => {
    if (role === "doctor") {
      // a doctor login must be linked to a doctor profile: ask which one
      setMakeDoctor({ user: u, doctorId: "" });
    } else {
      changeRole(u._id, role);
    }
  };

  const handleMakeDoctor = async (e) => {
    e.preventDefault();
    setSaving(true);
    const ok = await changeRole(makeDoctor.user._id, "doctor", makeDoctor.doctorId);
    setSaving(false);
    if (ok) setMakeDoctor(null);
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
    return <PageLoader />;
  }

  // Users tab lists plain users only: doctors are in the Doctors tab, admins are not listed
  const plainUsers = users.filter((u) => u.role === "user");
  const shownUsers = plainUsers.filter((u) => matches(userQuery, u.fullname, u.email));
  const shownDoctors = doctors.filter((d) => matches(doctorQuery, d.name, d.department, doctorLogin(d._id)?.email));
  const shownAppts = appointments.filter((a) =>
    matches(apptQuery, a.user?.fullname, a.doctor?.name, a.doctor?.department, a.date)
  );
  // profiles that have no login yet, for the "make doctor" picker
  const freeProfiles = doctors.filter((d) => !doctorLogin(d._id));

  const deleteLabel = { user: "user", doctor: "doctor profile", appointment: "appointment" }[deleteType] || deleteType;

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Admin Panel"
        subtitle="Manage users, doctors and appointments."
      >
        <Button
          variant="outline-primary"
          onClick={() => {
            setNewUser(emptyNewUser);
            setShowAddUser(true);
          }}
        >
          <FaPlus className="me-2" /> Add User
        </Button>
        <Button onClick={() => navigate("/register-doctor")}>
          <FaPlus className="me-2" /> Add Doctor
        </Button>
      </PageHeader>

      <Container className="pb-5">
        <Row className="g-3 mb-4">
          <Col sm={4}><StatCard icon={FaUsers} value={plainUsers.length} label="Users" /></Col>
          <Col sm={4}><StatCard icon={FaUserDoctor} value={doctors.length} label="Doctors" /></Col>
          <Col sm={4}><StatCard icon={FaRegCalendarCheck} value={appointments.length} label="Appointments" /></Col>
        </Row>

        <div className="surface">
          <Tabs defaultActiveKey="users" className="px-3 pt-2">

            {/* ================= USERS ================= */}
            <Tab eventKey="users" title={`Users (${plainUsers.length})`}>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-3">
                <SearchBox value={userQuery} onChange={setUserQuery} placeholder="Search users" />
                <small className="text-muted">
                  Inactive users can’t log in and are signed out on their next action.
                </small>
              </div>

              {shownUsers.length === 0 ? (
                <EmptyState icon={FaUsers} title={userQuery ? "No users match your search" : "No users yet"} />
              ) : (
                <Table hover responsive className="table-modern">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {shownUsers.map((u) => {
                      const active = u.status !== false;

                      return (
                        <tr key={u._id} className={active ? "" : "row-inactive"}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <Avatar name={u.fullname} photo={u.profilePhoto} size={36} />
                              <div className="min-w-0">
                                <div className="fw-semibold">{u.fullname}</div>
                                <div className="small text-muted">{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ minWidth: 130 }}>
                            <Form.Select
                              size="sm"
                              value={u.role}
                              onChange={(e) => handleRolePick(u, e.target.value)}
                              aria-label={`Role of ${u.fullname}`}
                            >
                              <option value="user">User</option>
                              <option value="doctor">Doctor</option>
                              <option value="admin">Admin</option>
                            </Form.Select>
                          </td>
                          <td>
                            <StatusSwitch user={u} onToggle={toggleStatus} />
                          </td>
                          <td className="text-end">
                            <Button
                              size="sm"
                              className="btn-soft-danger"
                              variant=""
                              onClick={() => openModal("user", u._id)}
                            >
                              <FaTrashCan className="me-1" /> Delete
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Tab>

            {/* ================= DOCTORS ================= */}
            <Tab eventKey="doctors" title={`Doctors (${doctors.length})`}>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-3">
                <SearchBox value={doctorQuery} onChange={setDoctorQuery} placeholder="Search doctors or departments" />
                <small className="text-muted">
                  An inactive doctor can’t log in to My Schedule. Users can still book them.
                </small>
              </div>

              {shownDoctors.length === 0 ? (
                <EmptyState icon={FaUserDoctor} title={doctorQuery ? "No doctors match your search" : "No doctors yet"} />
              ) : (
                <Table hover responsive className="table-modern">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Department</th>
                      <th>Login</th>
                      <th>Status</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {shownDoctors.map((d) => {
                      const login = doctorLogin(d._id);
                      const active = login?.status !== false;

                      return (
                        <tr key={d._id} className={login && !active ? "row-inactive" : ""}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <Avatar name={d.name} photo={d.photo} size={36} />
                              <span className="fw-semibold">Dr. {d.name}</span>
                            </div>
                          </td>
                          <td><span className="pill pill-muted">{d.department}</span></td>
                          <td>
                            {login ? (
                              <span className="small">{login.email}</span>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline-primary"
                                onClick={() => {
                                  setNewUser({ ...emptyNewUser, fullname: d.name, role: "doctor", doctorId: d._id });
                                  setShowAddUser(true);
                                }}
                              >
                                <FaPlus className="me-1" /> Create login
                              </Button>
                            )}
                          </td>
                          <td>
                            {login ? (
                              <StatusSwitch user={login} onToggle={toggleStatus} />
                            ) : (
                              <span className="small text-muted">No login</span>
                            )}
                          </td>
                          <td className="text-end">
                            <Button
                              size="sm"
                              className="btn-soft-danger"
                              variant=""
                              onClick={() => openModal("doctor", d._id)}
                            >
                              <FaTrashCan className="me-1" /> Delete
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Tab>

            {/* ================= APPOINTMENTS ================= */}
            <Tab eventKey="appointments" title={`Appointments (${appointments.length})`}>
              <div className="p-3">
                <SearchBox value={apptQuery} onChange={setApptQuery} placeholder="Search user, doctor or date" />
              </div>

              {shownAppts.length === 0 ? (
                <EmptyState
                  icon={FaRegCalendarCheck}
                  title={apptQuery ? "No appointments match your search" : "No appointments yet"}
                />
              ) : (
                <Table hover responsive className="table-modern">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Slot</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {shownAppts.map((a) => (
                      <tr key={a._id}>
                        <td className="fw-semibold">{a.user?.fullname || "N/A"}</td>
                        <td>
                          <div>Dr. {a.doctor?.name || "N/A"}</div>
                          <div className="small text-muted">{a.doctor?.department || "N/A"}</div>
                        </td>
                        <td className="text-nowrap">{a.date}</td>
                        <td className="text-nowrap">
                          <span className="pill"><FaRegClock /> {a.slot}</span>
                        </td>
                        <td className="text-end text-nowrap">
                          <Button
                            size="sm"
                            variant="outline-primary"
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
                            <FaPen className="me-1" size={11} /> Edit
                          </Button>
                          <Button
                            size="sm"
                            className="btn-soft-danger"
                            variant=""
                            onClick={() => openModal("appointment", a._id)}
                          >
                            <FaTrashCan className="me-1" /> Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Tab>

          </Tabs>
        </div>
      </Container>

      {/* ================= ADD USER MODAL ================= */}
      <Modal show={showAddUser} onHide={() => setShowAddUser(false)} centered>
        <Form onSubmit={handleAddUser}>
          <Modal.Header closeButton>
            <Modal.Title>{newUser.role === "doctor" && newUser.doctorId ? "Create doctor login" : "Add user"}</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <Form.Group className="mb-3" controlId="new-name">
              <Form.Label>Full name</Form.Label>
              <Form.Control required minLength={2} value={newUser.fullname} onChange={setField("fullname")} />
            </Form.Group>

            <Form.Group className="mb-3" controlId="new-email">
              <Form.Label>Email</Form.Label>
              <Form.Control required type="email" value={newUser.email} onChange={setField("email")} />
            </Form.Group>

            <Form.Group className="mb-3" controlId="new-password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                required
                type="password"
                minLength={6}
                autoComplete="new-password"
                value={newUser.password}
                onChange={setField("password")}
              />
              <Form.Text>At least 6 characters. Share it with the person so they can log in.</Form.Text>
            </Form.Group>

            <Form.Group className="mb-3" controlId="new-role">
              <Form.Label>Role</Form.Label>
              <Form.Select value={newUser.role} onChange={setField("role")}>
                <option value="user">User</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </Form.Select>
            </Form.Group>

            {newUser.role === "doctor" && (
              <Form.Group className="mb-3" controlId="new-doctor">
                <Form.Label>Doctor profile</Form.Label>
                <Form.Select required value={newUser.doctorId} onChange={setField("doctorId")}>
                  <DoctorOptions doctors={doctors} />
                </Form.Select>
                <Form.Text>
                  The doctor will see this profile's appointments. No profile yet? Use “Add Doctor” first.
                </Form.Text>
              </Form.Group>
            )}
          </Modal.Body>

          <Modal.Footer>
            <Button variant="light" onClick={() => setShowAddUser(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* ================= MAKE DOCTOR MODAL ================= */}
      <Modal show={!!makeDoctor} onHide={() => setMakeDoctor(null)} centered>
        {makeDoctor && (
          <Form onSubmit={handleMakeDoctor}>
            <Modal.Header closeButton>
              <Modal.Title>Make {makeDoctor.user.fullname} a doctor</Modal.Title>
            </Modal.Header>

            <Modal.Body>
              <p className="text-muted">
                Pick the doctor profile this login belongs to. They will see that
                profile's appointments in My Schedule, and move to the Doctors tab.
              </p>
              <Form.Group controlId="make-doctor-profile">
                <Form.Label>Doctor profile</Form.Label>
                <Form.Select
                  required
                  value={makeDoctor.doctorId}
                  onChange={(e) => setMakeDoctor({ ...makeDoctor, doctorId: e.target.value })}
                >
                  <DoctorOptions doctors={freeProfiles} />
                </Form.Select>
                <Form.Text>
                  {freeProfiles.length === 0
                    ? "Every doctor profile already has a login. Use “Add Doctor” to create a new profile first."
                    : "Only profiles without a login are listed."}
                </Form.Text>
              </Form.Group>
            </Modal.Body>

            <Modal.Footer>
              <Button variant="light" onClick={() => setMakeDoctor(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving || !makeDoctor.doctorId}>
                {saving ? "Saving…" : "Make doctor"}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

      {/* ================= EDIT APPOINTMENT MODAL ================= */}
      <Modal show={!!editing} onHide={() => setEditing(null)} centered>
        {editing && (
          <Form onSubmit={handleEditAppointment}>
            <Modal.Header closeButton>
              <Modal.Title>Edit appointment</Modal.Title>
            </Modal.Header>

            <Modal.Body>
              <p className="text-muted">{editing.label}</p>

              <Form.Group className="mb-3" controlId="edit-date">
                <Form.Label>Date</Form.Label>
                <Form.Control
                  required
                  type="date"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="edit-slot">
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
              <Button variant="light" onClick={() => setEditing(null)}>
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
          <Modal.Title>Delete {deleteLabel}?</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          This {deleteLabel} will be permanently deleted. This can't be undone.
        </Modal.Body>

        <Modal.Footer>
          <Button variant="light" onClick={() => setShowModal(false)}>
            Cancel
          </Button>

          <Button variant="danger" onClick={handleDelete}>
            Yes, delete
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default AdminPage;
