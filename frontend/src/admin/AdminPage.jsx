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
  Badge,
} from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FaUsers,
  FaUserDoctor,
  FaUserShield,
  FaRegCalendarCheck,
  FaPlus,
  FaPen,
  FaTrashCan,
  FaMagnifyingGlass,
  FaRegClock,
  FaCheck,
  FaXmark,
  FaBell,
  FaCrown,
  FaUmbrellaBeach,
  FaStar,
} from "react-icons/fa6";
import { slots, leaveRange, todayLocal, prettyDate, statusOf } from "../constants/slots";
import AppointmentSummary from "../components/AppointmentSummary";
import { Stars, RatingLine } from "../components/Stars";
import { Avatar, EmptyState, PageHeader, PageLoader, StatCard } from "../components/ui";

const API = "http://localhost:5000/api";
const withCookie = { withCredentials: true };

import { ROLE_LABEL, roleKey, withArticle } from "../constants/roles";
import ProfileModal from "./ProfileModal";

// tell the header to refresh its approvals badge
export const announceRequestsChanged = () =>
  window.dispatchEvent(new Event("role-requests-changed"));

const emptyNewUser = {
  fullname: "",
  email: "",
  password: "",
  role: "user",
  doctorId: "",
};

// Doctor profiles as <option>s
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

// Active / Inactive switch for a login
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

const RolePicker = ({ user, onPick, disabled }) => (
  <Form.Select
    size="sm"
    value={roleKey(user)}
    disabled={disabled}
    onChange={(e) => onPick(user, e.target.value)}
    aria-label={`Role of ${user.fullname}`}
    style={{ minWidth: 120 }}
  >
    <option value="user">User</option>
    <option value="doctor">Doctor</option>
    <option value="admin">Admin</option>
    {/* doctors become Doctor · Admin by picking Admin and keeping the "Keep as doctor too"
        switch on; this option only shows someone who already is one */}
    {roleKey(user) === "doctor-admin" && <option value="doctor-admin">Doctor · Admin</option>}
  </Form.Select>
);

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

const when = (date) =>
  date ? new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "";

const AdminPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "users";
  const setTab = (key) => setSearchParams(key === "users" ? {} : { tab: key }, { replace: true });

  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewQuery, setReviewQuery] = useState("");
  const [deletingReview, setDeletingReview] = useState(null); // review waiting for confirmation
  const [viewing, setViewing] = useState(null); // profile popup: { user, doctor }
  const [requests, setRequests] = useState({ pending: [], recent: [] });
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [meId, setMeId] = useState(null);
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

  // role change waiting for confirmation: { user, role, doctorId }
  const [roleChange, setRoleChange] = useState(null);

  // super admin: edit an admin's account: { _id, fullname, email, password, isSelf }
  const [editAdmin, setEditAdmin] = useState(null);

  // ================= FETCH DATA =================
  const fetchData = async () => {
    try {
      const [userRes, docRes, appRes, reqRes, reviewRes] = await Promise.all([
        axios.get(`${API}/user/alluser`, withCookie),
        axios.get(`${API}/doctors`, withCookie),
        axios.get(`${API}/appointments`, withCookie),
        axios.get(`${API}/user/role-requests`, withCookie),
        axios.get(`${API}/reviews`, withCookie),
      ]);

      setReviews(reviewRes.data.reviews || []);
      setUsers(userRes.data.users || []);
      setDoctors(docRes.data.doctors || []);
      setAppointments(appRes.data.appointments || []);
      setRequests({ pending: reqRes.data.pending || [], recent: reqRes.data.recent || [] });
      setIsSuperAdmin(!!reqRes.data.isSuperAdmin);
    } catch (error) {
      toast.error("Failed to load admin data");
      console.log(error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    try {
      setMeId(JSON.parse(localStorage.getItem("user") || "null")?._id || null);
    } catch {
      setMeId(null);
    }
    fetchData();
  }, []);

  const showError = (error, fallback) =>
    toast.error(error.response?.data?.message || fallback);

  // ================= ROLE CHANGE (always confirmed first) =================
  // role keys: "user" | "doctor" | "admin" | "doctor-admin" (see constants/roles)
  const askRoleChange = (u, role) => {
    if (role === roleKey(u)) return;
    // a doctor made admin keeps doctor access by default (senior doctor with admin access)
    if (role === "admin" && roleKey(u) === "doctor") role = "doctor-admin";
    setRoleChange({ user: u, role, doctorId: "" });
  };

  const confirmRoleChange = async (e) => {
    e.preventDefault();
    const { user: u, role, doctorId } = roleChange;
    setSaving(true);
    try {
      const { data, status } = await axios.put(
        `${API}/user/change-role/${u._id}`,
        { role, doctorId },
        withCookie
      );
      if (status === 202 || data.pending) {
        toast.info(data.message);
      } else {
        toast.success(`${u.fullname} is now ${withArticle(role)}`);
      }
      setRoleChange(null);
      fetchData();
      announceRequestsChanged();
    } catch (error) {
      showError(error, "Role update failed");
    } finally {
      setSaving(false);
    }
  };

  // the login linked to a doctor profile (a doctor, or a "Doctor · Admin"), if any
  const doctorLogin = (doctorId) =>
    users.find((u) => (u.role === "doctor" || u.role === "admin") && u.doctorProfile === doctorId);

  // open someone's profile popup (with their doctor profile, if they have one)
  const openProfile = (u) =>
    setViewing({ user: u, doctor: doctors.find((d) => d._id === u.doctorProfile) || null });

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
      const { data } = await axios.post(`${API}/user/admin-create`, newUser, withCookie);
      if (data.pending) {
        toast.info(data.message);
      } else {
        toast.success(`${newUser.fullname} added as ${ROLE_LABEL[newUser.role]}`);
      }
      setShowAddUser(false);
      setNewUser(emptyNewUser);
      fetchData();
      announceRequestsChanged();
    } catch (error) {
      showError(error, "Could not create user");
    } finally {
      setSaving(false);
    }
  };

  const setField = (field) => (e) =>
    setNewUser((prev) => ({ ...prev, [field]: e.target.value }));

  // ================= APPROVALS (super admin) =================
  const decide = async (request, action) => {
    try {
      const { data } = await axios.patch(
        `${API}/user/role-requests/${request._id}`,
        { action },
        withCookie
      );
      toast.success(data.message);
      fetchData();
      announceRequestsChanged();
    } catch (error) {
      showError(error, "Could not update the request");
    }
  };

  // ================= EDIT ADMIN ACCOUNT (super admin) =================
  const handleEditAdmin = async (e) => {
    e.preventDefault();
    const body = { fullname: editAdmin.fullname, email: editAdmin.email };
    if (editAdmin.password) body.password = editAdmin.password;
    setSaving(true);
    try {
      const { data } = await axios.put(`${API}/user/admin-account/${editAdmin._id}`, body, withCookie);
      toast.success(data.message);
      // keep the header and profile in step when the super admin edits their own account
      if (editAdmin.isSelf) {
        const stored = JSON.parse(localStorage.getItem("user") || "{}");
        localStorage.setItem("user", JSON.stringify({ ...stored, fullname: data.user.fullname, email: data.user.email }));
      }
      setEditAdmin(null);
      fetchData();
    } catch (error) {
      showError(error, "Could not update the account");
    } finally {
      setSaving(false);
    }
  };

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
      announceRequestsChanged();
    } catch (error) {
      showError(error, "Delete failed");
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  // Users tab: plain users only (doctors and admins have their own tabs)
  const plainUsers = users.filter((u) => u.role === "user");
  const admins = users
    .filter((u) => u.role === "admin")
    .sort((a, b) => (b.isSuperAdmin ? 1 : 0) - (a.isSuperAdmin ? 1 : 0));
  const shownUsers = plainUsers.filter((u) => matches(userQuery, u.fullname, u.email));
  const shownDoctors = doctors.filter((d) => matches(doctorQuery, d.name, d.department, doctorLogin(d._id)?.email));
  const shownAppts = appointments.filter((a) =>
    matches(apptQuery, a.user?.fullname, a.doctor?.name, a.doctor?.department, a.date, statusOf(a).label)
  );
  const shownReviews = reviews.filter((r) =>
    matches(reviewQuery, r.doctor?.name, r.doctor?.department, r.user?.fullname, r.user?.email, r.comment)
  );

  // ADMIN: delete a review (after confirming)
  const deleteReview = async () => {
    try {
      const { data } = await axios.delete(`${API}/reviews/${deletingReview._id}`, withCookie);
      toast.success(data.message);
      setDeletingReview(null);
      fetchData(); // refreshes doctors' ratings too
    } catch (error) {
      showError(error, "Couldn't delete the review");
    }
  };
  // profiles that have no login yet
  const freeProfiles = doctors.filter((d) => !doctorLogin(d._id));
  const pendingFor = (userId) => requests.pending.find((r) => r.user?._id === userId);
  const pendingCount = requests.pending.length;

  // doctor leave (the server sends each doctor's upcoming leave, oldest first)
  const today = todayLocal();
  const leaveOn = (doctor, date) =>
    (doctor?.leaves || []).find((l) => l.from <= date && date <= l.to) || null;
  const doctorById = (id) => doctors.find((d) => d._id === id);
  const onLeaveToday = doctors.filter((d) => leaveOn(d, today));

  const deleteLabel = { user: "user", doctor: "doctor profile", appointment: "appointment" }[deleteType] || deleteType;
  // the record the delete popup is about, to show its details
  const deleteTarget =
    { user: users, doctor: doctors, appointment: appointments }[deleteType]?.find((x) => x._id === selectedId) || null;

  // explanation shown in the role-change confirmation
  const roleChangeNote = () => {
    if (!roleChange) return null;
    const { user: u, role } = roleChange;
    const from = roleKey(u);
    if ((role === "admin" || role === "doctor-admin") && from !== "admin" && from !== "doctor-admin" && !isSuperAdmin) {
      return `This sends a request to the super admin. ${u.fullname} stays ${withArticle(from)} until it is approved.`;
    }
    if (role === "doctor-admin") {
      return from === "admin"
        ? `${u.fullname} keeps admin access and also gets My Schedule for the chosen doctor profile.`
        : `${u.fullname} gets full admin access and stays a doctor: patients can still book them and they keep My Schedule.`;
    }
    if (role === "admin") {
      return from === "doctor-admin"
        ? `${u.fullname} keeps admin access but loses My Schedule. The doctor profile stays and can still be booked.`
        : `${u.fullname} will get full admin access to this panel.`;
    }
    if (role === "doctor") {
      return from === "doctor-admin"
        ? `${u.fullname} loses admin access and stays a doctor.`
        : `${u.fullname} will see the chosen doctor profile's appointments in My Schedule.`;
    }
    if (from === "doctor-admin") return `${u.fullname} will lose both admin access and My Schedule.`;
    if (from === "admin") return `${u.fullname} will lose admin access.`;
    if (from === "doctor") return `${u.fullname} will no longer see My Schedule. The doctor profile stays and can still be booked.`;
    return null;
  };

  const approvalsTitle = (
    <span className="d-inline-flex align-items-center gap-2">
      Approvals
      {pendingCount > 0 && <Badge bg="danger" pill>{pendingCount}</Badge>}
    </span>
  );

  return (
    <>
      <PageHeader
        eyebrow={isSuperAdmin ? "Super admin" : "Admin"}
        title="Admin Panel"
        subtitle="Manage users, doctors, admins and appointments."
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
        {/* MAJOR NOTIFICATION for the super admin */}
        {isSuperAdmin && pendingCount > 0 && tab !== "approvals" && (
          <div className="approval-alert surface mb-4">
            <span className="icon-tile"><FaBell size={20} /></span>
            <div className="flex-grow-1">
              <strong>
                {pendingCount} admin request{pendingCount === 1 ? "" : "s"} waiting for your approval
              </strong>
              <div className="small text-muted">
                {requests.pending
                  .slice(0, 3)
                  .map((r) => `${r.requestedBy?.fullname || "An admin"} wants to make ${r.user?.fullname || "someone"} an admin`)
                  .join(" · ")}
              </div>
            </div>
            <Button variant="danger" onClick={() => setTab("approvals")}>
              Review now
            </Button>
          </div>
        )}

        <Row className="g-3 mb-4">
          <Col sm={6} lg={3}><StatCard icon={FaUsers} value={plainUsers.length} label="Users" /></Col>
          <Col sm={6} lg={3}><StatCard icon={FaUserDoctor} value={doctors.length} label="Doctors" /></Col>
          <Col sm={6} lg={3}><StatCard icon={FaUserShield} value={admins.length} label="Admins" /></Col>
          <Col sm={6} lg={3}><StatCard icon={FaRegCalendarCheck} value={appointments.length} label="Appointments" /></Col>
        </Row>

        <div className="surface">
          <Tabs activeKey={tab} onSelect={(k) => setTab(k)} className="px-3 pt-2">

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
                      const waiting = pendingFor(u._id);

                      return (
                        <tr key={u._id} className={active ? "" : "row-inactive"}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <Avatar name={u.fullname} photo={u.profilePhoto} size={36} />
                              <div className="min-w-0">
                                <button type="button" className="name-link" onClick={() => openProfile(u)} title="View profile">
                                  {u.fullname}
                                </button>
                                <div className="small text-muted">{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <RolePicker user={u} onPick={askRoleChange} />
                            {waiting && (
                              <div className="small text-warning-emphasis mt-1">
                                <FaRegClock className="me-1" /> Admin request pending
                              </div>
                            )}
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

              {onLeaveToday.length > 0 && (
                <div className="leave-today-banner" role="status">
                  <FaUmbrellaBeach />
                  <span>
                    <strong>On leave today:</strong>{" "}
                    {onLeaveToday.map((d) => `Dr. ${d.name}`).join(", ")}
                  </span>
                </div>
              )}

              {shownDoctors.length === 0 ? (
                <EmptyState icon={FaUserDoctor} title={doctorQuery ? "No doctors match your search" : "No doctors yet"} />
              ) : (
                <Table hover responsive className="table-modern">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Login</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Leave</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {shownDoctors.map((d) => {
                      const leaves = d.leaves || [];
                      const current = leaveOn(d, today);
                      const later = leaves.filter((l) => l !== current);
                      const login = doctorLogin(d._id);
                      const active = login?.status !== false;
                      const waiting = login && pendingFor(login._id);

                      return (
                        <tr key={d._id} className={login && !active ? "row-inactive" : ""}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <Avatar name={d.name} photo={d.photo} size={36} />
                              <div>
                                <button
                                  type="button"
                                  className="name-link"
                                  onClick={() => setViewing({ doctor: d, user: login || null })}
                                  title="View profile"
                                >
                                  Dr. {d.name}
                                </button>
                                <div className="small text-muted">{d.department}</div>
                                <RatingLine avg={d.ratingAvg} count={d.ratingCount} size={11} />
                              </div>
                            </div>
                          </td>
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
                              <>
                                <RolePicker
                                  user={login}
                                  onPick={askRoleChange}
                                  disabled={login.role === "admin" && !isSuperAdmin}
                                />
                                {waiting && (
                                  <div className="small text-warning-emphasis mt-1">
                                    <FaRegClock className="me-1" /> Admin request pending
                                  </div>
                                )}
                              </>
                            ) : (
                              <span className="small text-muted">—</span>
                            )}
                          </td>
                          <td>
                            {login ? (
                              <StatusSwitch user={login} onToggle={toggleStatus} />
                            ) : (
                              <span className="small text-muted">No login</span>
                            )}
                          </td>
                          <td className="leave-cell">
                            {leaves.length === 0 ? (
                              <span className="text-muted">—</span>
                            ) : (
                              <>
                                {current && (
                                  <div className="mb-1">
                                    <span className="pill pill-leave">
                                      <FaUmbrellaBeach /> On leave
                                      {current.to !== today ? ` until ${leaveRange({ from: current.to, to: current.to })}` : " today"}
                                    </span>
                                  </div>
                                )}
                                {later.slice(0, 2).map((l) => (
                                  <div key={l._id} className="text-nowrap">{leaveRange(l)}</div>
                                ))}
                                {later.length > 2 && <div className="more">+{later.length - 2} more</div>}
                              </>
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

            {/* ================= ADMINS ================= */}
            <Tab eventKey="admins" title={`Admins (${admins.length})`}>
              <div className="p-3">
                <small className="text-muted">
                  {isSuperAdmin
                    ? "As super admin you can change admins’ email and password, make them inactive, or remove their admin role."
                    : "Only the super admin can change admin accounts."}
                </small>
              </div>

              <Table hover responsive className="table-modern">
                <thead>
                  <tr>
                    <th>Admin</th>
                    <th>Role</th>
                    <th>Status</th>
                    {isSuperAdmin && <th className="text-end">Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {admins.map((a) => {
                    const isSelf = a._id === meId;
                    const active = a.status !== false;
                    return (
                      <tr key={a._id} className={active ? "" : "row-inactive"}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Avatar name={a.fullname} photo={a.profilePhoto} size={36} />
                            <div className="min-w-0">
                              <div className="fw-semibold d-flex align-items-center gap-2">
                                <button type="button" className="name-link" onClick={() => openProfile(a)} title="View profile">
                                  {a.fullname}
                                </button>
                                {isSelf && <span className="pill pill-muted">You</span>}
                              </div>
                              <div className="small text-muted">{a.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          {a.isSuperAdmin ? (
                            <span className="pill pill-gold"><FaCrown /> Super admin</span>
                          ) : isSuperAdmin && !isSelf ? (
                            // super admin: switch between Admin and Doctor · Admin (or remove)
                            <RolePicker user={a} onPick={askRoleChange} />
                          ) : roleKey(a) === "doctor-admin" ? (
                            <span className="pill" title="Admin who is also a doctor"><FaUserDoctor /> Doctor · Admin</span>
                          ) : (
                            <span className="pill"><FaUserShield /> Admin</span>
                          )}
                        </td>
                        <td>
                          <StatusSwitch
                            user={a}
                            disabled={!isSuperAdmin || a.isSuperAdmin || isSelf}
                            onToggle={toggleStatus}
                          />
                        </td>
                        {isSuperAdmin && (
                          <td className="text-end text-nowrap">
                            <Button
                              size="sm"
                              variant="outline-primary"
                              className="me-2"
                              onClick={() =>
                                setEditAdmin({ _id: a._id, fullname: a.fullname, email: a.email, password: "", isSelf })
                              }
                            >
                              <FaPen className="me-1" size={11} /> Edit
                            </Button>
                            {!a.isSuperAdmin && (
                              <Button
                                size="sm"
                                className="btn-soft-danger"
                                variant=""
                                onClick={() => askRoleChange(a, roleKey(a) === "doctor-admin" ? "doctor" : "user")}
                              >
                                Remove admin
                              </Button>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Tab>

            {/* ================= APPROVALS ================= */}
            <Tab eventKey="approvals" title={approvalsTitle}>
              <div className="p-3">
                <small className="text-muted">
                  {isSuperAdmin
                    ? "When another admin tries to make someone an admin, the request waits here for you."
                    : "Requests to make someone an admin wait here until the super admin approves them."}
                </small>
              </div>

              {pendingCount === 0 ? (
                <EmptyState icon={FaCheck} title="No requests waiting" text="You're all caught up." />
              ) : (
                <div className="px-3 pb-3 d-flex flex-column gap-2">
                  {requests.pending.map((r) => (
                    <div key={r._id} className="request-card">
                      <Avatar name={r.user?.fullname} size={40} />
                      <div className="flex-grow-1 min-w-0">
                        <div>
                          Make <strong>{r.user?.fullname || "Deleted user"}</strong>{" "}
                          <span className="text-muted">({r.user?.email})</span>{" "}
                          {r.keepDoctor ? <>a <strong>Doctor · Admin</strong> (keeps doctor access)</> : <>an <strong>Admin</strong></>}
                        </div>
                        <div className="small text-muted">
                          Currently {ROLE_LABEL[r.fromRole] || r.fromRole} · requested by{" "}
                          {r.requestedBy?.fullname || "an admin"} · {when(r.createdAt)}
                        </div>
                      </div>
                      {isSuperAdmin ? (
                        <div className="d-flex gap-2">
                          <Button size="sm" variant="primary" onClick={() => decide(r, "approve")}>
                            <FaCheck className="me-1" /> Approve
                          </Button>
                          <Button size="sm" variant="" className="btn-soft-danger" onClick={() => decide(r, "reject")}>
                            <FaXmark className="me-1" /> Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="pill pill-muted"><FaRegClock /> Waiting for super admin</span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {requests.recent.length > 0 && (
                <>
                  <h6 className="px-3 pt-3 text-muted">Recent decisions</h6>
                  <Table responsive className="table-modern">
                    <thead>
                      <tr>
                        <th>Person</th>
                        <th>Requested by</th>
                        <th>Decision</th>
                        <th>When</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.recent.map((r) => (
                        <tr key={r._id}>
                          <td>{r.user?.fullname || "Deleted user"}</td>
                          <td>{r.requestedBy?.fullname || "—"}</td>
                          <td>
                            {r.status === "approved" ? (
                              <span className="pill"><FaCheck /> Approved</span>
                            ) : (
                              <span className="pill pill-muted"><FaXmark /> Rejected</span>
                            )}
                          </td>
                          <td className="small text-muted">{when(r.decidedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </>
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
                      <th>Status</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {shownAppts.map((a) => (
                      <tr key={a._id}>
                        <td style={{ maxWidth: 260 }}>
                          <div className="fw-semibold">{a.user?.fullname || "N/A"}</div>
                          {a.notes && <div className="appt-notes" title={a.notes}>Notes: {a.notes}</div>}
                        </td>
                        <td>
                          <div>Dr. {a.doctor?.name || "N/A"}</div>
                          <div className="small text-muted">{a.doctor?.department || "N/A"}</div>
                        </td>
                        <td className="text-nowrap">
                          {a.date}
                          {/* booked before the doctor marked leave: may need moving */}
                          {(a.status || "booked") === "booked" && leaveOn(doctorById(a.doctor?._id), a.date) && (
                            <div>
                              <span className="pill pill-leave mt-1" title="The doctor is on leave this day. You may want to move this appointment.">
                                <FaUmbrellaBeach /> Doctor on leave
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="text-nowrap">
                          <span className="pill"><FaRegClock /> {a.slot}</span>
                        </td>
                        <td className="text-nowrap">
                          <span className={statusOf(a).className}>{statusOf(a).label}</span>
                          {a.status === "cancelled" && a.cancelledBy && (
                            <div className="small text-muted mt-1" title={a.cancelReason || ""}>
                              by {a.cancelledBy}
                            </div>
                          )}
                        </td>
                        <td className="text-end text-nowrap">
                          <Button
                            size="sm"
                            variant="outline-primary"
                            className="me-2"
                            disabled={(a.status || "booked") !== "booked"}
                            title={(a.status || "booked") !== "booked" ? "Only booked appointments can be moved" : "Change date or time"}
                            onClick={() =>
                              setEditing({
                                _id: a._id,
                                date: a.date,
                                slot: a.slot,
                                slots: a.doctor?.slots?.length ? a.doctor.slots : slots,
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

            {/* ================= REVIEWS ================= */}
            <Tab eventKey="reviews" title={`Reviews (${reviews.length})`}>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-3">
                <SearchBox value={reviewQuery} onChange={setReviewQuery} placeholder="Search doctor, user or comment" />
                <small className="text-muted">Users can rate a doctor once per completed visit.</small>
              </div>

              {shownReviews.length === 0 ? (
                <EmptyState icon={FaStar} title={reviewQuery ? "No reviews match your search" : "No reviews yet"} />
              ) : (
                <Table hover responsive className="table-modern">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>User</th>
                      <th>Rating</th>
                      <th>Comment</th>
                      <th>Date</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shownReviews.map((r) => (
                      <tr key={r._id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Avatar name={r.doctor?.name} photo={r.doctor?.photo} size={32} />
                            <div>
                              <div className="fw-semibold">Dr. {r.doctor?.name || "Deleted doctor"}</div>
                              <div className="small text-muted">{r.doctor?.department}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>{r.user?.fullname || "Deleted user"}</div>
                          <div className="small text-muted">{r.user?.email}</div>
                        </td>
                        <td className="text-nowrap"><Stars value={r.rating} /></td>
                        <td style={{ maxWidth: 320 }}>
                          {r.comment ? <div className="appt-notes" title={r.comment}>{r.comment}</div> : <span className="text-muted small">—</span>}
                        </td>
                        <td className="text-nowrap small">{new Date(r.createdAt).toLocaleDateString("en-IN")}</td>
                        <td className="text-end">
                          <Button size="sm" className="btn-soft-danger" variant="" onClick={() => setDeletingReview(r)}>
                            <FaTrashCan className="me-1" /> Delete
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

      {/* ================= CONFIRM ROLE CHANGE ================= */}
      <Modal show={!!roleChange} onHide={() => setRoleChange(null)} centered>
        {roleChange && (
          <Form onSubmit={confirmRoleChange}>
            <Modal.Header closeButton>
              <Modal.Title>
                {(roleChange.role === "admin" || roleChange.role === "doctor-admin") &&
                !isSuperAdmin &&
                roleChange.user.role !== "admin"
                  ? "Request admin access?"
                  : "Change role?"}
              </Modal.Title>
            </Modal.Header>

            <Modal.Body>
              <div className="role-change mb-3">
                <Avatar name={roleChange.user.fullname} photo={roleChange.user.profilePhoto} size={44} />
                <div>
                  <div className="fw-semibold">{roleChange.user.fullname}</div>
                  <div className="small text-muted">
                    {ROLE_LABEL[roleKey(roleChange.user)]} → <strong>{ROLE_LABEL[roleChange.role]}</strong>
                  </div>
                </div>
              </div>

              <p className="text-muted mb-3">{roleChangeNote()}</p>

              {/* a doctor made admin: keep them a doctor too? */}
              {roleChange.user.doctorProfile &&
                roleChange.user.role === "doctor" &&
                (roleChange.role === "admin" || roleChange.role === "doctor-admin") && (
                  <Form.Check
                    type="switch"
                    id="keep-doctor"
                    className="keep-doctor mb-2"
                    checked={roleChange.role === "doctor-admin"}
                    onChange={(e) =>
                      setRoleChange({ ...roleChange, role: e.target.checked ? "doctor-admin" : "admin" })
                    }
                    label={
                      <>
                        <strong>Keep as doctor too</strong>
                        <div className="small text-muted">
                          For a senior doctor with admin access: stays bookable and keeps My Schedule.
                        </div>
                      </>
                    }
                  />
                )}

              {roleChange.role === "doctor" && !roleChange.user.doctorProfile && (
                <Form.Group controlId="role-doctor-profile">
                  <Form.Label>Doctor profile</Form.Label>
                  <Form.Select
                    required
                    value={roleChange.doctorId}
                    onChange={(e) => setRoleChange({ ...roleChange, doctorId: e.target.value })}
                  >
                    <DoctorOptions doctors={freeProfiles} />
                  </Form.Select>
                  <Form.Text>
                    {freeProfiles.length === 0
                      ? "Every doctor profile already has a login. Use “Add Doctor” to create a new profile first."
                      : "Only profiles without a login are listed."}
                  </Form.Text>
                </Form.Group>
              )}
            </Modal.Body>

            <Modal.Footer>
              <Button variant="light" onClick={() => setRoleChange(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={
                  saving ||
                  (roleChange.role === "doctor" && !roleChange.user.doctorProfile && !roleChange.doctorId)
                }
              >
                {saving
                  ? "Saving…"
                  : (roleChange.role === "admin" || roleChange.role === "doctor-admin") &&
                      !isSuperAdmin &&
                      roleChange.user.role !== "admin"
                    ? "Send request"
                    : "Yes, change role"}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

      {/* ================= EDIT ADMIN (super admin) ================= */}
      <Modal show={!!editAdmin} onHide={() => setEditAdmin(null)} centered>
        {editAdmin && (
          <Form onSubmit={handleEditAdmin}>
            <Modal.Header closeButton>
              <Modal.Title>Edit admin account</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form.Group className="mb-3" controlId="edit-admin-name">
                <Form.Label>Full name</Form.Label>
                <Form.Control
                  required
                  minLength={2}
                  value={editAdmin.fullname}
                  onChange={(e) => setEditAdmin({ ...editAdmin, fullname: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="edit-admin-email">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  required
                  type="email"
                  value={editAdmin.email}
                  onChange={(e) => setEditAdmin({ ...editAdmin, email: e.target.value })}
                />
              </Form.Group>
              <Form.Group controlId="edit-admin-password">
                <Form.Label>New password</Form.Label>
                <Form.Control
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Leave blank to keep the current password"
                  value={editAdmin.password}
                  onChange={(e) => setEditAdmin({ ...editAdmin, password: e.target.value })}
                />
                <Form.Text>At least 6 characters.</Form.Text>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" onClick={() => setEditAdmin(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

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
              {newUser.role === "admin" && !isSuperAdmin && (
                <Form.Text className="text-warning-emphasis">
                  They’ll be added as a User first. The super admin must approve making them an admin.
                </Form.Text>
              )}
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
                  {[...new Set([...(editing.slots || slots), editing.slot])].map((s) => (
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

      {/* ================= PROFILE ================= */}
      <ProfileModal person={viewing} appointments={appointments} onHide={() => setViewing(null)} />

      {/* ================= CONFIRM DELETE REVIEW ================= */}
      <Modal show={!!deletingReview} onHide={() => setDeletingReview(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title as="h5">Delete this review?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {deletingReview && (
            <>
              <p className="mb-2">
                <strong>{deletingReview.user?.fullname || "A user"}</strong>'s review of{" "}
                <strong>Dr. {deletingReview.doctor?.name}</strong> will be permanently deleted and the
                doctor's rating recalculated.
              </p>
              <div className="appt-summary">
                <Stars value={deletingReview.rating} />
                {deletingReview.comment && <p className="mb-0 mt-2">“{deletingReview.comment}”</p>}
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={() => setDeletingReview(null)}>Cancel</Button>
          <Button variant="danger" onClick={deleteReview}>Yes, delete</Button>
        </Modal.Footer>
      </Modal>

      {/* ================= CONFIRM DELETE MODAL ================= */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete {deleteLabel}?</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {deleteType === "appointment" && deleteTarget ? (
            <>
              <p className="mb-3">
                The appointment of <strong>{deleteTarget.user?.fullname || "this user"}</strong> with{" "}
                <strong>Dr. {deleteTarget.doctor?.name}</strong> on{" "}
                <strong>{prettyDate(deleteTarget.date)}</strong> at <strong>{deleteTarget.slot}</strong> will be
                permanently deleted. This can't be undone.
              </p>
              <AppointmentSummary
                doctor={deleteTarget.doctor}
                date={deleteTarget.date}
                slot={deleteTarget.slot}
                notes={deleteTarget.notes}
                bookedBy={deleteTarget.user}
              />
            </>
          ) : deleteTarget ? (
            <>
              <p className="mb-3">This {deleteLabel} will be permanently deleted. This can't be undone.</p>
              <div className="appt-summary-doctor border-0 p-0 m-0">
                <Avatar
                  name={deleteTarget.fullname || deleteTarget.name}
                  photo={deleteTarget.profilePhoto || deleteTarget.photo}
                  size={44}
                />
                <div>
                  <div className="fw-semibold">
                    {deleteType === "doctor" ? `Dr. ${deleteTarget.name}` : deleteTarget.fullname}
                  </div>
                  <div className="small text-muted">
                    {deleteType === "doctor" ? deleteTarget.department : deleteTarget.email}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>This {deleteLabel} will be permanently deleted. This can't be undone.</>
          )}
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
