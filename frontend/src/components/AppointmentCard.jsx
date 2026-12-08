import { Video, Building2, Clock, CalendarDays, RotateCcw } from "lucide-react";
import StatusPill from "./StatusPill";
import ProgressTracker from "./ProgressTracker";
import { formatDate, rupees } from "../utils/helpers";

// presentational only: shows data from props, never calls the API
function AppointmentCard({ appointmentNo, doctorName, specialization, date, timeSlot, visitType, status, fee, onCancel, onRebook }) {
  return (
    <article className="appt-card">
      <div className="appt-top">
        <span className="appt-no">#{appointmentNo}</span>
        <div className="appt-tags">
          {visitType === "video" && <span className="tag-video"><Video size={13} /> VIDEO</span>}
          <StatusPill status={status} />
        </div>
      </div>

      <h3>{doctorName}</h3>
      {specialization && <p className="muted small">{specialization}</p>}

      <div className="appt-meta">
        <span><CalendarDays size={15} /> {formatDate(date)}</span>
        <span><Clock size={15} /> {timeSlot}</span>
        <span>{visitType === "video" ? <Video size={15} /> : <Building2 size={15} />} {visitType}</span>
      </div>

      <ProgressTracker status={status} />

      <div className="appt-bottom">
        <span className="appt-fee">{rupees(fee)}</span>
        <div className="appt-actions">
          {onRebook && (
            <button className="btn ghost sm" onClick={onRebook}><RotateCcw size={14} /> Book again</button>
          )}
          {status === "booked" && (
            <button className="btn danger sm" onClick={() => onCancel(appointmentNo)}>Cancel</button>
          )}
        </div>
      </div>
    </article>
  );
}

export default AppointmentCard;
