const Doctor = require("../models/Doctor");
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
      doctors,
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
      doctors,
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
      doctor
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