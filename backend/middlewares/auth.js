const jwt = require("jsonwebtoken");

exports.userAuthenticate = (req, res, next) => {
  try {

    const { token } = req.cookies;

    console.log("token------->", token);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token not found",
      });
    }

    const decode = jwt.verify(
      token,
      process.env.JWT_SECRET_KEY
    );

    console.log("decode-------->", decode);

    req.userId = decode.userId;

  
    req.userRole = decode.role;

    next();

  } catch (error) {

    console.log(error);

    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });

  }
};

exports.userAuthorize = (...requiredRoles) => {
  return (req, res, next) => {

    if (!requiredRoles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: "You dont have permission",
      });
    }

    next();
  };
};

exports.adminAccess = (...roles) => {
  return (req, res, next) => {
    if (!req.userRole) {
      return res.status(401).json({
        success: false,
        message: "User role not found",
      });
    }

    if (!roles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: "Admin access denied",
      });
    }

    next();
  };
};