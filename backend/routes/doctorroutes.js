const express = require("express");

const {
  registerDoctor,
  getDoctors,
  getDoctorsByDep,
  getSingleDoctor,
  deleteDoctor,
  getMySchedule,
  updateMySchedule,
  addMyLeave,
  removeMyLeave,
} = require("../controllers/doctorController");

const upload = require("../middlewares/file-uploads");
const { adminAccess, userAuthenticate } = require("../middlewares/auth");

const router = express.Router();

router.post(
  "/register",
  userAuthenticate,
  adminAccess("admin"),
  upload.single("photo"),
  registerDoctor
);

router.get("/", getDoctors);

// DOCTOR: own appointment times, working days and leave
// (these must stay above "/:id")
router.get("/me/schedule", userAuthenticate, adminAccess("doctor"), getMySchedule);
router.put("/me/schedule", userAuthenticate, adminAccess("doctor"), updateMySchedule);
router.post("/me/leaves", userAuthenticate, adminAccess("doctor"), addMyLeave);
router.delete("/me/leaves/:leaveId", userAuthenticate, adminAccess("doctor"), removeMyLeave);

router.get(
  "/department/:department",
  getDoctorsByDep
);

router.get("/:id", getSingleDoctor);
router.delete("/delete/:id",userAuthenticate,adminAccess("admin"), deleteDoctor);

module.exports = router;