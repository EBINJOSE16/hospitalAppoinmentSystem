const User = require("../models/User");
const Doctor = require("../models/Doctor");
const RoleRequest = require("../models/RoleRequest");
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
    // ignore stray spaces and capitals, e.g. from copy-pasting
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password.trim()) {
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

    // try the password as typed, then without spaces at the start/end
    const isMatch =
      (await bcrypt.compare(password, user.password)) ||
      (password !== password.trim() && (await bcrypt.compare(password.trim(), user.password)));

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

    // how long a login lasts: SESSION_DAYS in config.env, 7 days if not set
    const sessionDays = Number(process.env.SESSION_DAYS) > 0 ? Number(process.env.SESSION_DAYS) : 7;
    const sessionMs = sessionDays * 24 * 60 * 60 * 1000;

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: Math.floor(sessionMs / 1000) }
    );

    const userObject = user.toObject();
    delete userObject.password;

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production", // https only when live
      path: "/",
      maxAge: sessionMs,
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


/* ---------- who may manage which account ----------
   - nobody may change the super admin from these endpoints
   - only the super admin may manage other admins
   Returns an error message, or null when the action is allowed. */
const manageError = (req, target) => {
  if (target.isSuperAdmin) {
    return "The super admin account can't be changed";
  }
  if (target.role === "admin" && !req.isSuperAdmin) {
    return "Only the super admin can manage admins";
  }
  return null;
};

// Files a "make admin" request (or updates the one already waiting)
const requestAdmin = async (req, target, keepDoctor = false) => {
  const existing = await RoleRequest.findOne({ user: target._id, status: "pending" });
  if (existing) {
    existing.keepDoctor = keepDoctor;
    return existing.save();
  }
  return RoleRequest.create({
    user: target._id,
    requestedBy: req.userId,
    fromRole: target.role,
    toRole: "admin",
    keepDoctor,
  });
};

// DELETE USER
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const blocked = manageError(req, user);
    if (blocked) {
      return res.status(403).json({ success: false, message: blocked });
    }

    await User.findByIdAndDelete(id);
    await RoleRequest.deleteMany({ user: id, status: "pending" });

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

    const blocked = manageError(req, user);
    if (blocked) {
      return res.status(403).json({ success: false, message: blocked });
    }

    user.status = !user.status;
    await user.save();

    const userObject = user.toObject();
    delete userObject.password;

    res.status(200).json({
      success: true,
      message: "User status updated",
      user: userObject,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CHANGE ROLE
// Making someone an admin needs the super admin: other admins only file a request.
// role "doctor-admin" = admin access while keeping a doctor profile (stored as
// role "admin" with doctorProfile set).
exports.changeUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role, doctorId } = req.body;

    const allowedRoles = ["user", "doctor", "admin", "doctor-admin"];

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

    if (userId === req.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role",
      });
    }

    const blocked = manageError(req, user);
    if (blocked) {
      return res.status(403).json({ success: false, message: blocked });
    }

    const wantsAdmin = role === "admin" || role === "doctor-admin";
    const keepDoctor = role === "doctor-admin";

    // the doctor profile to keep or link (an existing link is reused)
    // only someone who already has a doctor profile can be a Doctor · Admin
    if (keepDoctor && !user.doctorProfile) {
      return res.status(400).json({
        success: false,
        message: "Only doctors can be made Doctor · Admin",
      });
    }

    // the doctor profile to keep (Doctor · Admin keeps their own) or link (new doctor)
    const profileId = keepDoctor
      ? user.doctorProfile
      : doctorId || (role === "doctor" ? user.doctorProfile : null);

    if (wantsAdmin && user.role !== "admin" && !req.isSuperAdmin) {
      await requestAdmin(req, user, keepDoctor);
      return res.status(202).json({
        success: true,
        pending: true,
        message: `Request sent: the super admin must approve making ${user.fullname} ${keepDoctor ? "a doctor-admin" : "an admin"}`,
      });
    }

    // A doctor login must be linked to a doctor profile
    if (role === "doctor" || keepDoctor) {
      const doctor = profileId ? await Doctor.findById(profileId) : null;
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

    user.role = wantsAdmin ? "admin" : role;
    await user.save();

    // a direct change settles any request that was waiting for this person
    await RoleRequest.updateMany(
      { user: user._id, status: "pending" },
      {
        status: wantsAdmin ? "approved" : "rejected",
        decidedBy: req.userId,
        decidedAt: new Date(),
      }
    );

    const userObject = user.toObject();
    delete userObject.password;

    res.status(200).json({
      success: true,
      message: `User role updated to ${keepDoctor ? "doctor and admin" : role}`,
      user: userObject,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ADMIN: CREATE A USER WITH ANY ROLE
// A new admin made by a normal admin is created as a user, plus a request.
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

    const needsApproval = role === "admin" && !req.isSuperAdmin;

    // password is hashed by the User model
    const user = await User.create({
      fullname,
      email,
      password,
      role: needsApproval ? "user" : role,
      doctorProfile,
    });

    if (needsApproval) {
      await requestAdmin(req, user);
    }

    const userObject = user.toObject();
    delete userObject.password;

    res.status(201).json({
      success: true,
      pending: needsApproval,
      message: needsApproval
        ? `${fullname} was added as a user. The super admin must approve making them an admin.`
        : "User created",
      user: userObject,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ================= ADMIN APPROVALS ================= */

// All admins can see the requests; the response says whether the viewer may decide.
exports.getRoleRequests = async (req, res) => {
  try {
    const people = "fullname email role";
    const [pending, recent] = await Promise.all([
      RoleRequest.find({ status: "pending" })
        .sort({ createdAt: -1 })
        .populate("user", people)
        .populate("requestedBy", people),
      RoleRequest.find({ status: { $ne: "pending" } })
        .sort({ decidedAt: -1 })
        .limit(20)
        .populate("user", people)
        .populate("requestedBy", people)
        .populate("decidedBy", people),
    ]);

    res.status(200).json({
      success: true,
      isSuperAdmin: req.isSuperAdmin,
      pending,
      recent,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// SUPER ADMIN: approve or reject a request. Body: { action: "approve" | "reject" }
exports.decideRoleRequest = async (req, res) => {
  try {
    const { action } = req.body;
    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({ success: false, message: "Action must be approve or reject" });
    }

    const request = await RoleRequest.findById(req.params.id);
    if (!request || request.status !== "pending") {
      return res.status(404).json({ success: false, message: "No pending request found" });
    }

    const user = await User.findById(request.user);

    if (action === "approve") {
      if (!user) {
        request.status = "rejected";
      } else {
        user.role = "admin";
        // keep the doctor profile only when asked ("Doctor · Admin")
        if (!(request.keepDoctor && user.doctorProfile)) user.doctorProfile = undefined;
        await user.save();
        request.status = "approved";
      }
    } else {
      request.status = "rejected";
    }

    request.decidedBy = req.userId;
    request.decidedAt = new Date();
    await request.save();

    res.status(200).json({
      success: true,
      message: !user
        ? "That account no longer exists, so the request was closed"
        : action === "approve"
          ? `${user.fullname} is now ${user.doctorProfile ? "a doctor and an admin" : "an admin"}`
          : `Request for ${user.fullname} rejected`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= SUPER ADMIN: MANAGE ADMINS ================= */

// Change an admin's name, email or password. Body: { fullname?, email?, password? }
exports.updateAdminAccount = async (req, res) => {
  try {
    const { fullname, email, password } = req.body;
    const admin = await User.findById(req.params.id);

    if (!admin || admin.role !== "admin") {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }

    if (fullname !== undefined) {
      if (fullname.trim().length < 2) {
        return res.status(400).json({ success: false, message: "Name must be at least 2 characters" });
      }
      admin.fullname = fullname.trim();
    }

    if (email !== undefined && email !== admin.email) {
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        return res.status(400).json({ success: false, message: "Please enter a valid email" });
      }
      if (await User.findOne({ email })) {
        return res.status(400).json({ success: false, message: "A user with this email already exists" });
      }
      admin.email = email;
    }

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
      }
      admin.password = password; // hashed by the User model
    }

    await admin.save();

    const adminObject = admin.toObject();
    delete adminObject.password;

    res.status(200).json({
      success: true,
      message: `${admin.fullname}'s account was updated`,
      user: adminObject,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// LOGOUT
exports.userLogout = async (req, res) => {
  try {
    res.cookie("token", "", {
      httpOnly: true,
      expires: new Date(0),
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production", // https only when live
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
