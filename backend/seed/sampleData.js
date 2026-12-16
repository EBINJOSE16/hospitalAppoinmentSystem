// Adds sample data: one doctor per department, 4 users, 2 doctor logins,
// 1 normal admin and 2 appointments.
// Usage (from the backend folder): npm run seed:sample
// Safe to run more than once: records that already exist are skipped.

const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: path.join(__dirname, "..", "config", "config.env") });

const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

const databaseConnection = require("../config/databaseConnection");

const { SAMPLE_USER_PASSWORD } = process.env;

// Same list as frontend/src/constants/departments.js
const doctors = [
  { name: "Arjun Menon", department: "General Medicine", qualification: "MBBS, MD (General Medicine)", experience: "12 years", fees: 500 },
  { name: "Kavya Nair", department: "General Surgery", qualification: "MBBS, MS (General Surgery)", experience: "10 years", fees: 700 },
  { name: "Rahul Varma", department: "Cardiology", qualification: "MBBS, MD, DM (Cardiology)", experience: "15 years", fees: 900 },
  { name: "Meera Krishnan", department: "Neurology", qualification: "MBBS, MD, DM (Neurology)", experience: "11 years", fees: 900 },
  { name: "Sanjay Pillai", department: "Orthopedics", qualification: "MBBS, MS (Orthopedics)", experience: "14 years", fees: 700 },
  { name: "Anjali Thomas", department: "Gynecology", qualification: "MBBS, MS (OBG)", experience: "9 years", fees: 600 },
  { name: "Vivek Iyer", department: "Pediatrics", qualification: "MBBS, MD (Pediatrics)", experience: "8 years", fees: 500 },
  { name: "Sneha Joseph", department: "Dermatology", qualification: "MBBS, MD (Dermatology)", experience: "7 years", fees: 600 },
  { name: "Nikhil Das", department: "ENT", qualification: "MBBS, MS (ENT)", experience: "10 years", fees: 550 },
  { name: "Priya Raman", department: "Ophthalmology", qualification: "MBBS, MS (Ophthalmology)", experience: "9 years", fees: 550 },
  { name: "Aditya Kumar", department: "Radiology", qualification: "MBBS, MD (Radiodiagnosis)", experience: "13 years", fees: 650 },
  { name: "Lakshmi Suresh", department: "Psychiatry", qualification: "MBBS, MD (Psychiatry)", experience: "11 years", fees: 800 },
  { name: "Faisal Rahman", department: "Dentistry", qualification: "BDS, MDS", experience: "6 years", fees: 400 },
  { name: "Divya Mohan", department: "Oncology", qualification: "MBBS, MD, DM (Medical Oncology)", experience: "16 years", fees: 1000 },
];

const users = [
  { fullname: "Rohan Mathew", email: "rohan@example.com" },
  { fullname: "Aisha Khan", email: "aisha@example.com" },
  { fullname: "Vishnu Prasad", email: "vishnu@example.com" },
  { fullname: "Neha Sharma", email: "neha@example.com" },
];

// Doctor logins (role "doctor"), each linked to a doctor profile above
const doctorUsers = [
  { fullname: "Rahul Varma", email: "rahul.varma@hospital.local", doctorName: "Rahul Varma" },
  { fullname: "Vivek Iyer", email: "vivek.iyer@hospital.local", doctorName: "Vivek Iyer" },
];

// A normal admin (not the super admin): manages the panel, but making new admins
// needs the super admin's approval.
const adminUsers = [{ fullname: "Priya Menon", email: "priya.admin@hospital.local" }];

// Uses dates a few days from today so they show as upcoming.
function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD, same as the booking form
}

const appointments = [
  { userEmail: "rohan@example.com", doctorName: "Rahul Varma", date: daysFromNow(3), slot: "10:00 AM - 11:00 AM" },
  { userEmail: "aisha@example.com", doctorName: "Vivek Iyer", date: daysFromNow(5), slot: "02:00 PM - 03:00 PM" },
];

// Reuse the doctor photos already in backend/uploads.
function doctorPhotos() {
  const dir = path.join(__dirname, "..", "uploads");
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.startsWith("photo-"))
    : [];
  return files.length ? files.map((f) => `/uploads/${f}`) : ["/uploads/default-doctor.jpg"];
}

async function seed() {
  if (!SAMPLE_USER_PASSWORD) {
    throw new Error("SAMPLE_USER_PASSWORD must be set in config/config.env");
  }

  await databaseConnection();

  // Doctors
  const photos = doctorPhotos();
  let added = 0;
  for (const [i, doc] of doctors.entries()) {
    const exists = await Doctor.findOne({ name: doc.name });
    if (!exists) {
      await Doctor.create({ ...doc, photo: photos[i % photos.length] });
      added++;
    }
  }
  console.log(`Doctors: ${added} added, ${doctors.length - added} already existed`);

  // Users (password is hashed by the User model)
  added = 0;
  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      await User.create({ ...u, password: SAMPLE_USER_PASSWORD, role: "user" });
      added++;
    }
  }
  console.log(`Users: ${added} added, ${users.length - added} already existed`);

  // Doctor logins
  added = 0;
  for (const u of doctorUsers) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      const profile = await Doctor.findOne({ name: u.doctorName });
      await User.create({
        fullname: u.fullname,
        email: u.email,
        password: SAMPLE_USER_PASSWORD,
        role: "doctor",
        doctorProfile: profile._id,
      });
      added++;
    }
  }
  console.log(`Doctor logins: ${added} added, ${doctorUsers.length - added} already existed`);

  // Normal admins
  added = 0;
  for (const u of adminUsers) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      await User.create({ ...u, password: SAMPLE_USER_PASSWORD, role: "admin" });
      added++;
    }
  }
  console.log(`Admins: ${added} added, ${adminUsers.length - added} already existed`);

  // Appointments
  added = 0;
  for (const a of appointments) {
    const user = await User.findOne({ email: a.userEmail });
    const doctor = await Doctor.findOne({ name: a.doctorName });
    const exists = await Appointment.findOne({ user: user._id, doctor: doctor._id });
    if (!exists) {
      await Appointment.create({ user: user._id, doctor: doctor._id, date: a.date, slot: a.slot });
      added++;
    }
  }
  console.log(`Appointments: ${added} added, ${appointments.length - added} already existed`);
}

seed()
  .catch((err) => {
    console.error("Failed to add sample data:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
