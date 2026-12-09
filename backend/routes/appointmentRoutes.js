const express = require("express");

const router = express.Router();

const {
  addAppointment,
  getAllAppointments,
  getAppointmentsByUser,
  getAppointmentsByDoctor,
  getMyDoctorAppointments,
  getBookedSlots,
  deleteAppointment,
  updateAppointment,
} = require("../controllers/appointmentController");

const {
  userAuthenticate,
  adminAccess,
} = require("../middlewares/auth");


// ✅ ADD APPOINTMENT
router.post("/", userAuthenticate, addAppointment);

// ✅ GET ALL APPOINTMENTS (ADMIN ONLY)
router.get(
  "/",
  userAuthenticate,
  adminAccess("admin"),
  getAllAppointments
);

// ✅ GET LOGGED-IN DOCTOR'S APPOINTMENTS (must stay above /doctor/:doctorId)
router.get(
  "/doctor/me",
  userAuthenticate,
  adminAccess("doctor"),
  getMyDoctorAppointments
);

// ✅ GET USER APPOINTMENTS
router.get(
  "/my",
  userAuthenticate,
  getAppointmentsByUser
);

// ✅ GET DOCTOR APPOINTMENTS
router.get(
  "/doctor/:doctorId", userAuthenticate, adminAccess("admin"), getAppointmentsByDoctor
);

router.get("/booked-slots", getBookedSlots);
router.put("/:id", userAuthenticate, adminAccess("admin"), updateAppointment);
router.delete("/:id", userAuthenticate, deleteAppointment);
module.exports = router;