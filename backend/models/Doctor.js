const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
  },

  department: {
    type: String,
    required: true,
  },

  qualification: {
    type: String,
    required: true,
  },

  experience: {
    type: String,
    required: true,
  },

  fees: {
    type: Number,
    required: true,
  },

  photo: {
    type: String,
    required: true,
  },

  // Appointment times the doctor offers, e.g. "09:00 AM - 10:00 AM".
  // Empty means the default set (see utils/availability.js).
  slots: {
    type: [String],
    default: undefined,
  },

  // Days of the week the doctor works: 0 = Sunday ... 6 = Saturday.
  // Empty means every day.
  workingDays: {
    type: [Number],
    default: undefined,
  },

  // Average star rating and number of reviews (kept up to date from reviews)
  ratingAvg: {
    type: Number,
    default: 0,
  },
  ratingCount: {
    type: Number,
    default: 0,
  },

  // Leave, set by the doctor: no bookings from `from` to `to` (inclusive).
  leaves: [
    {
      from: { type: String, required: true }, // "YYYY-MM-DD"
      to: { type: String, required: true },
      reason: { type: String, default: "" }, // only shown to the doctor
    },
  ],

}, { timestamps: true });

module.exports = mongoose.model(
  "Doctor",
  doctorSchema
);