const path = require("path");
const fs = require("fs");
const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");

// Live, the app runs behind the host's proxy (Render): trust it so secure cookies work
app.set("trust proxy", 1);

// CORS: only needed when the React app runs on another address (npm run dev on port 5173).
// Live, the React app is served by this same server, so no CORS is involved.
app.use(cors({
    origin: (process.env.CLIENT_URL || "http://localhost:5173").split(","),
    credentials: true
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// Uploaded photos
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const userRoute = require("./routes/userRoutes");
app.use("/api/user", userRoute);

const doctorRoutes = require("./routes/doctorRoutes");
app.use("/api/doctors", doctorRoutes);

const appointmentRoutes = require("./routes/appointmentRoutes");
app.use("/api/appointments", appointmentRoutes);

const reviewRoutes = require("./routes/reviewRoutes");
app.use("/api/reviews", reviewRoutes);

// Unknown API routes get a JSON 404 (not the React page)
app.use("/api", (req, res) => {
    res.status(404).json({ success: false, message: "Not found" });
});

// LIVE: serve the built React app (frontend/dist) from this same server.
// Any other address returns index.html so React Router can show the page.
const clientDist = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(path.join(clientDist, "index.html"))) {
    app.use(express.static(clientDist));
    app.get(/^\/(?!api\/|uploads\/).*/, (req, res) => {
        res.sendFile(path.join(clientDist, "index.html"));
    });
}

module.exports = app;