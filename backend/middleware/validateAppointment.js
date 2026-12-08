const mongoose = require("mongoose");
const { TIME_SLOTS } = require("../models/Appointment");

// checks the booking body BEFORE any database call
function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const errors = [];

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) errors.push("doctorId must be a valid id");

  // date must be YYYY-MM-DD, valid, and not in the past
  const day = /^\d{4}-\d{2}-\d{2}$/.test(date || "") ? new Date(date + "T00:00:00.000Z") : null;
  if (!day || isNaN(day)) {
    errors.push("date must be a valid date (YYYY-MM-DD)");
  } else {
    const now = new Date();
    const todayUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    if (day < todayUTC) errors.push("date cannot be in the past");
  }

  if (!TIME_SLOTS.includes(timeSlot)) errors.push("timeSlot must be one of " + TIME_SLOTS.join(", "));
  if (visitType !== undefined && !["in-person", "video"].includes(visitType)) {
    errors.push("visitType must be in-person or video");
  }

  if (errors.length) return res.status(400).json({ success: false, message: errors.join("; "), errors });
  req.body.date = day; // pass the clean midnight-UTC date on
  next();
}

module.exports = validateAppointment;
