const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Doctor name is required"], trim: true },
    specialization: { type: String, required: [true, "Specialization is required"] },
    consultationFee: {
      type: Number,
      required: [true, "Consultation fee is required"],
      min: [100, "Fee must be at least 100"],
      max: [5000, "Fee cannot be more than 5000"],
    },
    isAvailable: { type: Boolean, default: true },
    // extra profile fields shown on the doctor cards
    experience: { type: Number, min: 0, default: 0 },
    qualification: { type: String, default: "" },
    languages: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
