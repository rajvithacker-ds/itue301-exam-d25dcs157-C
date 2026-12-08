const mongoose = require("mongoose");

const TIME_SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];
const STATUSES = ["booked", "checked-in", "in-consultation", "completed", "cancelled"];

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: { type: String, required: true, unique: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    date: { type: Date, required: true }, // stored at midnight UTC
    timeSlot: { type: String, enum: TIME_SLOTS, required: true },
    visitType: { type: String, enum: ["in-person", "video"], default: "in-person" },
    fee: { type: Number, min: 0 },
    status: { type: String, enum: STATUSES, default: "booked" },
  },
  { timestamps: true }
);

// fast clash check and fast "my appointments" query
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
appointmentSchema.index({ patientId: 1, date: -1 });

const Appointment = mongoose.model("Appointment", appointmentSchema);

module.exports = Appointment;
module.exports.TIME_SLOTS = TIME_SLOTS;
module.exports.STATUSES = STATUSES;
