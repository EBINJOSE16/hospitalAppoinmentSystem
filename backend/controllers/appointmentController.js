const Appointment = require("../models/Appointment");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const { isDate, slotsOf, dayStatus } = require("../utils/availability");


// ADD APPOINTMENT
exports.addAppointment = async (req, res) => {
  try {

    const { doctorId, date, slot } = req.body;
    const notes = String(req.body.notes || "").trim().slice(0, 500);

    if (!isDate(date) || !slot) {
      return res.status(400).json({
        success: false,
        message: "Please choose a date and a time",
      });
    }

    const doctor = await Doctor.findById(doctorId).catch(() => null);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // the doctor's leave and working days
    const day = dayStatus(doctor, date);
    if (!day.ok) {
      return res.status(400).json({
        success: false,
        code: day.reason === "leave" ? "DOCTOR_ON_LEAVE" : "DOCTOR_DAY_OFF",
        message: day.message,
      });
    }

    // only the times this doctor offers
    if (!slotsOf(doctor).includes(slot)) {
      return res.status(400).json({
        success: false,
        message: `Dr. ${doctor.name} doesn't see patients at ${slot}. Please pick another time.`,
      });
    }

    // anyone can book, but a doctor can't book an appointment with themselves
    if (req.userRole === "doctor") {
      const me = await User.findById(req.userId).select("doctorProfile");
      if (me?.doctorProfile && me.doctorProfile.toString() === String(doctorId)) {
        return res.status(400).json({
          success: false,
          message: "You can't book an appointment with yourself",
        });
      }
    }

    // CHECK SLOT ALREADY BOOKED
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      date,
      
      slot,
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: "This slot is already booked",
      });
    }

    // CREATE APPOINTMENT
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

    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};




exports.getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("user", "fullname email")
      .populate("doctor", "name department slots photo");

    console.log("APPOINTMENTS:", appointments); // 🔥 DEBUG

    res.json({
      success: true,
      appointments,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// GET USER APPOINTMENTS
exports.getAppointmentsByUser = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      user: req.userId, 
    }).populate("doctor");

    res.status(200).json({
      success: true,
      appointments,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// GET DOCTOR APPOINTMENTS
exports.getAppointmentsByDoctor = async (req, res) => {
  try {

    const appointments = await Appointment.find({
      doctor: req.params.doctorId,
    }).populate("user");

    res.status(200).json({
      success: true,
      appointments,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
// GET APPOINTMENTS FOR THE LOGGED-IN DOCTOR
exports.getMyDoctorAppointments = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user?.doctorProfile) {
      return res.status(400).json({
        success: false,
        message: "Your account is not linked to a doctor profile",
      });
    }

    const appointments = await Appointment.find({
      doctor: user.doctorProfile,
    })
      .populate("user", "fullname email")
      .populate("doctor", "name department")
      .sort({ date: 1, slot: 1 });

    res.status(200).json({
      success: true,
      appointments,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getBookedSlots = async (req, res) => {
  try {

    const { doctorId, date } = req.query;

    const doctor = await Doctor.findById(doctorId).catch(() => null);
    if (!doctor || !isDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Choose a doctor and a date",
      });
    }

    const appointments = await Appointment.find({
      doctor: doctorId,
      date,
    });

    const bookedSlots = appointments.map(
      (appointment) => appointment.slot
    );

    // the doctor's times, and whether they're on leave / off that day
    const day = dayStatus(doctor, date);

    res.status(200).json({
      success: true,
      bookedSlots,
      slots: slotsOf(doctor),
      available: day.ok,
      unavailableReason: day.reason || null, // "leave" or "day-off"
      message: day.message || null,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
// ADMIN: CHANGE AN APPOINTMENT'S DATE / SLOT
exports.updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, slot } = req.body;

    if (!date || !slot) {
      return res.status(400).json({
        success: false,
        message: "Date and slot are required",
      });
    }

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // the doctor's leave, working days and times apply to admin changes too
    const doctor = await Doctor.findById(appointment.doctor);
    if (doctor) {
      const day = dayStatus(doctor, date);
      if (!day.ok) {
        return res.status(400).json({ success: false, message: day.message });
      }
      if (!slotsOf(doctor).includes(slot)) {
        return res.status(400).json({
          success: false,
          message: `Dr. ${doctor.name} doesn't see patients at ${slot}`,
        });
      }
    }

    // Same doctor can't have two appointments in one slot
    const clash = await Appointment.findOne({
      _id: { $ne: id },
      doctor: appointment.doctor,
      date,
      slot,
    });

    if (clash) {
      return res.status(400).json({
        success: false,
        message: "This doctor already has an appointment in that slot",
      });
    }

    appointment.date = date;
    appointment.slot = slot;
    await appointment.save();

    const updated = await Appointment.findById(id)
      .populate("user", "fullname email")
      .populate("doctor", "name department slots photo");

    res.status(200).json({
      success: true,
      message: "Appointment updated",
      appointment: updated,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Only the patient who booked it, or an admin, may delete an appointment
    const isOwner = appointment.user.toString() === req.userId;
    if (!isOwner && req.userRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own appointments",
      });
    }

    await Appointment.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Appointment deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};