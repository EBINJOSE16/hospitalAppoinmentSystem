const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");

// ✅ CORS
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// ✅ STATIC FOLDER
app.use("/uploads", express.static("uploads"));

const userRoute = require("./routes/userRoutes");
app.use("/api/user", userRoute);

const doctorRoutes = require("./routes/doctorRoutes");
app.use("/api/doctors", doctorRoutes);

const appointmentRoutes = require("./routes/appointmentRoutes");
app.use("/api/appointments", appointmentRoutes);

const reviewRoutes = require("./routes/reviewRoutes");
app.use("/api/reviews", reviewRoutes);

function appLevelMiddleWare(req, res, next) {
    console.log("inside app level middle ware");
    next();
}

app.use(appLevelMiddleWare);

module.exports = app;