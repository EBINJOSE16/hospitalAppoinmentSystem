const mongoose = require("mongoose");

// A request by an admin to make someone an admin.
// It waits here until the super admin approves or rejects it.
const roleRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fromRole: { type: String, enum: ["user", "doctor", "admin"], required: true },
    toRole: { type: String, enum: ["admin"], default: "admin" },
    // a doctor becoming admin who keeps their doctor profile ("Doctor · Admin")
    keepDoctor: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    decidedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RoleRequest", roleRequestSchema);
