import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  ShieldCheck, Video, CalendarCheck, Stethoscope, HeartPulse, Baby, Bone, Ear, Sparkles, Star,
  BadgeCheck, Clock, MapPin, Phone, Mail, ChevronDown, Activity, Users, Award, GraduationCap, Languages,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_URL, rupees } from "../utils/helpers";
import DoctorAvatar from "../components/DoctorAvatar";

const homeFor = (role) => (role === "doctor" ? "/doctor" : role === "admin" ? "/admin" : "/my-appointments");

const SPECIALITIES = [
  { icon: <Stethoscope size={22} />, name: "General Physician", treats: "Fever, cold, infections, BP", from: 400 },
  { icon: <HeartPulse size={22} />, name: "Cardiology", treats: "Chest pain, palpitations, ECG review", from: 1200 },
  { icon: <Sparkles size={22} />, name: "Dermatology", treats: "Acne, hair fall, skin allergies", from: 800 },
  { icon: <Baby size={22} />, name: "Paediatrics", treats: "Child fever, growth, vaccinations", from: 600 },
  { icon: <Bone size={22} />, name: "Orthopaedics", treats: "Back pain, joint pain, sports injury", from: 1000 },
  { icon: <Ear size={22} />, name: "ENT", treats: "Sinus, ear pain, throat infection", from: 700 },
];

const WHY = [
  { icon: <BadgeCheck size={22} />, title: "Verified specialists", text: "Every doctor is registered and reviewed by our medical team." },
  { icon: <CalendarCheck size={22} />, title: "Live slot booking", text: "See open slots in real time. No waiting on hold." },
  { icon: <Video size={22} />, title: "Video at 20% less", text: "Consult from home and save on every video visit." },
  { icon: <Activity size={22} />, title: "Track every step", text: "Booked, checked in, in consultation, completed." },
];

// sample reviews for this demo clinic
const REVIEWS = [
  { name: "Meera J.", text: "Booked a dermatologist in under a minute and the video call started right on time.", tag: "Video consult" },
  { name: "Karan P.", text: "The live slot grid is great. I could see exactly when the cardiologist was free.", tag: "In-clinic visit" },
  { name: "Sneha R.", text: "Getting my son seen by a paediatrician was quick, and I could track the visit status.", tag: "Paediatrics" },
];

const FAQS = [
  { q: "Can I cancel my appointment?", a: "Yes. You can cancel any appointment that is still in the booked stage from My Appointments. The slot is freed for others." },
  { q: "How do video consultations work?", a: "Choose Video consult while booking. You pay 80% of the doctor's fee and join the call at your slot time." },
  { q: "How is the fee calculated?", a: "In-clinic visits cost the doctor's consultation fee. Video visits cost 80% of that, rounded to the nearest rupee." },
  { q: "Can I reschedule?", a: "Cancel the current booking and use Book again on the same card to pick a new date and time with that doctor." },
];

function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  // public doctor list for the "Meet our doctors" section
  useEffect(() => {
    fetch(API_URL + "/doctors")
      .then((res) => res.json())
      .then((data) => setDoctors(data.doctors || []))
      .catch(() => setDoctors([]));
  }, []);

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

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="landing">
      <div className="announce">
        <span><Video size={15} /> Video consultations are now <b>20% off</b></span>
        <span className="hide-sm"><Phone size={14} /> Helpline 1800-200-4455</span>
        <span className="hide-sm emergency-pill">Emergency 24x7</span>
        <button className="btn book-top" onClick={() => scrollTo("login")}><CalendarCheck size={15} /> Book Appointment</button>
      </div>

      {/* ===== Hero + login ===== */}
      <section className="login-page">
        <div className="hero">
          <span className="eyebrow">Multi-speciality clinic · Vadodara</span>
          <h1>Expert care. <span className="accent">On your schedule.</span></h1>
          <p className="hero-tag">Choose MediSlot Vadodara for personal, patient-first care.</p>
          <p className="hero-sub">
            Book verified specialists in under a minute. Visit the clinic or consult over video, and follow every step of your visit.
          </p>
          <div className="row gap hero-cta">
            <button className="btn primary" onClick={() => scrollTo("login")}>Book an appointment</button>
            <button className="btn ghost" onClick={() => scrollTo("doctors")}>Meet our doctors</button>
          </div>

          {/* hero photo with a floating appointment card on top */}
          <div className="preview">
            <img className="hero-photo" src="/images/hero.jpg" alt="Doctor talking with a patient" />
            <div className="preview-card">
              <div className="row between">
                <span className="muted small">Next appointment</span>
                <span className="pill" style={{ color: "#2563EB", background: "#2563EB1A", borderColor: "#2563EB40" }}>
                  <span className="dot" style={{ background: "#2563EB" }} /> booked
                </span>
              </div>
              <div className="row gap preview-doc">
                <DoctorAvatar name="Dr. Rohan Desai" />
                <div>
                  <strong>Dr. Rohan Desai</strong>
                  <p className="muted small">Cardiology · 15 yrs</p>
                </div>
              </div>
              <div className="appt-meta">
                <span><CalendarCheck size={15} /> Thu, 10:30</span>
                <span><Video size={15} /> Video consult</span>
              </div>
              <div className="preview-slots">
                {["09:30", "10:00", "10:30", "11:00"].map((s, i) => (
                  <span key={s} className={i === 2 ? "on" : i === 1 ? "off" : ""}>{s}</span>
                ))}
              </div>
            </div>
            <div className="preview-badge"><ShieldCheck size={16} /> Private &amp; secure</div>
            <div className="preview-badge two"><Star size={16} /> 4.8 patient rating</div>
          </div>
        </div>

        <div className="auth-card" id="login">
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
          <div className="auth-trust">
            <span><ShieldCheck size={14} /> Encrypted login</span>
            <span><Clock size={14} /> Free cancellation</span>
          </div>
        </div>
      </section>

      {/* ===== Trust bar ===== */}
      <section className="trust-bar">
        <div><Users size={20} /><strong>12,000+</strong><span>Consultations</span></div>
        <div><Stethoscope size={20} /><strong>{doctors.length || 6}</strong><span>Specialist doctors</span></div>
        <div><Activity size={20} /><strong>6</strong><span>Specialities</span></div>
        <div><Star size={20} /><strong>4.8 / 5</strong><span>Patient rating</span></div>
        <div><Award size={20} /><strong>10+ years</strong><span>Serving Vadodara</span></div>
      </section>

      {/* ===== Specialities ===== */}
      <section className="section">
        <div className="section-head">
          <span className="eyebrow">Specialities</span>
          <h2>Find the right specialist</h2>
          <p className="muted">From everyday fevers to heart check-ups, our doctors cover the care your family needs.</p>
        </div>
        <div className="spec-grid">
          {SPECIALITIES.map((s) => (
            <div key={s.name} className="spec-card">
              <span className="spec-icon">{s.icon}</span>
              <h4>{s.name}</h4>
              <p className="muted small">{s.treats}</p>
              <span className="spec-from">From {rupees(s.from)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Doctors (from the API) ===== */}
      <section className="section tinted" id="doctors">
        <div className="section-head">
          <span className="eyebrow">Our team</span>
          <h2>Meet our doctors</h2>
          <p className="muted">Experienced specialists you can book online, in clinic or over video.</p>
        </div>
        <div className="team-grid">
          {doctors.map((d) => (
            <div key={d._id} className="team-card">
              <DoctorAvatar name={d.name} size="xl" />
              <h4>{d.name}</h4>
              <p className="team-spec">{d.specialization}</p>
              <ul>
                <li><GraduationCap size={15} /> {d.qualification}</li>
                <li><Award size={15} /> {d.experience} years experience</li>
                <li><Languages size={15} /> {d.languages?.join(", ")}</li>
              </ul>
              <div className="row between team-foot">
                <strong>{rupees(d.consultationFee)}</strong>
                <span className={d.isAvailable ? "avail" : "unavail"}>{d.isAvailable ? "Available" : "On leave"}</span>
              </div>
            </div>
          ))}
          {doctors.length === 0 && <p className="muted">Start the backend to see our doctors here.</p>}
        </div>
      </section>

      {/* ===== Why us + how it works ===== */}
      <section className="section">
        <div className="section-head">
          <span className="eyebrow">Why MediSlot</span>
          <h2>Healthcare without the waiting room stress</h2>
        </div>
        <div className="why-layout">
          <img className="why-photo" src="/images/clinic.jpg" alt="MediSlot clinic" />
          <div className="why-grid">
            {WHY.map((w) => (
              <div key={w.title} className="why-card">
                <span className="spec-icon">{w.icon}</span>
                <h4>{w.title}</h4>
                <p className="muted small">{w.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="steps">
          {["Choose a doctor", "Pick a date and live slot", "Visit the clinic or join on video"].map((t, i) => (
            <div key={t} className="step">
              <span className="step-circle">{i + 1}</span>
              <strong>{t}</strong>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Video consult banner ===== */}
      <section className="video-band">
        <div className="video-inner">
          <div>
            <span className="eyebrow light">Online consultation</span>
            <h2>See a doctor from home, pay 20% less</h2>
            <p>Pick Video consult while booking. Same doctors, same care, no travel and no waiting room.</p>
            <ul>
              <li><BadgeCheck size={18} /> Same verified specialists</li>
              <li><ShieldCheck size={18} /> Private, secure call</li>
              <li><Clock size={18} /> Join at your slot time</li>
            </ul>
            <button className="btn primary" onClick={() => scrollTo("login")}>Book a video consult</button>
          </div>
          <img src="/images/video.jpg" alt="Patient on a video consultation" />
        </div>
      </section>

      {/* ===== Reviews ===== */}
      <section className="section tinted">
        <div className="section-head">
          <span className="eyebrow">Patient stories</span>
          <h2>What patients say</h2>
        </div>
        <div className="review-grid">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="review">
              <div className="stars">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={15} fill="#f59e0b" color="#f59e0b" />)}</div>
              <blockquote>"{r.text}"</blockquote>
              <figcaption><strong>{r.name}</strong> <span className="muted small">· {r.tag}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ===== Clinic info + FAQ ===== */}
      <section className="section info-faq">
        <div className="clinic-info">
          <span className="eyebrow">Visit us</span>
          <h2>MediSlot Clinic</h2>
          <ul>
            <li><MapPin size={18} /> 2nd Floor, Sapphire Plaza, Alkapuri, Vadodara 390007</li>
            <li><Clock size={18} /> Mon to Sat, 9:00 AM to 1:00 PM</li>
            <li><Phone size={18} /> 1800-200-4455</li>
            <li><Mail size={18} /> care@medislot.in</li>
          </ul>
        </div>
        <div className="faq">
          <span className="eyebrow">FAQ</span>
          <h2>Common questions</h2>
          {FAQS.map((f, i) => (
            <div key={f.q} className={"faq-item" + (openFaq === i ? " open" : "")}>
              <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                {f.q} <ChevronDown size={18} />
              </button>
              {openFaq === i && <p className="muted">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
