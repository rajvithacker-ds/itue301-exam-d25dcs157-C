import { BadgeCheck, Briefcase } from "lucide-react";
import { rupees } from "../utils/helpers";
import DoctorAvatar from "./DoctorAvatar";

function DoctorCard({ doctor, selected, onSelect, onView }) {
  return (
    <div className={"doc-card" + (selected ? " selected" : "") + (!doctor.isAvailable ? " off" : "")}>
      <div className="doc-head">
        <DoctorAvatar name={doctor.name} />
        <div>
          <h4>{doctor.name}</h4>
          <p className="muted small">{doctor.specialization}</p>
        </div>
      </div>
      <div className="doc-info">
        <span><Briefcase size={14} /> {doctor.experience} yrs exp</span>
        <span className={doctor.isAvailable ? "avail" : "unavail"}>
          <BadgeCheck size={14} /> {doctor.isAvailable ? "Available" : "Unavailable"}
        </span>
      </div>
      <div className="doc-foot">
        <span className="doc-fee">{rupees(doctor.consultationFee)}</span>
        <div>
          <button className="btn link sm" onClick={() => onView(doctor)}>Profile</button>
          <button className="btn primary sm" disabled={!doctor.isAvailable} onClick={() => onSelect(doctor._id)}>
            {selected ? "Selected" : "Select"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DoctorCard;
