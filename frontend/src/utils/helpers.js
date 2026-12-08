// small shared helpers and constants

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export const TIME_SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];
export const STATUSES = ["booked", "checked-in", "in-consultation", "completed", "cancelled"];
export const STEPS = ["booked", "checked-in", "in-consultation", "completed"]; // forward order

// colour map for the status pills
export const STATUS_COLORS = {
  booked: "#2563EB",
  "checked-in": "#0D9488",
  "in-consultation": "#EA580C",
  completed: "#16A34A",
  cancelled: "#9CA3AF",
};

// video visits cost 80% of the doctor's fee, rounded to the nearest rupee
export const calcFee = (doctorFee, visitType) => (visitType === "video" ? Math.round(doctorFee * 0.8) : doctorFee);

// "2026-12-10T00:00:00.000Z" -> "10/12/2026"
export function formatDate(value) {
  const d = new Date(value);
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

// today as "YYYY-MM-DD" in local time (for <input type="date">)
export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const initials = (name = "") =>
  name.replace("Dr. ", "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

// doctor photos in /public/images (matched by doctor name)
const DOCTOR_PHOTOS = {
  "Dr. Ananya Mehta": "/images/doc1.jpg",
  "Dr. Rohan Desai": "/images/doc2.jpg",
  "Dr. Kavya Iyer": "/images/doc3.jpg",
  "Dr. Arjun Patel": "/images/doc4.jpg",
  "Dr. Neha Shah": "/images/doc5.jpg",
  "Dr. Vikram Rao": "/images/doc6.jpg",
};
export const doctorPhoto = (name) => DOCTOR_PHOTOS[name] || null;
