const express = require("express");
const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const { cache, DOCTORS_KEY } = require("../utils/cache");

const router = express.Router();

// GET /api/v1/doctors  (public, cached for 60 s)
router.get("/", async (req, res, next) => {
  try {
    const cached = cache.get(DOCTORS_KEY);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.json({ success: true, count: cached.length, doctors: cached });
    }
    const doctors = await Doctor.find().sort({ specialization: 1, name: 1 }).lean();
    cache.set(DOCTORS_KEY, doctors);
    res.set("X-Cache", "MISS");
    res.json({ success: true, count: doctors.length, doctors });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/doctors/:id  (doctor only) toggles isAvailable
router.patch("/:id", authGuard, authorize("doctor", "admin"), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found" });

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del(DOCTORS_KEY); // next GET will be a MISS with fresh data
    res.json({ success: true, message: `Doctor is now ${doctor.isAvailable ? "available" : "unavailable"}`, doctor });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
