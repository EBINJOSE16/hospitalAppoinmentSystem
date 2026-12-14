import { Button, Col, Modal, Row } from "react-bootstrap";
import { FaCrown, FaEnvelope, FaRegCalendarCheck, FaUserDoctor, FaUserShield, FaUser } from "react-icons/fa6";
import { Avatar } from "../components/ui";
import { RatingLine } from "../components/Stars";
import { ROLE_LABEL, roleKey } from "../constants/roles";
import { DAY_SHORT, leaveRange, prettyDate, statusOf, todayLocal } from "../constants/slots";

const Fact = ({ label, children }) => (
  <Col sm={6}>
    <div className="small text-muted">{label}</div>
    <div className="fw-semibold">{children || "—"}</div>
  </Col>
);

const joined = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null;

const RoleBadge = ({ user }) => {
  if (!user) return <span className="pill pill-muted">No login yet</span>;
  if (user.isSuperAdmin) return <span className="pill pill-gold"><FaCrown /> Super Admin</span>;
  const key = roleKey(user);
  const Icon = { admin: FaUserShield, doctor: FaUserDoctor, "doctor-admin": FaUserDoctor }[key] || FaUser;
  return <span className="pill"><Icon /> {ROLE_LABEL[key]}</span>;
};

// a few recent appointments
const ApptList = ({ items, who }) =>
  items.length === 0 ? (
    <p className="text-muted small mb-0">None yet.</p>
  ) : (
    <ul className="list-unstyled mb-0 small">
      {items.slice(0, 5).map((a) => (
        <li key={a._id} className="d-flex justify-content-between gap-2 py-1 border-bottom">
          <span>
            {prettyDate(a.date)} · {a.slot} · {who(a)}
          </span>
          <span className={statusOf(a).className}>{statusOf(a).label}</span>
        </li>
      ))}
      {items.length > 5 && <li className="text-muted pt-1">and {items.length - 5} more</li>}
    </ul>
  );

// Admin panel: everything we know about one person, a user login and/or a doctor profile.
// person = { user, doctor }  (either may be missing)
const ProfileModal = ({ person, appointments, onHide }) => {
  const user = person?.user || null;
  const doctor = person?.doctor || null;
  const byTime = (a, b) => `${b.date}${b.slot}`.localeCompare(`${a.date}${a.slot}`);
  const asPatient = user ? appointments.filter((a) => a.user?._id === user._id).sort(byTime) : [];
  const asDoctor = doctor ? appointments.filter((a) => a.doctor?._id === doctor._id).sort(byTime) : [];
  const upcomingLeave = (doctor?.leaves || []).filter((l) => l.to >= todayLocal());

  return (
    <Modal show={!!person} onHide={onHide} centered size="lg">
      {person && (
        <>
          <Modal.Header closeButton>
            <Modal.Title as="h5">Profile</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="d-flex align-items-center gap-3 mb-4">
              <Avatar
                name={doctor?.name || user?.fullname}
                photo={doctor?.photo || user?.profilePhoto}
                size={64}
              />
              <div className="min-w-0">
                <h5 className="mb-1">{doctor ? `Dr. ${doctor.name}` : user?.fullname}</h5>
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <RoleBadge user={user} />
                  {user && (
                    <span className={user.status === false ? "pill pill-danger" : "pill pill-success"}>
                      {user.status === false ? "Inactive" : "Active"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <h6 className="text-muted text-uppercase small mb-2">Account</h6>
            {user ? (
              <Row className="g-3 mb-4">
                <Fact label="Name">{user.fullname}</Fact>
                <Fact label="Email">
                  <a href={`mailto:${user.email}`} className="text-decoration-none">
                    <FaEnvelope className="me-1" size={12} />
                    {user.email}
                  </a>
                </Fact>
                <Fact label="Joined">{joined(user.createdAt)}</Fact>
                <Fact label="Appointments booked">{asPatient.length}</Fact>
              </Row>
            ) : (
              <p className="text-muted small mb-4">This doctor has no login yet.</p>
            )}

            {doctor && (
              <>
                <h6 className="text-muted text-uppercase small mb-2">Doctor profile</h6>
                <Row className="g-3 mb-3">
                  <Fact label="Department">{doctor.department}</Fact>
                  <Fact label="Qualification">{doctor.qualification}</Fact>
                  <Fact label="Experience">{doctor.experience ? `${doctor.experience} years` : null}</Fact>
                  <Fact label="Consultation fee">{doctor.fees ? `₹${doctor.fees}` : null}</Fact>
                  <Fact label="Working days">
                    {(doctor.workingDays || []).map((d) => DAY_SHORT[d]).join(", ")}
                  </Fact>
                  <Fact label="Rating">
                    {doctor.ratingCount ? <RatingLine avg={doctor.ratingAvg} count={doctor.ratingCount} /> : null}
                  </Fact>
                  <Col xs={12}>
                    <div className="small text-muted">Appointment times</div>
                    <div className="d-flex flex-wrap gap-1 mt-1">
                      {(doctor.slots || []).map((s) => (
                        <span key={s} className="pill pill-muted">{s}</span>
                      ))}
                    </div>
                  </Col>
                  {upcomingLeave.length > 0 && (
                    <Col xs={12}>
                      <div className="small text-muted">Upcoming leave</div>
                      <div className="d-flex flex-wrap gap-1 mt-1">
                        {upcomingLeave.map((l) => (
                          <span key={l._id || l.from} className="pill pill-leave">{leaveRange(l)}</span>
                        ))}
                      </div>
                    </Col>
                  )}
                </Row>

                <h6 className="text-muted text-uppercase small mb-2 mt-4">
                  <FaRegCalendarCheck className="me-1" /> Patients' appointments ({asDoctor.length})
                </h6>
                <ApptList items={asDoctor} who={(a) => a.user?.fullname || "User"} />
              </>
            )}

            {user && (
              <>
                <h6 className="text-muted text-uppercase small mb-2 mt-4">
                  <FaRegCalendarCheck className="me-1" /> Own bookings ({asPatient.length})
                </h6>
                <ApptList items={asPatient} who={(a) => `Dr. ${a.doctor?.name || "?"}`} />
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button onClick={onHide}>Close</Button>
          </Modal.Footer>
        </>
      )}
    </Modal>
  );
};

export default ProfileModal;
