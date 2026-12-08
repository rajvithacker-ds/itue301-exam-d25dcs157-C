import { X, GraduationCap, Languages, Briefcase, Video } from "lucide-react";
import { rupees, calcFee } from "../utils/helpers";
import DoctorAvatar from "./DoctorAvatar";

// side panel with the doctor's profile
function DoctorDrawer({ doctor, onClose, onSelect }) {
  if (!doctor) return null;
  return (
    <div className="overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn close" onClick={onClose}><X size={20} /></button>
        <DoctorAvatar name={doctor.name} size="xl" />
        <h2>{doctor.name}</h2>
        <p className="muted">{doctor.specialization}</p>

        <ul className="drawer-list">
          <li><GraduationCap size={18} /> {doctor.qualification || "Qualified specialist"}</li>
          <li><Briefcase size={18} /> {doctor.experience} years of experience</li>
          <li><Languages size={18} /> {doctor.languages?.join(", ") || "English"}</li>
          <li><Video size={18} /> Video consult: {rupees(calcFee(doctor.consultationFee, "video"))}</li>
        </ul>

        <div className="drawer-fee">
          <span className="muted small">In-clinic consultation</span>
          <strong>{rupees(doctor.consultationFee)}</strong>
        </div>

        <button
          className="btn primary block"
          disabled={!doctor.isAvailable}
          onClick={() => { onSelect(doctor._id); onClose(); }}
        >
          {doctor.isAvailable ? "Book with this doctor" : "Currently unavailable"}
        </button>
      </aside>
    </div>
  );
}

export default DoctorDrawer;
