const Appointment = require("../models/Appointment");
const User = require("../models/User");


// ADD APPOINTMENT
exports.addAppointment = async (req, res) => {
  try {

    const { doctorId, date, slot } = req.body;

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
      .populate("doctor", "name department");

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

    const appointments = await Appointment.find({
      doctor: doctorId,
      date,
    });

    const bookedSlots = appointments.map(
      (appointment) => appointment.slot
    );

    res.status(200).json({
      success: true,
      bookedSlots,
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
      .populate("doctor", "name department");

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