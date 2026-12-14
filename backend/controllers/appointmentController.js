const Appointment = require("../models/Appointment");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Review = require("../models/Review");
const { isDate, slotsOf, dayStatus, todayLocal, slotStarted } = require("../utils/availability");

// ---------- helpers ----------

const fail = (res, status, message, extra = {}) =>
  res.status(status).json({ success: false, message, ...extra });

// "taken" = any appointment that still holds its slot
const LIVE = { $ne: "cancelled" };

// the doctor profile linked to a logged-in doctor account (or null)
const doctorProfileOf = async (userId) => {
  const me = await User.findById(userId).select("doctorProfile");
  return me?.doctorProfile ? me.doctorProfile.toString() : null;
};

// Can `doctor` be booked on `date` at `slot`? Returns an error message, or null if fine.
// `ignoreId` skips one appointment (the one being moved).
const slotProblem = async (doctor, date, slot, ignoreId = null) => {
  if (!isDate(date) || !slot) return "Please choose a date and a time";
  if (date < todayLocal()) return "Please pick a date from today onwards";
  if (slotStarted(date, slot)) return "This time has already passed today. Please pick a later time.";

  const day = dayStatus(doctor, date);
  if (!day.ok) return day.message;

  if (!slotsOf(doctor).includes(slot)) {
    return `Dr. ${doctor.name} doesn't see patients at ${slot}. Please pick another time.`;
  }

  const clash = await Appointment.findOne({
    doctor: doctor._id,
    date,
    slot,
    status: LIVE,
    ...(ignoreId ? { _id: { $ne: ignoreId } } : {}),
  });
  if (clash) return "This slot is already booked. Please pick another time.";

  return null;
};

// the database refused a second appointment in the same slot (two people at once)
const isSlotTaken = (error) => error?.code === 11000;
const SLOT_TAKEN = "Sorry, someone just booked this slot. Please pick another time.";

// what each side may see
const forAdmin = (query) =>
  query
    .select("-consultation") // medical notes stay between the user and the doctor
    .populate("user", "fullname email")
    .populate("doctor", "name department slots photo");

const withPeople = (query) =>
  query.populate("user", "fullname email").populate("doctor", "name department photo slots");

// ---------- booking ----------

// ADD APPOINTMENT (any logged-in account)
exports.addAppointment = async (req, res) => {
  try {
    const { doctorId, date, slot } = req.body;
    const notes = String(req.body.notes || "").trim().slice(0, 500);

    const doctor = await Doctor.findById(doctorId).catch(() => null);
    if (!doctor) return fail(res, 404, "Doctor not found");

    // a doctor can't book an appointment with themselves
    if (req.userRoles.includes("doctor") && (await doctorProfileOf(req.userId)) === String(doctorId)) {
      return fail(res, 400, "You can't book an appointment with yourself");
    }

    const problem = await slotProblem(doctor, date, slot);
    if (problem) {
      const day = isDate(date) ? dayStatus(doctor, date) : { ok: true };
      const code = day.ok ? undefined : day.reason === "leave" ? "DOCTOR_ON_LEAVE" : "DOCTOR_DAY_OFF";
      return fail(res, 400, problem, code ? { code } : {});
    }

    const appointment = await Appointment.create({
      user: req.userId,
      doctor: doctorId,
      date,
      slot,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    if (isSlotTaken(error)) return fail(res, 409, SLOT_TAKEN);
    console.log(error);
    fail(res, 500, error.message);
  }
};

// ---------- lists ----------

// ADMIN: ALL APPOINTMENTS
exports.getAllAppointments = async (req, res) => {
  try {
    const appointments = await forAdmin(Appointment.find().sort({ date: -1, slot: 1 }));
    res.json({ success: true, appointments });
  } catch (error) {
    fail(res, 500, error.message);
  }
};

// USER: MY APPOINTMENTS (with my review, if I left one)
exports.getAppointmentsByUser = async (req, res) => {
  try {
    const appointments = await Appointment.find({ user: req.userId })
      .populate("doctor")
      .lean();

    const reviews = await Review.find({
      appointment: { $in: appointments.map((a) => a._id) },
    }).lean();
    const byAppointment = new Map(reviews.map((r) => [r.appointment.toString(), r]));

    res.status(200).json({
      success: true,
      appointments: appointments.map((a) => ({
        ...a,
        review: byAppointment.get(a._id.toString()) || null,
      })),
    });
  } catch (error) {
    fail(res, 500, error.message);
  }
};

// ADMIN: ONE DOCTOR'S APPOINTMENTS
exports.getAppointmentsByDoctor = async (req, res) => {
  try {
    const appointments = await forAdmin(Appointment.find({ doctor: req.params.doctorId }));
    res.status(200).json({ success: true, appointments });
  } catch (error) {
    fail(res, 500, error.message);
  }
};

// DOCTOR: MY APPOINTMENTS
exports.getMyDoctorAppointments = async (req, res) => {
  try {
    const doctorId = await doctorProfileOf(req.userId);
    if (!doctorId) return fail(res, 400, "Your account is not linked to a doctor profile");

    const appointments = await withPeople(
      Appointment.find({ doctor: doctorId }).sort({ date: 1, slot: 1 })
    );
    const doctor = await Doctor.findById(doctorId).select("name department ratingAvg ratingCount");
    res.status(200).json({ success: true, appointments, doctor });
  } catch (error) {
    fail(res, 500, error.message);
  }
};

// PUBLIC: WHICH SLOTS ARE TAKEN FOR A DOCTOR ON A DATE
exports.getBookedSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    const doctor = await Doctor.findById(doctorId).catch(() => null);
    if (!doctor || !isDate(date)) return fail(res, 400, "Choose a doctor and a date");

    const taken = await Appointment.find({ doctor: doctorId, date, status: LIVE }).select("slot");
    const day = dayStatus(doctor, date);

    res.status(200).json({
      success: true,
      bookedSlots: taken.map((a) => a.slot),
      slots: slotsOf(doctor),
      available: day.ok,
      unavailableReason: day.reason || null, // "leave" or "day-off"
      message: day.message || null,
    });
  } catch (error) {
    fail(res, 500, error.message);
  }
};

// ---------- changing date / time ----------

const moveAppointment = async (appointment, date, slot) => {
  const doctor = await Doctor.findById(appointment.doctor);
  if (!doctor) return "This doctor no longer exists";

  const problem = await slotProblem(doctor, date, slot, appointment._id);
  if (problem) return problem;

  appointment.date = date;
  appointment.slot = slot;
  appointment.rescheduleCount += 1;
  await appointment.save();
  return null;
};

// ADMIN: CHANGE AN APPOINTMENT'S DATE / SLOT
exports.updateAppointment = async (req, res) => {
  try {
    const { date, slot } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return fail(res, 404, "Appointment not found");
    if (appointment.status !== "booked") {
      return fail(res, 400, "Only booked appointments can be moved");
    }

    const problem = await moveAppointment(appointment, date, slot);
    if (problem) return fail(res, 400, problem);

    const updated = await forAdmin(Appointment.findById(appointment._id));
    res.status(200).json({ success: true, message: "Appointment updated", appointment: updated });
  } catch (error) {
    if (isSlotTaken(error)) return fail(res, 409, SLOT_TAKEN);
    fail(res, 500, error.message);
  }
};

// USER: RESCHEDULE MY OWN UPCOMING APPOINTMENT
exports.rescheduleAppointment = async (req, res) => {
  try {
    const { date, slot } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return fail(res, 404, "Appointment not found");

    if (appointment.user.toString() !== req.userId) {
      return fail(res, 403, "You can only reschedule your own appointments");
    }
    if (appointment.status !== "booked" || appointment.date < todayLocal()) {
      return fail(res, 400, "Only upcoming booked appointments can be rescheduled");
    }
    if (appointment.date === date && appointment.slot === slot) {
      return fail(res, 400, "Pick a different date or time");
    }

    const problem = await moveAppointment(appointment, date, slot);
    if (problem) return fail(res, 400, problem);

    const updated = await Appointment.findById(appointment._id).populate("doctor");
    res.status(200).json({
      success: true,
      message: "Appointment rescheduled",
      appointment: updated,
    });
  } catch (error) {
    if (isSlotTaken(error)) return fail(res, 409, SLOT_TAKEN);
    fail(res, 500, error.message);
  }
};

// ---------- status ----------

// CHANGE STATUS
//  - cancelled: the user who booked it, its doctor, or an admin (booked only)
//  - completed / no_show: its doctor or an admin, from the appointment day on
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const reason = String(req.body.reason || "").trim().slice(0, 300);

    if (!["cancelled", "completed", "no_show"].includes(status)) {
      return fail(res, 400, "Unknown status");
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return fail(res, 404, "Appointment not found");

    const isOwner = appointment.user.toString() === req.userId;
    const isAdmin = req.userRole === "admin";
    const isTheDoctor =
      req.userRoles.includes("doctor") &&
      (await doctorProfileOf(req.userId)) === appointment.doctor.toString();

    if (status === "cancelled") {
      if (!isOwner && !isAdmin && !isTheDoctor) {
        return fail(res, 403, "You can't cancel this appointment");
      }
      if (appointment.status !== "booked") {
        return fail(res, 400, "Only booked appointments can be cancelled");
      }
      if (isOwner && !isAdmin && !isTheDoctor && appointment.date < todayLocal()) {
        return fail(res, 400, "This appointment is already in the past");
      }
      appointment.status = "cancelled";
      appointment.cancelledBy = isTheDoctor ? "doctor" : isAdmin && !isOwner ? "admin" : "user";
      appointment.cancelReason = reason;
    } else {
      if (!isTheDoctor && !isAdmin) {
        return fail(res, 403, "Only the doctor can update this appointment");
      }
      if (appointment.status === "cancelled") {
        return fail(res, 400, "This appointment was cancelled");
      }
      if (appointment.date > todayLocal()) {
        return fail(res, 400, "You can update this on or after the appointment day");
      }
      appointment.status = status;
    }

    await appointment.save();

    const messages = {
      cancelled: "Appointment cancelled",
      completed: "Marked as completed",
      no_show: "Marked as no-show",
    };
    res.status(200).json({ success: true, message: messages[status], appointment });
  } catch (error) {
    if (isSlotTaken(error)) return fail(res, 409, SLOT_TAKEN);
    fail(res, 500, error.message);
  }
};

// DOCTOR: CONSULTATION NOTES AND PRESCRIPTION (also marks the visit completed)
exports.saveConsultation = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return fail(res, 404, "Appointment not found");

    const isTheDoctor =
      req.userRoles.includes("doctor") &&
      (await doctorProfileOf(req.userId)) === appointment.doctor.toString();
    if (!isTheDoctor) return fail(res, 403, "Only this appointment's doctor can write its consultation");

    if (appointment.status === "cancelled") return fail(res, 400, "This appointment was cancelled");
    if (appointment.date > todayLocal()) {
      return fail(res, 400, "You can add notes on or after the appointment day");
    }

    const notes = String(req.body.notes || "").trim().slice(0, 2000);
    const prescription = String(req.body.prescription || "").trim().slice(0, 2000);
    if (!notes && !prescription) return fail(res, 400, "Write the consultation notes or a prescription");

    appointment.consultation = { notes, prescription, updatedAt: new Date() };
    appointment.status = "completed";
    await appointment.save();

    const updated = await withPeople(Appointment.findById(appointment._id));
    res.status(200).json({ success: true, message: "Consultation saved", appointment: updated });
  } catch (error) {
    fail(res, 500, error.message);
  }
};

// ---------- delete ----------

// DELETE: an admin, or the user who booked it once it's cancelled or in the past
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return fail(res, 404, "Appointment not found");

    const isOwner = appointment.user.toString() === req.userId;
    if (!isOwner && req.userRole !== "admin") {
      return fail(res, 403, "You can only delete your own appointments");
    }
    if (
      req.userRole !== "admin" &&
      appointment.status === "booked" &&
      appointment.date >= todayLocal()
    ) {
      return fail(res, 400, "Cancel this appointment first");
    }

    await Appointment.findByIdAndDelete(appointment._id);
    res.status(200).json({ success: true, message: "Appointment deleted successfully" });
  } catch (error) {
    fail(res, 500, error.message);
  }
};
