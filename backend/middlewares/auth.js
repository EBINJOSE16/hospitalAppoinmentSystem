const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.userAuthenticate = async (req, res, next) => {
  try {

    const { token } = req.cookies;

    if (!token) {
      return res.status(401).json({
        success: false,
        code: "SESSION_EXPIRED",
        message: "Your session has expired. Please log in again.",
      });
    }

    const decode = jwt.verify(
      token,
      process.env.JWT_SECRET_KEY
    );

    // Look the user up on every request, so a deleted or deactivated account
    // is locked out straight away and role changes apply without logging in again.
    const user = await User.findById(decode.userId).select("role status isSuperAdmin doctorProfile");

    if (!user) {
      return res.status(401).json({
        success: false,
        code: "SESSION_EXPIRED",
        message: "This account no longer exists.",
      });
    }

    if (user.status === false) {
      return res.status(403).json({
        success: false,
        code: "ACCOUNT_INACTIVE",
        message: "Your account is inactive. Please contact the admin.",
      });
    }

    req.userId = user._id.toString();
    req.userRole = user.role;
    // an admin who keeps a linked doctor profile is a doctor too ("Doctor · Admin")
    req.userRoles =
      user.role === "admin" && user.doctorProfile ? ["admin", "doctor"] : [user.role];
    req.isSuperAdmin = user.role === "admin" && user.isSuperAdmin === true;

    next();

  } catch (error) {

    return res.status(401).json({
      success: false,
      code: "SESSION_EXPIRED",
      message: "Your session has expired. Please log in again.",
    });

  }
};

exports.userAuthorize = (...requiredRoles) => {
  return (req, res, next) => {

    if (!requiredRoles.some((role) => (req.userRoles || []).includes(role))) {
      return res.status(403).json({
        success: false,
        message: "You dont have permission",
      });
    }

    next();
  };
};

// Only the super admin (use after userAuthenticate)
exports.superAdminOnly = (req, res, next) => {
  if (!req.isSuperAdmin) {
    return res.status(403).json({
      success: false,
      message: "Only the super admin can do this",
    });
  }
  next();
};

exports.adminAccess = (...roles) => {
  return (req, res, next) => {
    if (!req.userRole) {
      return res.status(401).json({
        success: false,
        message: "User role not found",
      });
    }

    if (!roles.some((role) => (req.userRoles || []).includes(role))) {
      return res.status(403).json({
        success: false,
        message: "Admin access denied",
      });
    }

    next();
  };
};