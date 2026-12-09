const User = require("../models/User");
const Doctor = require("../models/Doctor");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");

// REGISTER
exports.userRegistration = async (req, res) => {
  try {
    const { fullname, email, password } = req.body;

    if (!fullname || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "pls fill all fields properly",
      });
    }

    const profilePhoto = req.file
      ? `/${req.file.path.replace(/\\/g, "/")}`
      : null;

    const user = await User.create({
      fullname,
      email,
      password,
      profilePhoto,
    });

    res.status(201).json({
      success: true,
      message: "User registration success",
      user,
    });

  } catch (error) {
    if (req.file?.path) {
      fs.promises.unlink(req.file.path).catch(() => {});
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// LOGIN
exports.userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Accounts marked inactive by the admin cannot log in
    if (user.status === false) {
      return res.status(403).json({
        success: false,
        code: "ACCOUNT_INACTIVE",
        message: "Your account is inactive. Please contact the admin.",
      });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "30m" }
    );

    const userObject = user.toObject();
    delete userObject.password;

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 30 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "User logged in successfully",
      user: userObject,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL USERS
exports.getAllusers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json({
      success: true,
      users,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE USER
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// TOGGLE STATUS
exports.updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.status = !user.status;
    await user.save(); // FIXED

    res.status(200).json({
      success: true,
      message: "User status updated",
      user,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CHANGE ROLE
exports.changeUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role, doctorId } = req.body;

    const allowedRoles = ["user", "doctor", "admin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // A doctor login must be linked to a doctor profile
    if (role === "doctor") {
      const doctor = doctorId ? await Doctor.findById(doctorId) : null;
      if (!doctor) {
        return res.status(400).json({
          success: false,
          message: "Select which doctor profile this user belongs to",
        });
      }
      user.doctorProfile = doctor._id;
    } else {
      user.doctorProfile = undefined;
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role updated to ${role}`,
      user,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ADMIN: CREATE A USER WITH ANY ROLE
exports.adminCreateUser = async (req, res) => {
  try {
    const { fullname, email, password, role = "user", doctorId } = req.body;

    if (!fullname || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (!["user", "doctor", "admin"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    if (await User.findOne({ email })) {
      return res.status(400).json({
        success: false,
        message: "A user with this email already exists",
      });
    }

    let doctorProfile;
    if (role === "doctor") {
      const doctor = doctorId ? await Doctor.findById(doctorId) : null;
      if (!doctor) {
        return res.status(400).json({
          success: false,
          message: "Select which doctor profile this login belongs to",
        });
      }
      doctorProfile = doctor._id;
    }

    // password is hashed by the User model
    const user = await User.create({ fullname, email, password, role, doctorProfile });

    const userObject = user.toObject();
    delete userObject.password;

    res.status(201).json({
      success: true,
      message: "User created",
      user: userObject,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// LOGOUT
exports.userLogout = async (req, res) => {
  try {
    res.cookie("token", "", {
      httpOnly: true,
      expires: new Date(0),
      sameSite: "lax",
      secure: false,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "User logged out successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};