import { useEffect, useState } from "react";
import { Users, Hourglass, CheckCircle2, ArrowRight, Video } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import StatusPill from "../components/StatusPill";
import StatTile from "../components/StatTile";
import Toast from "../components/Toast";
import { todayISO, formatDate } from "../utils/helpers";

const NEXT_STATUS = { booked: "checked-in", "checked-in": "in-consultation", "in-consultation": "completed" };

function DoctorPanel() {
  const { user, authFetch } = useAuth();
  const [date, setDate] = useState(todayISO());
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [cacheStatus, setCacheStatus] = useState("");
  const [toast, setToast] = useState(null);

  // day queue
  useEffect(() => {
    setLoading(true);
    setError("");
    authFetch(`/appointments/queue?date=${date}`)
      .then((data) => setQueue(data.appointments))
      .catch(() => setError("Unable to load the queue."))
      .finally(() => setLoading(false));
  }, [date]);

  const loadDoctors = () =>
    authFetch("/doctors").then((data) => {
      setDoctors(data.doctors);
      setCacheStatus(data.cacheStatus);
    });

  useEffect(() => {
    loadDoctors().catch(() => {});
  }, []);

  // move one appointment to the next status
  const advance = async (appt) => {
    try {
      const data = await authFetch(`/appointments/${appt._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: NEXT_STATUS[appt.status] }),
      });
      setQueue((prev) => prev.map((a) => (a._id === appt._id ? data.appointment : a)));
      setToast({ type: "success", text: data.message });
    } catch (err) {
      setToast({ type: "error", text: err.message });
    }
  };

  // toggle a doctor's availability (backend clears the cache)
  const toggle = async (doc) => {
    try {
      const data = await authFetch(`/doctors/${doc._id}`, { method: "PATCH" });
      setToast({ type: "success", text: data.message });
      await loadDoctors();
    } catch (err) {
      setToast({ type: "error", text: err.message });
    }
  };

  const waiting = queue.filter((a) => ["booked", "checked-in", "in-consultation"].includes(a.status)).length;
  const done = queue.filter((a) => a.status === "completed").length;

  return (
    <div className="page">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="page-head">
        <div>
          <h1>Doctor Panel</h1>
          <p className="muted">Welcome, {user?.name}. Update visit status as patients move through the clinic.</p>
        </div>
        <label className="field inline">
          Queue date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>

      <div className="stats-row">
        <StatTile icon={<Users size={20} />} label={`Appointments on ${formatDate(date + "T00:00:00Z")}`} value={queue.length} tone="blue" />
        <StatTile icon={<Hourglass size={20} />} label="Waiting / in progress" value={waiting} tone="orange" />
        <StatTile icon={<CheckCircle2 size={20} />} label="Completed" value={done} tone="green" />
      </div>

      <section className="panel">
        <h3>Status update queue</h3>
        {loading && <div className="skeleton row-skel" />}
        {error && <p className="form-error">{error}</p>}
        {!loading && !error && queue.length === 0 && <p className="muted">No appointments for this date.</p>}
        {!loading && queue.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Time</th><th>Patient</th><th>Doctor</th><th>Visit</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {queue.map((a) => (
                  <tr key={a._id}>
                    <td><strong>{a.timeSlot}</strong></td>
                    <td>{a.patientId?.name}<br /><small className="muted">#{a.appointmentNo}</small></td>
                    <td>{a.doctorId?.name}</td>
                    <td>{a.visitType === "video" ? <span className="tag-video"><Video size={12} /> VIDEO</span> : "in-person"}</td>
                    <td><StatusPill status={a.status} /></td>
                    <td>
                      {NEXT_STATUS[a.status] && (
                        <button className="btn primary sm" onClick={() => advance(a)}>
                          {NEXT_STATUS[a.status]} <ArrowRight size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="row between">
          <h3>Doctor availability</h3>
          {cacheStatus && <span className={"cache-badge " + cacheStatus.toLowerCase()}>X-Cache: {cacheStatus}</span>}
        </div>
        <div className="avail-list">
          {doctors.map((d) => (
            <div key={d._id} className="avail-row">
              <div>
                <strong>{d.name}</strong>
                <span className="muted small"> · {d.specialization}</span>
              </div>
              <button className={"switch-btn" + (d.isAvailable ? " on" : "")} onClick={() => toggle(d)}>
                <span className="knob" />
                {d.isAvailable ? "Available" : "Unavailable"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DoctorPanel;
