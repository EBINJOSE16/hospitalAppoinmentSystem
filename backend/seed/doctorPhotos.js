// Sets a realistic stock photo for each sample doctor.
// Usage (from the backend folder): npm run seed:photos
// Photos are free-licence images from Unsplash (https://unsplash.com/license),
// shown straight from Unsplash's image server, so nothing is stored here.
// Doctors not in the list (for example ones an admin added) are left alone.

const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: path.join(__dirname, "..", "config", "config.env"), quiet: true });

const Doctor = require("../models/Doctor");
const databaseConnection = require("../config/databaseConnection");

// square, face-centred crop from Unsplash's image CDN.
// "zoom:" photos are wide shots, cropped closer around the face.
const unsplash = (id) =>
  id.startsWith("zoom:")
    ? `https://images.unsplash.com/photo-${id.slice(5)}?w=600&h=600&fit=facearea&facepad=3.5&q=80`
    : `https://images.unsplash.com/photo-${id}?w=600&h=600&fit=crop&crop=faces&q=80`;

const PHOTOS = {
  "Sanjay Pillai": "1637059824899-a441006a6875",
  "Anjali Thomas": "1659353888906-adb3e0041693",
  "Vivek Iyer": "1622253692010-333f2da6031d",
  "Sneha Joseph": "1757125736482-328a3cdd9743",
  "Nikhil Das": "1712215544003-af10130f8eb3",
  "Priya Raman": "1758691462651-611d730c5272",
  "Aditya Kumar": "zoom:1645066928295-2506defde470",
  "Lakshmi Suresh": "1559839734-2b71ea197ec2",
  "Faisal Rahman": "1758691463582-11aea602cd4a",
  "Divya Mohan": "1673865641073-4479f93a7776",
  "Arjun Menon": "1612349317150-e413f6a5b16d",
  "Kavya Nair": "1623854767648-e7bb8009f0db",
  "Rahul Varma": "1678940805950-73f2127f9d4e",
  "Meera Krishnan": "1678695972687-033fa0bdbac9",
};

async function run() {
  await databaseConnection({ quiet: true });

  let updated = 0;
  for (const [name, id] of Object.entries(PHOTOS)) {
    const doctor = await Doctor.findOne({ name });
    if (!doctor) continue;
    doctor.photo = unsplash(id);
    await doctor.save();
    updated++;
    console.log(`  ${doctor.department.padEnd(18)} Dr. ${name}`);
  }

  console.log(`Photos set for ${updated} doctors.`);
}

run()
  .catch((err) => {
    console.error("Failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
