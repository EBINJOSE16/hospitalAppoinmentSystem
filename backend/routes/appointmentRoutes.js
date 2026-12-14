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
  rescheduleAppointment,
  updateStatus,
  saveConsultation,
} = require("../controllers/appointmentController");

const { userAuthenticate, adminAccess } = require("../middlewares/auth");

// BOOK (any logged-in account)
router.post("/", userAuthenticate, addAppointment);

// ALL APPOINTMENTS (ADMIN ONLY)
router.get("/", userAuthenticate, adminAccess("admin"), getAllAppointments);

// LOGGED-IN DOCTOR'S APPOINTMENTS (must stay above /doctor/:doctorId)
router.get("/doctor/me", userAuthenticate, adminAccess("doctor"), getMyDoctorAppointments);

// MY APPOINTMENTS
router.get("/my", userAuthenticate, getAppointmentsByUser);

// ONE DOCTOR'S APPOINTMENTS (ADMIN)
router.get("/doctor/:doctorId", userAuthenticate, adminAccess("admin"), getAppointmentsByDoctor);

// TAKEN SLOTS FOR A DOCTOR AND DATE (public, used by the booking page)
router.get("/booked-slots", getBookedSlots);

// USER: move my own upcoming appointment
router.patch("/:id/reschedule", userAuthenticate, rescheduleAppointment);

// cancel (user / doctor / admin), completed or no-show (doctor / admin)
router.patch("/:id/status", userAuthenticate, updateStatus);

// DOCTOR: consultation notes and prescription
router.put("/:id/consultation", userAuthenticate, adminAccess("doctor"), saveConsultation);

// ADMIN: change date / slot
router.put("/:id", userAuthenticate, adminAccess("admin"), updateAppointment);

router.delete("/:id", userAuthenticate, deleteAppointment);

module.exports = router;
