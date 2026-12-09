// Creates the first admin account.
// Usage (from the backend folder): npm run seed
// Reads the database settings, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD from config/config.env.

const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: path.join(__dirname, "..", "config", "config.env") });

const User = require("../models/User");
const databaseConnection = require("../config/databaseConnection");

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

async function createAdmin() {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set in config/config.env"
    );
  }

  // 1. Connect to the database (Atlas settings from config.env)
  await databaseConnection();

  // 2. Check whether any admin already exists
  const admins = await User.find({ role: "admin" }).select("fullname email isSuperAdmin");
  if (admins.length > 0) {
    console.log(`Admin already exists (${admins.length}) - nothing created:`);
    admins.forEach((a) =>
      console.log(`  - ${a.fullname} <${a.email}>${a.isSuperAdmin ? " (super admin)" : ""}`)
    );
    await ensureSuperAdmin();
    return;
  }

  // 3. If the admin email is already registered as a normal user, promote it
  const existing = await User.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    existing.role = "admin";
    existing.isSuperAdmin = true;
    await existing.save();
    console.log(`Promoted existing user <${ADMIN_EMAIL}> to super admin (password unchanged).`);
    return;
  }

  // 4. Otherwise create a new super admin (password is hashed by the User model's pre-save hook)
  await User.create({
    fullname: ADMIN_NAME || "Admin",
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: "admin",
    isSuperAdmin: true,
  });
  console.log(`Super admin created: <${ADMIN_EMAIL}>`);
}

// Make the ADMIN_EMAIL admin the super admin, if there is no super admin yet
async function ensureSuperAdmin() {
  const current = await User.findOne({ isSuperAdmin: true, role: "admin" }).select("email");
  if (current) {
    console.log(`Super admin: <${current.email}>`);
    return;
  }
  const admin = await User.findOne({ email: ADMIN_EMAIL, role: "admin" });
  if (!admin) {
    console.log(`No admin with ADMIN_EMAIL <${ADMIN_EMAIL}> found, so no super admin was set.`);
    return;
  }
  admin.isSuperAdmin = true;
  await admin.save();
  console.log(`Super admin set: <${ADMIN_EMAIL}>`);
}

createAdmin()
  .catch((err) => {
    console.error("Failed to create admin:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
