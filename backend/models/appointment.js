const mongoose = require("mongoose");

// Where an appointment is in its life:
//   booked     -> made by the user, waiting for the visit
//   completed  -> the doctor saw the user (may have consultation notes)
//   no_show    -> the user didn't come
//   cancelled  -> called off by the user, the doctor or an admin (frees the slot)
const STATUSES = ["booked", "completed", "no_show", "cancelled"];

const appointmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },

    date: {
      type: String,
      required: true,
    },

    slot: {
      type: String,
      required: true,
    },

    // optional note from the person booking (reason for visit, symptoms...)
    notes: {
      type: String,
      default: "",
      maxlength: 500,
      trim: true,
    },

    status: {
      type: String,
      enum: STATUSES,
      default: "booked",
    },

    // set when cancelled
    cancelledBy: {
      type: String,
      enum: ["user", "doctor", "admin", null],
      default: null,
    },
    cancelReason: {
      type: String,
      default: "",
      maxlength: 300,
      trim: true,
    },

    // written by the doctor after the visit; only the user and the doctor see it
    consultation: {
      notes: { type: String, default: "", maxlength: 2000, trim: true },
      prescription: { type: String, default: "", maxlength: 2000, trim: true },
      updatedAt: { type: Date },
    },

    // how many times the date/time was changed
    rescheduleCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// One doctor can't have two live appointments in the same slot.
// Enforced by the database itself, so two people pressing "book" at the
// same moment can't both get the slot. Cancelled ones don't count.
appointmentSchema.index(
  { doctor: 1, date: 1, slot: 1 },
  {
    unique: true,
    name: "one_live_appointment_per_slot",
    partialFilterExpression: { status: { $in: ["booked", "completed", "no_show"] } },
  }
);

const Appointment = mongoose.model("Appointment", appointmentSchema);
Appointment.STATUSES = STATUSES;

module.exports = Appointment;
