const express = require("express");

const {
  registerDoctor,
  getDoctors,
  getDoctorsByDep,
  getSingleDoctor,
  deleteDoctor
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

router.get(
  "/department/:department",
  getDoctorsByDep
);

router.get("/:id", getSingleDoctor);
router.delete("/delete/:id",userAuthenticate,adminAccess("admin"), deleteDoctor);

module.exports = router;