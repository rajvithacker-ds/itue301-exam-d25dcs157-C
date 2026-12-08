// run once: node seed.js   (adds sample doctors + demo logins)
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Doctor = require("./models/Doctor");
const User = require("./models/User");

const doctors = [
  { name: "Dr. Ananya Mehta", specialization: "General Physician", consultationFee: 400, experience: 9, qualification: "MBBS, MD (Medicine)", languages: ["English", "Hindi", "Gujarati"] },
  { name: "Dr. Rohan Desai", specialization: "Cardiology", consultationFee: 1200, experience: 15, qualification: "MBBS, MD, DM (Cardiology)", languages: ["English", "Hindi"] },
  { name: "Dr. Kavya Iyer", specialization: "Dermatology", consultationFee: 800, experience: 7, qualification: "MBBS, MD (Dermatology)", languages: ["English", "Tamil", "Hindi"] },
  { name: "Dr. Arjun Patel", specialization: "Paediatrics", consultationFee: 600, experience: 11, qualification: "MBBS, MD (Paediatrics)", languages: ["English", "Gujarati"] },
  { name: "Dr. Neha Shah", specialization: "Orthopaedics", consultationFee: 1000, experience: 13, qualification: "MBBS, MS (Ortho)", languages: ["English", "Hindi", "Gujarati"], isAvailable: false },
  { name: "Dr. Vikram Rao", specialization: "ENT", consultationFee: 700, experience: 10, qualification: "MBBS, MS (ENT)", languages: ["English", "Kannada", "Hindi"] },
];

const demoUsers = [
  { name: "Dr. Ananya Mehta", email: "doctor@medislot.com", phone: "9876500001", role: "doctor" },
  { name: "Clinic Admin", email: "admin@medislot.com", phone: "9876500002", role: "admin" },
  { name: "Priya Sharma", email: "patient@medislot.com", phone: "9876500003", role: "patient" },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany(doctors);
  console.log(`Added ${doctors.length} doctors (1 unavailable)`);

  const password = await bcrypt.hash("password123", 10);
  for (const u of demoUsers) {
    await User.updateOne({ email: u.email }, { $set: { ...u, password } }, { upsert: true });
  }
  console.log("Demo logins (password: password123): doctor@medislot.com, admin@medislot.com, patient@medislot.com");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
