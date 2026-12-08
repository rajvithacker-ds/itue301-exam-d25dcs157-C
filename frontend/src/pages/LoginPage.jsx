import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ShieldCheck, Video, CalendarCheck, Stethoscope, HeartPulse, Baby, Bone, Ear, Sparkles, Droplets, Moon, Footprints } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../utils/helpers";

const homeFor = (role) => (role === "doctor" ? "/doctor" : role === "admin" ? "/admin" : "/my-appointments");

const SPECIALITIES = [
  { icon: <Stethoscope size={16} />, name: "General Physician" },
  { icon: <HeartPulse size={16} />, name: "Cardiology" },
  { icon: <Sparkles size={16} />, name: "Dermatology" },
  { icon: <Baby size={16} />, name: "Paediatrics" },
  { icon: <Bone size={16} />, name: "Orthopaedics" },
  { icon: <Ear size={16} />, name: "ENT" },
];

const TIPS = [
  { icon: <Droplets size={18} />, text: "Drink 8 glasses of water a day" },
  { icon: <Moon size={18} />, text: "Sleep 7 to 8 hours every night" },
  { icon: <Footprints size={18} />, text: "Walk 30 minutes, 5 days a week" },
];

function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to={homeFor(role)} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const post = async (path, body) => {
    const res = await fetch(API_URL + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Something went wrong");
    return data;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") await post("/auth/register", form); // then log in straight away
      const data = await post("/auth/login", { email: form.email, password: form.password });
      login(data.user, data.token);
      navigate(homeFor(data.user.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <section className="hero">
        <span className="eyebrow">Multi-speciality clinic · Vadodara</span>
        <h1>Care that fits <span className="accent">your schedule.</span></h1>
        <p className="hero-sub">
          Book a verified specialist in under a minute. Visit the clinic or consult over video and pay 20% less.
        </p>

        <div className="hero-stats">
          <div><strong>6+</strong><span>Specialities</span></div>
          <div><strong>12k+</strong><span>Consultations</span></div>
          <div><strong>4.8/5</strong><span>Patient rating</span></div>
        </div>

        <div className="chips">
          {SPECIALITIES.map((s) => <span key={s.name} className="chip">{s.icon} {s.name}</span>)}
        </div>

        <div className="how">
          <div><CalendarCheck size={20} /><strong>Pick a slot</strong><span>Live availability, no calls needed</span></div>
          <div><Video size={20} /><strong>Clinic or video</strong><span>Video visits cost 20% less</span></div>
          <div><ShieldCheck size={20} /><strong>Track it</strong><span>Follow every step of your visit</span></div>
        </div>

        <div className="tips">
          <span className="muted small">Daily wellness</span>
          {TIPS.map((t) => <span key={t.text} className="tip">{t.icon} {t.text}</span>)}
        </div>
      </section>

      <section className="auth-card">
        <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
        <p className="muted">{mode === "login" ? "Log in to book and track your visits." : "It takes less than a minute."}</p>

        <form onSubmit={handleSubmit} className="form">
          {mode === "register" && (
            <>
              <label>Full name<input name="name" value={form.name} onChange={handleChange} placeholder="Priya Sharma" required /></label>
              <label>Phone<input name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit mobile number" required /></label>
            </>
          )}
          <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" required /></label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn primary block" disabled={loading}>
            {loading ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <p className="switch">
          {mode === "login" ? "New patient?" : "Already registered?"}{" "}
          <button className="btn link" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </p>
      </section>
    </div>
  );
}

export default LoginPage;
