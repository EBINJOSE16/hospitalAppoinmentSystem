// One-time update for appointments made before statuses existed.
// Usage (from the backend folder): npm run migrate
//  - gives every appointment without a status the status "booked"
//  - builds the database rule that stops two live appointments sharing a slot
//  - recalculates every doctor's rating from their reviews
// Safe to run more than once.

const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: path.join(__dirname, "..", "config", "config.env"), quiet: true });

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Review = require("../models/Review");
const databaseConnection = require("../config/databaseConnection");

async function run() {
  await databaseConnection({ quiet: true });

  const { modifiedCount } = await Appointment.updateMany(
    { status: { $exists: false } },
    { $set: { status: "booked" } }
  );
  console.log(`Appointments given a status: ${modifiedCount}`);

  // two live appointments in one slot would stop the rule from being built
  const clashes = await Appointment.aggregate([
    { $match: { status: { $in: ["booked", "completed", "no_show"] } } },
    { $group: { _id: { doctor: "$doctor", date: "$date", slot: "$slot" }, ids: { $push: "$_id" }, n: { $sum: 1 } } },
    { $match: { n: { $gt: 1 } } },
  ]);
  if (clashes.length) {
    console.log(`Found ${clashes.length} double-booked slot(s); fix these in the Admin Panel first:`);
    clashes.forEach((c) => console.log(`  ${c._id.date} ${c._id.slot}: ${c.ids.join(", ")}`));
    process.exitCode = 1;
    return;
  }

  await Appointment.syncIndexes();
  await Review.syncIndexes();
  console.log("Double-booking rule is in place.");

  const doctors = await Doctor.find().select("_id");
  for (const d of doctors) {
    const [stats] = await Review.aggregate([
      { $match: { doctor: d._id } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    await Doctor.updateOne(
      { _id: d._id },
      { ratingAvg: stats ? Math.round(stats.avg * 10) / 10 : 0, ratingCount: stats ? stats.count : 0 }
    );
  }
  console.log(`Ratings refreshed for ${doctors.length} doctors.`);
}

run()
  .catch((err) => {
    console.error("Failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
