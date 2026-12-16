import { Button, Col, Container, Form, Modal, Row } from "react-bootstrap";
import AppointmentSummary from "../components/AppointmentSummary";
import "./book.css";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

import { toast } from "react-toastify";

import { useDispatch, useSelector } from "react-redux";
import { addAppointment } from "../Redux/doctorslice";
import instance from "../components/axious";
import { DAY_SHORT, leaveRange } from "../constants/slots";
import "../components/doctorSchedule.css";
import { Avatar, PageHeader } from "../components/ui";
import { FaRegClock, FaCircleCheck, FaUserDoctor, FaRegCalendar, FaUmbrellaBeach, FaRegNoteSticky } from "react-icons/fa6";
import { API } from "../constants/api";

// "2026-12-14" -> "Mon, 14 Dec 2026"
const prettyDate = (value) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

const Book = () => {

  const [validated, setValidated] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [bookedSlots, setBookedSlots] = useState([]);
  // the chosen doctor's times for the chosen date, and whether they're on leave / off
  const [dayInfo, setDayInfo] = useState({ slots: [], available: true, message: null });
  const [submitting, setSubmitting] = useState(false);
  const [lastBooked, setLastBooked] = useState(null);
  const [notes, setNotes] = useState(""); // optional note for the doctor
  const [confirming, setConfirming] = useState(false); // "confirm booking" popup open
  const user = useSelector((state) => state.user?.user);

  const { id } = useParams();

  const dispatch = useDispatch();

  // AVAILABLE SLOTS: see constants/slots.js

  // CHECK PAST SLOT
  const isPastTimeSlot = (slotTime) => {

    if (!selectedDate) return false;

    const now = new Date();
    const selected = new Date(selectedDate);

    // ONLY CHECK TODAY
    if (selected.toDateString() !== now.toDateString()) {
      return false;
    }

    const startTime = slotTime.split(" - ")[0];

    const [time, modifier] = startTime.split(" ");

    let [hours, minutes] = time.split(":");

    hours = parseInt(hours);

    if (modifier === "PM" && hours !== 12) {
      hours += 12;
    }

    if (modifier === "AM" && hours === 12) {
      hours = 0;
    }

    const slotDate = new Date();

    slotDate.setHours(hours, parseInt(minutes), 0);

    return slotDate < now;
  };

  // FETCH DOCTORS
  useEffect(() => {
    axios
      .get(`${API}/doctors`)
      // a doctor can't book with themselves, so leave their own profile out
      .then((res) =>
        setDoctors(
          (res.data.doctors || []).filter(
            (d) => !(user?.doctorProfile && user.doctorProfile === d._id)
          )
        )
      )
      .catch((err) => console.log(err));
  }, [user?.doctorProfile]);

  // AUTO SELECT DOCTOR
  useEffect(() => {
    if (id) {
      setDoctorId(id);
    }
  }, [id]);

  // FETCH BOOKED SLOTS
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (!doctorId || !selectedDate) {
        setBookedSlots([]);
        setDayInfo({ slots: [], available: true, message: null });
        return;
      }

      try {
        const { data } = await instance.get(
          `/appointments/booked-slots?doctorId=${doctorId}&date=${selectedDate}`
        );
        setBookedSlots(data.bookedSlots || []);
        setDayInfo({
          slots: data.slots || [],
          available: data.available !== false,
          message: data.message,
          reason: data.unavailableReason,
        });
      } catch (error) {
        console.log(error);
      }
    };

    fetchBookedSlots();
  }, [doctorId, selectedDate]);

  // a slot picked for one doctor/date may not be free for another
  useEffect(() => {
    setSelectedSlot("");
  }, [doctorId, selectedDate]);

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;

    if (form.checkValidity() === false || !doctorId || !selectedSlot) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    // everything is filled in: ask "Book with Dr. X on <date> at <time>?" first
    setConfirming(true);
  };

  // BOOK (after the person confirms in the popup)
  const bookNow = async () => {
    const appointment = {
      doctorId,
      date: selectedDate,
      slot: selectedSlot,
      notes: notes.trim(),
    };

    setSubmitting(true);
    try {
      const { data } = await instance.post("/appointments", appointment);

      // SAVE TO REDUX
      dispatch(addAppointment(appointment));

      toast.success(data.message);
      setLastBooked({ ...appointment, doctor: selectedDoctor });

      // REFRESH BOOKED SLOTS
      const response = await instance.get(
        `/appointments/booked-slots?doctorId=${doctorId}&date=${selectedDate}`
      );
      setBookedSlots(response.data.bookedSlots);

      // RESET SLOT AND NOTES
      setSelectedSlot("");
      setNotes("");
      setValidated(false);
    } catch (error) {
      const data = error?.response?.data;
      toast.error(data?.message || "Booking Failed");
      // the doctor marked leave after this page loaded: show it on the page too
      if (data?.code === "DOCTOR_ON_LEAVE" || data?.code === "DOCTOR_DAY_OFF") {
        setDayInfo((d) => ({ ...d, available: false, message: data.message }));
        setSelectedSlot("");
      } else {
        // someone may have just taken this time: show the latest free slots
        try {
          const response = await instance.get(
            `/appointments/booked-slots?doctorId=${doctorId}&date=${selectedDate}`
          );
          setBookedSlots(response.data.bookedSlots || []);
          if (response.data.bookedSlots?.includes(selectedSlot)) setSelectedSlot("");
        } catch {
          // keep the page as it is
        }
      }
    } finally {
      setSubmitting(false);
      setConfirming(false);
    }
  };

  const selectedDoctor = doctors.find((d) => d._id === doctorId);

  return (
    <>
      <PageHeader
        eyebrow="Book appointment"
        title="Book a visit"
        subtitle={`Booking as ${user?.fullname || "User"}. The appointment will be under your account.`}
      />

      <Container className="pb-5">
        {lastBooked && (
          <div className="booked-banner surface mb-4">
            <FaCircleCheck size={22} />
            <div className="flex-grow-1">
              <strong>You're booked!</strong>{" "}
              Dr. {lastBooked.doctor?.name} · {prettyDate(lastBooked.date)} · {lastBooked.slot}
            </div>
            <Button as={Link} to="/appointments" size="sm" variant="outline-primary">
              View my appointments
            </Button>
          </div>
        )}

        <Form noValidate validated={validated} onSubmit={handleSubmit}>
          <Row className="g-4">
            {/* LEFT: steps */}
            <Col lg={8}>
              <div className="surface p-4 p-md-4">

                {/* STEP 1: DOCTOR */}
                <div className="book-step">
                  <div className="step-head">
                    <span className="step-dot">1</span>
                    <h5 className="mb-0">Choose a doctor</h5>
                  </div>
                  <Form.Select
                    required
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    aria-label="Doctor"
                  >
                    <option value="">Choose doctor…</option>
                    {doctors.map((doc) => (
                      <option key={doc._id} value={doc._id}>
                        Dr. {doc.name} ({doc.department})
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    Please choose a doctor.
                  </Form.Control.Feedback>
                </div>

                {/* STEP 2: DATE */}
                <div className="book-step">
                  <div className="step-head">
                    <span className="step-dot">2</span>
                    <h5 className="mb-0">Pick a date</h5>
                  </div>
                  <Form.Control
                    required
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    aria-label="Date"
                    style={{ maxWidth: 260 }}
                  />
                  <Form.Control.Feedback type="invalid">
                    Please pick a date.
                  </Form.Control.Feedback>

                  {/* the doctor's working days and upcoming leave, to help pick a date */}
                  {selectedDoctor && (
                    <div className="mt-2 small">
                      {selectedDoctor.workingDays?.length > 0 && selectedDoctor.workingDays.length < 7 && (
                        <div className="text-muted">
                          Works on {selectedDoctor.workingDays.map((d) => DAY_SHORT[d]).join(", ")}
                        </div>
                      )}
                      {selectedDoctor.leaves?.length > 0 && (
                        <div className="leave-note">
                          <FaUmbrellaBeach className="me-1" />
                          On leave: {selectedDoctor.leaves.map(leaveRange).join("; ")}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* STEP 3: SLOT */}
                <div className="book-step">
                  <div className="step-head">
                    <span className="step-dot">3</span>
                    <h5 className="mb-0">Select a time</h5>
                  </div>

                  {!doctorId || !selectedDate ? (
                    <p className="text-muted mb-0">
                      Choose a doctor and a date to see open time slots.
                    </p>
                  ) : !dayInfo.available ? (
                    <div className="leave-alert" role="alert">
                      <FaUmbrellaBeach size={20} />
                      <div>
                        <strong>
                          {dayInfo.reason === "leave" ? "Doctor on leave" : "Not a working day"}
                        </strong>
                        <div>{dayInfo.message}</div>
                      </div>
                    </div>
                  ) : (
                    <Row className="g-2">
                      {dayInfo.slots.map((slot) => {
                        const isBooked = bookedSlots.includes(slot);
                        const isPast = isPastTimeSlot(slot);
                        const unavailable = isBooked || isPast;

                        return (
                          <Col xs={12} sm={6} key={slot}>
                            <button
                              type="button"
                              disabled={unavailable}
                              onClick={() => setSelectedSlot(slot)}
                              aria-pressed={selectedSlot === slot}
                              className={`slot-btn ${
                                unavailable ? "booked" : selectedSlot === slot ? "selected" : "available"
                              }`}
                            >
                              <FaRegClock />
                              <span>{slot}</span>
                              {isBooked && <span className="slot-tag">Booked</span>}
                              {!isBooked && isPast && <span className="slot-tag">Passed</span>}
                              {selectedSlot === slot && <FaCircleCheck className="ms-auto" />}
                            </button>
                          </Col>
                        );
                      })}
                    </Row>
                  )}

                  {!selectedSlot && validated && (
                    <p className="text-danger small mt-2 mb-0">
                      Please select a time slot.
                    </p>
                  )}
                </div>

                {/* STEP 4: NOTES (optional) */}
                <div className="book-step mb-0">
                  <div className="step-head">
                    <span className="step-dot">4</span>
                    <h5 className="mb-0">
                      Notes for the doctor <span className="small text-muted fw-normal">(optional)</span>
                    </h5>
                  </div>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Reason for the visit, symptoms, or anything the doctor should know"
                    aria-label="Notes for the doctor"
                  />
                  <div className="small text-muted text-end mt-1">{notes.length}/500</div>
                </div>
              </div>
            </Col>

            {/* RIGHT: summary */}
            <Col lg={4}>
              <div className="surface p-4 booking-summary">
                <h5 className="mb-3">Your appointment</h5>

                <div className="summary-row">
                  {selectedDoctor ? (
                    <Avatar name={selectedDoctor.name} photo={selectedDoctor.photo} size={44} />
                  ) : (
                    <span className="icon-tile" style={{ width: 44, height: 44 }}><FaUserDoctor /></span>
                  )}
                  <div>
                    <div className="small text-muted">Doctor</div>
                    <div className="fw-semibold">
                      {selectedDoctor ? `Dr. ${selectedDoctor.name}` : "Not chosen"}
                    </div>
                    {selectedDoctor && <div className="small text-muted">{selectedDoctor.department}</div>}
                  </div>
                </div>

                <div className="summary-row">
                  <span className="icon-tile" style={{ width: 44, height: 44 }}><FaRegCalendar /></span>
                  <div>
                    <div className="small text-muted">Date</div>
                    <div className="fw-semibold">{prettyDate(selectedDate) || "Not chosen"}</div>
                  </div>
                </div>

                <div className="summary-row">
                  <span className="icon-tile" style={{ width: 44, height: 44 }}><FaRegClock /></span>
                  <div>
                    <div className="small text-muted">Time</div>
                    <div className="fw-semibold">{selectedSlot || "Not chosen"}</div>
                  </div>
                </div>

                {notes.trim() && (
                  <div className="summary-row">
                    <span className="icon-tile" style={{ width: 44, height: 44 }}><FaRegNoteSticky /></span>
                    <div className="min-w-0">
                      <div className="small text-muted">Notes</div>
                      <div className="appt-notes">{notes.trim()}</div>
                    </div>
                  </div>
                )}

                {selectedDoctor?.fees && (
                  <div className="d-flex justify-content-between border-top pt-3 mb-3">
                    <span className="text-muted">Consultation fee</span>
                    <strong>₹{selectedDoctor.fees}</strong>
                  </div>
                )}

                <Button type="submit" size="lg" className="w-100" disabled={submitting}>
                  {submitting ? "Booking…" : "Book appointment"}
                </Button>
              </div>
            </Col>
          </Row>
        </Form>
      </Container>

      {/* CONFIRM BOOKING POPUP */}
      <Modal show={confirming} onHide={() => !submitting && setConfirming(false)} centered>
        <Modal.Header closeButton={!submitting}>
          <Modal.Title as="h5">Confirm your booking</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-3">
            Book an appointment with <strong>Dr. {selectedDoctor?.name}</strong> on{" "}
            <strong>{prettyDate(selectedDate)}</strong> at <strong>{selectedSlot}</strong>?
          </p>
          <AppointmentSummary
            doctor={selectedDoctor}
            date={selectedDate}
            slot={selectedSlot}
            notes={notes.trim()}
          />
          {selectedDoctor?.fees && (
            <div className="d-flex justify-content-between mt-3 small">
              <span className="text-muted">Consultation fee</span>
              <strong>₹{selectedDoctor.fees}</strong>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={() => setConfirming(false)} disabled={submitting}>
            Go back
          </Button>
          <Button onClick={bookNow} disabled={submitting}>
            {submitting ? "Booking…" : "Yes, book it"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Book;
