import { Button, Col, Container, Form, Row } from "react-bootstrap";
import "./book.css";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useDispatch, useSelector } from "react-redux";
import { addAppointment } from "../Redux/doctorslice";
import instance from "../components/axious";

const Book = () => {

  const [validated, setValidated] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [bookedSlots, setBookedSlots] = useState([]);
  const user = useSelector((state) => state.user?.user);

  const { id } = useParams();

  const dispatch = useDispatch();

  // AVAILABLE SLOTS
  const slots = [
    "09:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "01:00 PM - 02:00 PM",
    "02:00 PM - 03:00 PM",
  ];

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
      .get("http://localhost:5000/api/doctors")
      .then((res) => setDoctors(res.data.doctors || []))
      .catch((err) => console.log(err));

  }, []);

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
        return;
      }

      try {

        const { data } = await instance.get(
          `/appointments/booked-slots?doctorId=${doctorId}&date=${selectedDate}`
        );

        setBookedSlots(data.bookedSlots || []);

      } catch (error) {

        console.log(error);

      }
    };

    fetchBookedSlots();

  }, [doctorId, selectedDate]);

  // SUBMIT
  const handleSubmit = async (e) => {

    e.preventDefault();

    const form = e.currentTarget;

    if (
      form.checkValidity() === false ||
      !doctorId ||
      !selectedSlot
    ) {

      e.stopPropagation();
      setValidated(true);
      return;
    }

    const appointment = {
      doctorId,
      date: selectedDate,
      slot: selectedSlot,
    };

    try {

      const { data } = await instance.post(
        "/appointments",
        appointment
      );

      // SAVE TO REDUX
      dispatch(addAppointment(appointment));

      // SUCCESS TOAST
      toast.success(data.message);

      // REFRESH BOOKED SLOTS
      const response = await instance.get(
        `/appointments/booked-slots?doctorId=${doctorId}&date=${selectedDate}`
      );

      setBookedSlots(response.data.bookedSlots);

      // RESET SLOT
      setSelectedSlot("");

    } catch (error) {

      toast.error(
        error?.response?.data?.message ||
        "Booking Failed"
      );

    }
  };

  return (
    <>
      <Container fluid className="mainblock">

        <Row className="justify-content-center mt-4">

          <Col md={11} lg={9} xl={8}>

            <div className="boxshadow">

              <h3 className="text-center mb-4">
                Book Appointment
              </h3>

              <Form
                noValidate
                validated={validated}
                onSubmit={handleSubmit}
              >

         {/* USER DISPLAY (NEW) */}
                <Form.Group className="mb-3">
                  

                  <div className="p-2 border rounded bg-light">
                    👤 Logged in as{" "}
                    <strong>{user?.fullname || "User"}</strong>
                  </div>

                  <small className="text-muted">
                    This appointment will be booked under your account and name
                  </small>
                </Form.Group>

                {/* DOCTOR */}
                <Form.Group className="mb-3">

                  <Form.Label>
                    Select Doctor
                  </Form.Label>

                  <Form.Select
                    required
                    value={doctorId}
                    onChange={(e) =>
                      setDoctorId(e.target.value)
                    }
                  >

                    <option value="">
                      Choose doctor...
                    </option>

                    {doctors.map((doc) => (

                      <option
                        key={doc._id}
                        value={doc._id}
                      >
                        {doc.name} ({doc.department})
                      </option>

                    ))}

                  </Form.Select>

                </Form.Group>

                {/* DATE */}
                <Form.Group className="mb-4">

                  <Form.Label>
                    Select Date
                  </Form.Label>

                  <Form.Control
                    required
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={selectedDate}
                    onChange={(e) =>
                      setSelectedDate(e.target.value)
                    }
                  />

                </Form.Group>

                {/* SLOTS */}
                <div className="mb-4">

                  <h5 className="mb-3">
                    Available Slots
                  </h5>

                  <Row className="g-3">

                    {slots.map((slot, i) => {

                      const isBooked =
                        bookedSlots.includes(slot);

                      const isPast =
                        isPastTimeSlot(slot);

                      return (

                        <Col
                          xs={12}
                          sm={6}
                          md={6}
                          key={i}
                        >

                          <Button
                            type="button"
                            disabled={isBooked || isPast}
                            onClick={() =>
                              setSelectedSlot(slot)
                            }
                            className={`slot-btn w-100 ${
                              isBooked || isPast
                                ? "booked"
                                : selectedSlot === slot
                                ? "selected"
                                : "available"
                            }`}
                          >

                            {isBooked
                              ? "Booked"
                              : slot}

                          </Button>

                        </Col>
                      );
                    })}

                  </Row>

                  {!selectedSlot && validated && (
                    <p className="text-danger mt-2">
                      Please select a time slot.
                    </p>
                  )}

                </div>

                {/* SELECTED SLOT */}
                {selectedSlot && (

                  <div className="selected-slot mb-4">

                    Selected Time:
                    <strong> {selectedSlot}</strong>

                  </div>
                )}

                {/* SUBMIT BUTTON */}
                <Button
                  type="submit"
                  className="w-100 book-btn"
                >
                  Book Appointment
                </Button>

              </Form>

            </div>

          </Col>

        </Row>

      </Container>

      <ToastContainer
        position="top-center"
        autoClose={3000}
        theme="colored"
      />
    </>
  );
};

export default Book;