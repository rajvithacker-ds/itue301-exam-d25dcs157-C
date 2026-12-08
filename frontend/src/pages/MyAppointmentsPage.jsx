import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarClock, CheckCircle2, XCircle, CalendarPlus, Clock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AppointmentCard from "../components/AppointmentCard";
import StatTile from "../components/StatTile";
import Toast from "../components/Toast";
import { STATUSES, formatDate, todayISO } from "../utils/helpers";

function MyAppointmentsPage() {
  const { user, authFetch } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [visitFilter, setVisitFilter] = useState("All");
  const [toast, setToast] = useState(null);

  // load my appointments when the page opens
  useEffect(() => {
    authFetch("/appointments/my")
      .then((data) => setAppointments(data.appointments))
      .catch((err) => {
        if (err.status !== 401) setError("Unable to load your appointments. Please try again."); // 401 -> authFetch logs out
      })
      .finally(() => setLoading(false));
  }, []);

  // both filters work together on the fetched array (no new request)
  const shown = appointments.filter(
    (a) => (statusFilter === "All" || a.status === statusFilter) && (visitFilter === "All" || a.visitType === visitFilter)
  );

  // numbers for the stat tiles
  const today = todayISO();
  const upcoming = appointments.filter(
    (a) => ["booked", "checked-in", "in-consultation"].includes(a.status) && a.date.slice(0, 10) >= today
  );
  const completed = appointments.filter((a) => a.status === "completed").length;
  const cancelled = appointments.filter((a) => a.status === "cancelled").length;
  const next = [...upcoming].sort((a, b) => (a.date + a.timeSlot).localeCompare(b.date + b.timeSlot))[0];

  // cancel: update only that appointment from the server response
  const handleCancel = async (appointmentNo) => {
    const appt = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!appt || !window.confirm(`Cancel appointment #${appointmentNo}?`)) return;
    try {
      const data = await authFetch(`/appointments/${appt._id}/cancel`, { method: "PATCH" });
      setAppointments((prev) => prev.map((a) => (a._id === appt._id ? data.appointment : a)));
      setToast({ type: "success", text: "Appointment cancelled" });
    } catch (err) {
      setToast({ type: "error", text: err.message });
    }
  };

  return (
    <div className="page">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="page-head">
        <div>
          <h1>Hello, {user?.name?.split(" ")[0]}</h1>
          <p className="muted">Track your visits, cancel if plans change, or book again in one tap.</p>
        </div>
        <Link to="/book" className="btn primary"><CalendarPlus size={17} /> Book appointment</Link>
      </div>

      <div className="stats-row">
        <StatTile icon={<CalendarClock size={20} />} label="Upcoming" value={upcoming.length} tone="blue" />
        <StatTile icon={<CheckCircle2 size={20} />} label="Completed" value={completed} tone="green" />
        <StatTile icon={<XCircle size={20} />} label="Cancelled" value={cancelled} tone="grey" />
      </div>

      {next && (
        <div className="next-card">
          <Clock size={22} />
          <div>
            <span className="muted small">Your next visit</span>
            <strong>{next.doctorId?.name} · {formatDate(next.date)} at {next.timeSlot}</strong>
          </div>
          <span className="next-type">{next.visitType === "video" ? "Video consult" : "In-clinic"}</span>
        </div>
      )}

      <div className="filters">
        <label>
          Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>
          Visit type
          <select value={visitFilter} onChange={(e) => setVisitFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </label>
        <span className="muted small">Showing {shown.length} of {appointments.length}</span>
      </div>

      {loading && (
        <div className="appt-grid">{[1, 2, 3].map((i) => <div key={i} className="skeleton appt-skel" />)}</div>
      )}

      {!loading && error && <p className="form-error big">{error}</p>}

      {!loading && !error && appointments.length === 0 && (
        <div className="empty">
          <CalendarPlus size={40} />
          <h3>No appointments yet</h3>
          <p className="muted">Book your first visit with one of our specialists.</p>
          <Link to="/book" className="btn primary">Find a doctor</Link>
        </div>
      )}

      {!loading && !error && appointments.length > 0 && (
        <div className="appt-grid">
          {shown.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name || "Doctor"}
              specialization={a.doctorId?.specialization}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
              onRebook={() => navigate(`/book?doctor=${a.doctorId?._id}`)}
            />
          ))}
          {shown.length === 0 && <p className="muted">No appointments match these filters.</p>}
        </div>
      )}
    </div>
  );
}

export default MyAppointmentsPage;
