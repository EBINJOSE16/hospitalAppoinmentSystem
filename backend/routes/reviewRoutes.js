const express = require("express");
const {
  addReview,
  updateReview,
  deleteReview,
  getDoctorReviews,
  getAllReviews,
} = require("../controllers/reviewController");
const { userAuthenticate, adminAccess } = require("../middlewares/auth");

const router = express.Router();

// public: a doctor's reviews
router.get("/doctor/:doctorId", getDoctorReviews);

// admin: every review (for moderation)
router.get("/", userAuthenticate, adminAccess("admin"), getAllReviews);

// users: rate a completed visit, edit or delete their review (admins can delete any)
router.post("/", userAuthenticate, addReview);
router.put("/:id", userAuthenticate, updateReview);
router.delete("/:id", userAuthenticate, deleteReview);

module.exports = router;
