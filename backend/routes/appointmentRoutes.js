const express = require("express");

const router = express.Router();

const {
  addAppointment,
  getAllAppointments,
  getAppointmentsByUser,
  getAppointmentsByDoctor,
  getBookedSlots,
  deleteAppointment,
} = require("../controllers/appointmentController");

const {
  userAuthenticate,
} = require("../middlewares/auth");


// ✅ ADD APPOINTMENT
router.post("/", (req, res, next) => {
  console.log("COOKIE RECEIVED:", req.cookies);
  next();
}, userAuthenticate, addAppointment);

// ✅ GET ALL APPOINTMENTS
router.get(
  "/",
  userAuthenticate,
  getAllAppointments
);

// ✅ GET USER APPOINTMENTS
router.get(
  "/my",
  userAuthenticate,
  getAppointmentsByUser
);

// ✅ GET DOCTOR APPOINTMENTS
router.get(
  "/doctor/:doctorId", userAuthenticate,getAppointmentsByDoctor
);

router.get("/booked-slots", getBookedSlots);
router.delete("/:id", userAuthenticate, deleteAppointment);
module.exports = router;