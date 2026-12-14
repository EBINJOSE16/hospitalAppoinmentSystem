const mongoose = require("mongoose");
const Review = require("../models/Review");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const fail = (res, status, message) => res.status(status).json({ success: false, message });

// recalculate a doctor's average rating and review count
const refreshRating = async (doctorId) => {
  const [stats] = await Review.aggregate([
    { $match: { doctor: new mongoose.Types.ObjectId(String(doctorId)) } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Doctor.findByIdAndUpdate(doctorId, {
    ratingAvg: stats ? Math.round(stats.avg * 10) / 10 : 0,
    ratingCount: stats ? stats.count : 0,
  });
};

const cleanRating = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
};

// first name and initial only, so reviews don't show full names publicly
const shortName = (fullname = "") => {
  const [first, ...rest] = fullname.trim().split(/\s+/);
  return rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first || "User";
};

// USER: RATE A COMPLETED APPOINTMENT
exports.addReview = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const rating = cleanRating(req.body.rating);
    const comment = String(req.body.comment || "").trim().slice(0, 500);

    if (!rating) return fail(res, 400, "Choose a rating from 1 to 5 stars");

    const appointment = await Appointment.findById(appointmentId).catch(() => null);
    if (!appointment) return fail(res, 404, "Appointment not found");
    if (appointment.user.toString() !== req.userId) {
      return fail(res, 403, "You can only review your own appointments");
    }
    if (appointment.status !== "completed") {
      return fail(res, 400, "You can review a doctor after your visit is completed");
    }
    if (await Review.exists({ appointment: appointment._id })) {
      return fail(res, 400, "You already reviewed this visit");
    }

    const review = await Review.create({
      doctor: appointment.doctor,
      user: req.userId,
      appointment: appointment._id,
      rating,
      comment,
    });
    await refreshRating(appointment.doctor);

    res.status(201).json({ success: true, message: "Thanks for your review!", review });
  } catch (error) {
    if (error?.code === 11000) return fail(res, 400, "You already reviewed this visit");
    fail(res, 500, error.message);
  }
};

// AUTHOR: EDIT MY REVIEW
exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id).catch(() => null);
    if (!review) return fail(res, 404, "Review not found");
    if (review.user.toString() !== req.userId) return fail(res, 403, "You can only edit your own review");

    const rating = cleanRating(req.body.rating);
    if (!rating) return fail(res, 400, "Choose a rating from 1 to 5 stars");

    review.rating = rating;
    review.comment = String(req.body.comment || "").trim().slice(0, 500);
    await review.save();
    await refreshRating(review.doctor);

    res.status(200).json({ success: true, message: "Review updated", review });
  } catch (error) {
    fail(res, 500, error.message);
  }
};

// AUTHOR OR ADMIN: DELETE A REVIEW
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id).catch(() => null);
    if (!review) return fail(res, 404, "Review not found");
    if (review.user.toString() !== req.userId && req.userRole !== "admin") {
      return fail(res, 403, "You can only delete your own review");
    }

    await review.deleteOne();
    await refreshRating(review.doctor);

    res.status(200).json({ success: true, message: "Review deleted" });
  } catch (error) {
    fail(res, 500, error.message);
  }
};

// PUBLIC: A DOCTOR'S REVIEWS (newest first)
exports.getDoctorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ doctor: req.params.doctorId })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("user", "fullname")
      .lean();

    res.status(200).json({
      success: true,
      reviews: reviews.map((r) => ({
        _id: r._id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        userId: r.user?._id,
        userName: shortName(r.user?.fullname),
      })),
    });
  } catch (error) {
    fail(res, 500, error.message);
  }
};

// ADMIN: ALL REVIEWS
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .populate("user", "fullname email")
      .populate("doctor", "name department photo");
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    fail(res, 500, error.message);
  }
};
