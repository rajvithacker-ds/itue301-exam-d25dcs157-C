import { CheckCircle2, CalendarDays, Clock, Video, Building2, Download } from "lucide-react";
import { formatDate, rupees } from "../utils/helpers";

// QR-style pattern made from the appointment number (just CSS squares)
function QrPattern({ text }) {
  const cells = [];
  for (let i = 0; i < 81; i++) {
    const code = text.charCodeAt(i % text.length) + i * 7;
    cells.push(code % 3 === 0 || code % 5 === 0);
  }
  return (
    <div className="qr">
      {cells.map((on, i) => <span key={i} className={on ? "on" : ""} />)}
    </div>
  );
}

function AppointmentPass({ appointment, doctor, onViewAll, onBookAnother }) {
  return (
    <div className="pass-wrap">
      <CheckCircle2 className="success-tick" size={56} />
      <h2>Appointment confirmed</h2>
      <p className="muted">Show this pass at the reception desk or join the video call on time.</p>

      <div className="pass">
        <div className="pass-left">
          <span className="pass-brand">MediSlot Clinic · Appointment Pass</span>
          <span className="muted small">Appointment No.</span>
          <strong className="pass-no">{appointment.appointmentNo}</strong>
          <h3>{doctor?.name}</h3>
          <p className="muted small">{doctor?.specialization}</p>
          <div className="appt-meta">
            <span><CalendarDays size={15} /> {formatDate(appointment.date)}</span>
            <span><Clock size={15} /> {appointment.timeSlot}</span>
            <span>{appointment.visitType === "video" ? <Video size={15} /> : <Building2 size={15} />} {appointment.visitType}</span>
          </div>
          <p className="pass-fee">Paid at clinic: <strong>{rupees(appointment.fee)}</strong></p>
        </div>
        <div className="pass-right">
          <QrPattern text={appointment.appointmentNo} />
          <span className="muted small">Scan at check-in</span>
        </div>
      </div>

      <div className="row gap center">
        {/* opens the browser print window; choose "Save as PDF" to download */}
        <button className="btn primary" onClick={() => window.print()}><Download size={16} /> Download pass (PDF)</button>
        <button className="btn ghost" onClick={onViewAll}>View my appointments</button>
        <button className="btn ghost" onClick={onBookAnother}>Book another</button>
      </div>
    </div>
  );
}

export default AppointmentPass;
