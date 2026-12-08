const express = require("express");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

// GET /api/v1/admin/stats  (extra: admin overview)
router.get("/stats", authGuard, authorize("admin"), async (req, res, next) => {
  try {
    const [patients, doctors, availableDoctors, totalAppointments, byStatus] = await Promise.all([
      User.countDocuments({ role: "patient" }),
      Doctor.countDocuments(),
      Doctor.countDocuments({ isAvailable: true }),
      Appointment.countDocuments(),
      Appointment.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);
    const statusCounts = {};
    byStatus.forEach((s) => (statusCounts[s._id] = s.count));
    res.json({ success: true, stats: { patients, doctors, availableDoctors, totalAppointments, statusCounts } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
