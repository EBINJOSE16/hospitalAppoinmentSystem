import { useEffect, useState } from "react";
import { Button, Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { FaRegClock, FaUmbrellaBeach, FaTrashCan, FaPlus, FaCircleCheck } from "react-icons/fa6";
import instance from "./axious";
import { DAY_SHORT, leaveRange, todayLocal } from "../constants/slots";
import "./doctorSchedule.css";

// Doctor's own appointment times, working days and leave.
// Shown on the doctor's "My Schedule" page.
const DoctorSchedule = () => {
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // editable copy of times and days
  const [slots, setSlots] = useState([]);
  const [days, setDays] = useState([]);
  const [saving, setSaving] = useState(false);

  // new leave
  const [leave, setLeave] = useState({ from: "", to: "", reason: "" });
  const [addingLeave, setAddingLeave] = useState(false);
  const [removing, setRemoving] = useState(null); // leave waiting for confirmation

  const apply = (s) => {
    setSchedule(s);
    setSlots(s.slots);
    setDays(s.workingDays);
  };

  useEffect(() => {
    instance
      .get("/doctors/me/schedule")
      .then(({ data }) => apply(data.schedule))
      .catch((err) => setError(err?.response?.data?.message || "Couldn't load your schedule"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="surface p-4 mb-4 text-center">
        <Spinner animation="border" size="sm" className="me-2" /> Loading your schedule…
      </div>
    );
  }

  if (!schedule) {
    return <div className="surface p-4 mb-4 text-danger">{error}</div>;
  }

  const toggle = (_list, setList, value) =>
    setList((list) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]));

  const changed =
    [...slots].sort().join() !== [...schedule.slots].sort().join() ||
    [...days].sort().join() !== [...schedule.workingDays].sort().join();

  const saveHours = async () => {
    setSaving(true);
    try {
      const { data } = await instance.put("/doctors/me/schedule", { slots, workingDays: days });
      apply(data.schedule);
      toast.success(data.message);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Couldn't save");
    } finally {
      setSaving(false);
    }
  };

  const addLeave = async (e) => {
    e.preventDefault();
    if (!leave.from) {
      toast.error("Pick the first day of your leave");
      return;
    }
    setAddingLeave(true);
    try {
      const { data } = await instance.post("/doctors/me/leaves", {
        from: leave.from,
        to: leave.to || leave.from,
        reason: leave.reason,
      });
      apply(data.schedule);
      setLeave({ from: "", to: "", reason: "" });
      (data.clashes > 0 ? toast.warning : toast.success)(data.message);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Couldn't mark leave");
    } finally {
      setAddingLeave(false);
    }
  };

  const removeLeave = async () => {
    try {
      const { data } = await instance.delete(`/doctors/me/leaves/${removing._id}`);
      apply(data.schedule);
      toast.success(data.message);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Couldn't remove leave");
    } finally {
      setRemoving(null);
    }
  };

  const today = todayLocal();
  const upcomingLeaves = schedule.leaves.filter((l) => l.to >= today);
  const onLeaveToday = upcomingLeaves.find((l) => l.from <= today && today <= l.to);

  return (
    <div id="availability" className="mb-4">
      <Row className="g-4">
        {/* APPOINTMENT TIMES */}
        <Col lg={7}>
          <div className="surface p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-1">
              <FaRegClock className="text-primary" />
              <h5 className="mb-0">My appointment times</h5>
            </div>
            <p className="text-muted small mb-3">
              Choose the days and hours people can book you. Changes apply to new bookings only.
            </p>

            <div className="fw-semibold small mb-2">Working days</div>
            <div className="d-flex flex-wrap gap-2 mb-4">
              {DAY_SHORT.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  className={`chip ${days.includes(i) ? "on" : ""}`}
                  aria-pressed={days.includes(i)}
                  onClick={() => toggle(days, setDays, i)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-semibold small">Time slots (1 hour each)</span>
              <span className="small text-muted">{slots.length} selected</span>
            </div>
            <div className="slot-grid mb-4">
              {schedule.allSlots.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`chip chip-slot ${slots.includes(s) ? "on" : ""}`}
                  aria-pressed={slots.includes(s)}
                  onClick={() => toggle(slots, setSlots, s)}
                >
                  {slots.includes(s) && <FaCircleCheck className="me-1" size={12} />}
                  {s}
                </button>
              ))}
            </div>

            <div className="d-flex align-items-center gap-3">
              <Button onClick={saveHours} disabled={!changed || saving || !slots.length || !days.length}>
                {saving ? "Saving…" : "Save times"}
              </Button>
              {changed && (
                <Button variant="link" className="p-0" onClick={() => apply(schedule)}>
                  Undo changes
                </Button>
              )}
              {(!slots.length || !days.length) && (
                <span className="small text-danger">Pick at least one day and one time.</span>
              )}
            </div>
          </div>
        </Col>

        {/* LEAVE */}
        <Col lg={5}>
          <div className="surface p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-1">
              <FaUmbrellaBeach className="text-primary" />
              <h5 className="mb-0">Leave</h5>
            </div>
            <p className="text-muted small mb-3">
              No one can book you on your leave days. People who try will be asked to pick another date.
            </p>

            {onLeaveToday && (
              <div className="leave-today mb-3">You're on leave today.</div>
            )}

            <Form onSubmit={addLeave} className="mb-4">
              <Row className="g-2">
                <Col sm={6}>
                  <Form.Label className="small mb-1" htmlFor="leave-from">From</Form.Label>
                  <Form.Control
                    id="leave-from"
                    type="date"
                    min={today}
                    value={leave.from}
                    onChange={(e) =>
                      setLeave({
                        ...leave,
                        from: e.target.value,
                        to: leave.to && leave.to < e.target.value ? e.target.value : leave.to,
                      })
                    }
                  />
                </Col>
                <Col sm={6}>
                  <Form.Label className="small mb-1" htmlFor="leave-to">
                    To <span className="text-muted">(optional)</span>
                  </Form.Label>
                  <Form.Control
                    id="leave-to"
                    type="date"
                    min={leave.from || today}
                    value={leave.to}
                    onChange={(e) => setLeave({ ...leave, to: e.target.value })}
                  />
                </Col>
                <Col xs={12}>
                  <Form.Control
                    placeholder="Reason (only you can see this)"
                    maxLength={200}
                    value={leave.reason}
                    onChange={(e) => setLeave({ ...leave, reason: e.target.value })}
                    aria-label="Reason"
                  />
                </Col>
                <Col xs={12}>
                  <Button type="submit" variant="outline-primary" className="w-100" disabled={addingLeave}>
                    <FaPlus className="me-2" size={12} />
                    {addingLeave ? "Marking…" : "Mark leave"}
                  </Button>
                </Col>
              </Row>
            </Form>

            <div className="fw-semibold small mb-2">Upcoming leave</div>
            {upcomingLeaves.length === 0 ? (
              <p className="text-muted small mb-0">No leave marked.</p>
            ) : (
              <ul className="leave-list">
                {upcomingLeaves.map((l) => (
                  <li key={l._id}>
                    <div>
                      <div className="fw-semibold">{leaveRange(l)}</div>
                      {l.reason && <div className="small text-muted">{l.reason}</div>}
                    </div>
                    <Button
                      size="sm"
                      variant="link"
                      className="text-danger"
                      title="Remove this leave"
                      aria-label={`Remove leave ${leaveRange(l)}`}
                      onClick={() => setRemoving(l)}
                    >
                      <FaTrashCan />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Col>
      </Row>

      <Modal show={!!removing} onHide={() => setRemoving(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title as="h5">Remove this leave?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {removing && (
            <>
              <strong>{leaveRange(removing)}</strong>
              <p className="text-muted mb-0 mt-2">People will be able to book you on these days again.</p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={() => setRemoving(null)}>Keep it</Button>
          <Button variant="danger" onClick={removeLeave}>Remove leave</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default DoctorSchedule;
