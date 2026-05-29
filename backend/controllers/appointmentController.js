const Appointment = require("../models/Appointment");


// ADD APPOINTMENT
exports.addAppointment = async (req, res) => {
  try {

    const { doctorId, date, slot } = req.body;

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