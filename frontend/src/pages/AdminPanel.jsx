import { useEffect, useState } from "react";
import { Users, Stethoscope, CalendarRange, BadgeCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import StatTile from "../components/StatTile";
import { STATUSES, STATUS_COLORS } from "../utils/helpers";

function AdminPanel() {
  const { authFetch } = useAuth();
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    authFetch("/admin/stats").then((d) => setStats(d.stats)).catch(() => setError("Unable to load clinic stats."));
    authFetch("/doctors").then((d) => setDoctors(d.doctors)).catch(() => {});
  }, []);

  if (error) return <div className="page"><p className="form-error big">{error}</p></div>;
  if (!stats) return <div className="page-loader"><div className="spinner" /><p>Loading clinic overview…</p></div>;

  const total = stats.totalAppointments || 1;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Clinic overview</h1>
          <p className="muted">A quick look at patients, doctors and appointments.</p>
        </div>
      </div>

      <div className="stats-row four">
        <StatTile icon={<CalendarRange size={20} />} label="Total appointments" value={stats.totalAppointments} tone="blue" />
        <StatTile icon={<Users size={20} />} label="Patients" value={stats.patients} tone="teal" />
        <StatTile icon={<Stethoscope size={20} />} label="Doctors" value={stats.doctors} tone="orange" />
        <StatTile icon={<BadgeCheck size={20} />} label="Available today" value={stats.availableDoctors} tone="green" />
      </div>

      <div className="two-col">
        <section className="panel">
          <h3>Appointments by status</h3>
          {STATUSES.map((s) => {
            const count = stats.statusCounts[s] || 0;
            return (
              <div key={s} className="bar-row">
                <span>{s}</span>
                <div className="bar"><span style={{ width: (count / total) * 100 + "%", background: STATUS_COLORS[s] }} /></div>
                <strong>{count}</strong>
              </div>
            );
          })}
        </section>

        <section className="panel">
          <h3>Doctor availability</h3>
          <div className="avail-list">
            {doctors.map((d) => (
              <div key={d._id} className="avail-row">
                <div><strong>{d.name}</strong><span className="muted small"> · {d.specialization}</span></div>
                <span className={d.isAvailable ? "avail" : "unavail"}>{d.isAvailable ? "Available" : "Unavailable"}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminPanel;
