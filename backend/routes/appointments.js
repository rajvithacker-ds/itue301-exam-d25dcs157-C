const express = require("express");
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");
const appointmentEvents = require("../events/appointmentEvents");

const router = express.Router();
router.use(authGuard); // every appointment route needs a login

// forward-only status order
const NEXT_STATUS = { booked: "checked-in", "checked-in": "in-consultation", "in-consultation": "completed" };

// "2026-12-10" -> Date at midnight UTC (or null)
const toDay = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s || "") ? new Date(s + "T00:00:00.000Z") : null);

// POST /api/v1/appointments  (patient) book an appointment
router.post("/", authorize("patient"), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot } = req.body;
    const visitType = req.body.visitType || "in-person";

    // (a) doctor must exist and be available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(400).json({ success: false, message: "Doctor not found" });
    if (!doctor.isAvailable) return res.status(400).json({ success: false, message: "Doctor is not available" });

    // (b) slot clash: same doctor, same date, same slot, not cancelled
    const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: "cancelled" } });
    if (clash) {
      return res.status(409).json({ success: false, message: `Slot ${timeSlot} is already booked for this doctor` });
    }

    // (c) fee is calculated on the server (client fee is ignored)
    const fee = visitType === "video" ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;

    // (d) unique appointment number, e.g. MS1765183456123482
    const appointmentNo = "MS" + Date.now() + Math.floor(100 + Math.random() * 900);

    // (e) save and reply 201
    const appointment = await Appointment.create({
      appointmentNo, patientId: req.user.id, doctorId, date, timeSlot, visitType, fee,
    });
    res.status(201).json({ success: true, message: "Appointment booked", appointment });

    // background work AFTER the response
    appointmentEvents.emit("appointment-booked", {
      appointmentNo, doctorName: doctor.name, date: date.toISOString().slice(0, 10), timeSlot,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/appointments/my  (patient) own appointments, newest first
router.get("/my", authorize("patient"), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, timeSlot: -1 })
      .populate("doctorId", "name specialization");
    res.json({ success: true, count: appointments.length, appointments });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/appointments/booked-slots?doctorId=..&date=YYYY-MM-DD  (extra: grey out taken slots)
router.get("/booked-slots", async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    const day = toDay(date);
    if (!mongoose.Types.ObjectId.isValid(doctorId || "") || !day) {
      return res.status(400).json({ success: false, message: "Valid doctorId and date are required" });
    }
    const taken = await Appointment.find({ doctorId, date: day, status: { $ne: "cancelled" } }).select("timeSlot");
    res.json({ success: true, bookedSlots: taken.map((a) => a.timeSlot) });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/appointments/queue?date=YYYY-MM-DD  (extra: doctor/admin day queue)
router.get("/queue", authorize("doctor", "admin"), async (req, res, next) => {
  try {
    const day = toDay(req.query.date);
    if (!day) return res.status(400).json({ success: false, message: "Valid date is required" });
    const appointments = await Appointment.find({ date: day })
      .sort({ timeSlot: 1 })
      .populate("doctorId", "name specialization")
      .populate("patientId", "name phone");
    res.json({ success: true, count: appointments.length, appointments });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel  (owner only)
router.patch("/:id/cancel", async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only cancel your own appointments" });
    }
    if (appointment.status !== "booked") {
      return res.status(400).json({ success: false, message: `Cannot cancel an appointment that is ${appointment.status}` });
    }
    appointment.status = "cancelled"; // slot becomes free again
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");
    res.json({ success: true, message: "Appointment cancelled", appointment });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/status  (doctor) move to the next step only
router.patch("/:id/status", authorize("doctor"), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });

    const next = NEXT_STATUS[appointment.status];
    if (!next) {
      return res.status(400).json({ success: false, message: `No next status after ${appointment.status}` });
    }
    // if a status is sent, it must be exactly the next one (no going back, no skipping)
    const wanted = (req.body || {}).status;
    if (wanted && wanted !== next) {
      return res.status(400).json({ success: false, message: `Status can only move from ${appointment.status} to ${next}` });
    }
    appointment.status = next;
    await appointment.save();
    await appointment.populate([
      { path: "doctorId", select: "name specialization" },
      { path: "patientId", select: "name phone" },
    ]);
    res.json({ success: true, message: `Status updated to ${next}`, appointment });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
