const Doctor = require("../models/Doctor");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const {
  ALL_SLOTS,
  ALL_DAYS,
  isDate,
  slotsOf,
  workingDaysOf,
} = require("../utils/availability");

const todayStr = () => new Date().toISOString().slice(0, 10);

// What everyone may see about a doctor: their hours, and upcoming leave
// dates (without the private reason).
const publicDoctor = (doctor) => {
  const d = doctor.toObject();
  d.slots = slotsOf(doctor);
  d.workingDays = workingDaysOf(doctor);
  d.leaves = (doctor.leaves || [])
    .filter((l) => l.to >= todayStr())
    .sort((a, b) => a.from.localeCompare(b.from))
    .map((l) => ({ _id: l._id, from: l.from, to: l.to }));
  return d;
};

// The doctor profile linked to the logged-in doctor account
const myDoctor = async (req, res) => {
  const me = await User.findById(req.userId).select("doctorProfile");
  const doctor = me?.doctorProfile ? await Doctor.findById(me.doctorProfile) : null;
  if (!doctor) {
    res.status(404).json({
      success: false,
      message: "Your account isn't linked to a doctor profile. Please contact the admin.",
    });
    return null;
  }
  return doctor;
};

// The doctor's own schedule, with full leave details
const ownSchedule = (doctor) => ({
  doctorId: doctor._id,
  name: doctor.name,
  slots: slotsOf(doctor),
  workingDays: workingDaysOf(doctor),
  leaves: [...(doctor.leaves || [])]
    .sort((a, b) => a.from.localeCompare(b.from))
    .map((l) => ({ _id: l._id, from: l.from, to: l.to, reason: l.reason })),
  allSlots: ALL_SLOTS,
});

// DOCTOR: GET MY SCHEDULE
exports.getMySchedule = async (req, res) => {
  try {
    const doctor = await myDoctor(req, res);
    if (!doctor) return;
    res.status(200).json({ success: true, schedule: ownSchedule(doctor) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DOCTOR: SET MY APPOINTMENT TIMES AND WORKING DAYS
exports.updateMySchedule = async (req, res) => {
  try {
    const doctor = await myDoctor(req, res);
    if (!doctor) return;

    const { slots, workingDays } = req.body;

    if (!Array.isArray(slots) || slots.length === 0 || !slots.every((s) => ALL_SLOTS.includes(s))) {
      return res.status(400).json({ success: false, message: "Choose at least one appointment time" });
    }
    if (
      !Array.isArray(workingDays) ||
      workingDays.length === 0 ||
      !workingDays.every((d) => ALL_DAYS.includes(d))
    ) {
      return res.status(400).json({ success: false, message: "Choose at least one working day" });
    }

    doctor.slots = ALL_SLOTS.filter((s) => slots.includes(s));
    doctor.workingDays = ALL_DAYS.filter((d) => workingDays.includes(d));
    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Your appointment times are saved",
      schedule: ownSchedule(doctor),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DOCTOR: MARK LEAVE (one day, or from–to)
exports.addMyLeave = async (req, res) => {
  try {
    const doctor = await myDoctor(req, res);
    if (!doctor) return;

    const from = req.body.from;
    const to = req.body.to || req.body.from;
    const reason = String(req.body.reason || "").trim().slice(0, 200);

    if (!isDate(from) || !isDate(to)) {
      return res.status(400).json({ success: false, message: "Pick the leave dates" });
    }
    if (to < from) {
      return res.status(400).json({ success: false, message: "The end date can't be before the start date" });
    }
    if (to < todayStr()) {
      return res.status(400).json({ success: false, message: "Leave can't be in the past" });
    }
    const overlap = doctor.leaves.find((l) => l.from <= to && from <= l.to);
    if (overlap) {
      return res.status(400).json({
        success: false,
        message: `You already have leave marked from ${overlap.from} to ${overlap.to}`,
      });
    }

    doctor.leaves.push({ from, to, reason });
    await doctor.save();

    // appointments already booked on those days stay, but the doctor should know
    const clashes = await Appointment.countDocuments({
      doctor: doctor._id,
      date: { $gte: from, $lte: to },
      status: "booked", // only visits that still need moving
    });

    res.status(201).json({
      success: true,
      message:
        clashes > 0
          ? `Leave marked. Note: ${clashes} appointment${clashes > 1 ? "s are" : " is"} already booked on those days.`
          : "Leave marked. No one can book you on those days.",
      clashes,
      schedule: ownSchedule(doctor),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DOCTOR: REMOVE A LEAVE
exports.removeMyLeave = async (req, res) => {
  try {
    const doctor = await myDoctor(req, res);
    if (!doctor) return;

    const leave = doctor.leaves.id(req.params.leaveId);
    if (!leave) {
      return res.status(404).json({ success: false, message: "Leave not found" });
    }
    leave.deleteOne();
    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Leave removed. You can be booked on those days again.",
      schedule: ownSchedule(doctor),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.registerDoctor = async (req, res) => {

  try {

    const {
      name,
      department,
      qualification,
      experience,
      fees
    } = req.body;

    const photo = req.file
      ? `/uploads/${req.file.filename}`
      : "";

    if (
      !name ||
      !department ||
      !qualification ||
      !experience ||
      !fees ||
      !photo
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const doctor = await Doctor.create({
      name,
      department,
      qualification,
      experience,
      fees,
      photo,
    });

    res.status(201).json({
      success: true,
      message: "Doctor registered successfully",
      doctor,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

exports.getDoctors = async (req, res) => {

  try {

    const doctors = await Doctor.find();

    res.status(200).json({
      success: true,
      doctors: doctors.map(publicDoctor),
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

exports.getDoctorsByDep = async (req, res) => {

  try {

    const { department } = req.params;

    if (!department) {
      return res.status(400).json({
        success: false,
        message: "Department is required",
      });
    }

    const doctors = await Doctor.find({
      department: new RegExp(`^${department}$`, "i"),
    });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors: doctors.map(publicDoctor),
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

exports.getSingleDoctor = async (req, res) => {

  try {

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    res.status(200).json({
      success: true,
      doctor: publicDoctor(doctor)
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};


exports.deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;

    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    await Doctor.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Doctor deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};