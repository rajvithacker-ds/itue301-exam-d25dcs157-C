import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, Video, Building2, ArrowLeft, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import DoctorCard from "../components/DoctorCard";
import DoctorDrawer from "../components/DoctorDrawer";
import StepIndicator from "../components/StepIndicator";
import SlotGrid from "../components/SlotGrid";
import AppointmentPass from "../components/AppointmentPass";
import { calcFee, formatDate, rupees, todayISO } from "../utils/helpers";

function BookAppointmentPage() {
  const { authFetch } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [step, setStep] = useState(0);

  // controlled form inputs
  const [doctorId, setDoctorId] = useState(params.get("doctor") || "");
  const [date, setDate] = useState(todayISO());
  const [timeSlot, setTimeSlot] = useState("");
  const [visitType, setVisitType] = useState("in-person");

  const [search, setSearch] = useState("");
  const [speciality, setSpeciality] = useState("All");
  const [viewDoctor, setViewDoctor] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState(null); // the saved appointment

  // load doctors once
  useEffect(() => {
    authFetch("/doctors")
      .then((data) => setDoctors(data.doctors))
      .catch(() => setError("Unable to load doctors. Please try again."))
      .finally(() => setLoadingDoctors(false));
  }, []);

  // whenever doctor or date changes, fetch the slots already taken
  useEffect(() => {
    if (!doctorId || !date) return;
    authFetch(`/appointments/booked-slots?doctorId=${doctorId}&date=${date}`)
      .then((data) => setBookedSlots(data.bookedSlots))
      .catch(() => setBookedSlots([]));
  }, [doctorId, date]);

  // derived values (calculated during render, not stored in state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor ? calcFee(selectedDoctor.consultationFee, visitType) : 0;
  const specialities = ["All", ...new Set(doctors.map((d) => d.specialization))];
  const shownDoctors = doctors.filter(
    (d) =>
      (speciality === "All" || d.specialization === speciality) &&
      (d.name + d.specialization).toLowerCase().includes(search.toLowerCase())
  );

  const chooseDoctor = (id) => {
    setDoctorId(id);
    setTimeSlot("");
  };

  const handleBook = async () => {
    setError("");
    setSubmitting(true);
    try {
      const data = await authFetch("/appointments", {
        method: "POST",
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }), // fee is calculated by the server
      });
      setBooked(data.appointment);
    } catch (err) {
      setError(err.message); // e.g. "Slot 10:00 is already booked for this doctor"
      if (err.status === 409) setBookedSlots((prev) => [...prev, timeSlot]);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setBooked(null);
    setStep(0);
    setTimeSlot("");
    setDoctorId("");
  };

  if (booked) {
    return (
      <AppointmentPass
        appointment={booked}
        doctor={selectedDoctor}
        onViewAll={() => navigate("/my-appointments")}
        onBookAnother={reset}
      />
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Book an appointment</h1>
          <p className="muted">Choose a doctor, pick a slot and confirm. It takes under a minute.</p>
        </div>
      </div>

      <StepIndicator steps={["Choose doctor", "Date & time", "Confirm"]} current={step} />

      <div className="book-layout">
        <section className="panel">
          {step === 0 && (
            <>
              {error && <p className="form-error">{error}</p>}
              <div className="toolbar">
                <div className="search">
                  <Search size={17} />
                  <input placeholder="Search doctor or speciality" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <select value={doctorId} onChange={(e) => chooseDoctor(e.target.value)}>
                  <option value="">Select a doctor</option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                      {d.name} ({d.specialization}){!d.isAvailable ? " - unavailable" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="chips">
                {specialities.map((s) => (
                  <button key={s} className={"chip" + (speciality === s ? " active" : "")} onClick={() => setSpeciality(s)}>{s}</button>
                ))}
              </div>
              {loadingDoctors ? (
                <div className="doc-grid">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton doc-skel" />)}</div>
              ) : (
                <div className="doc-grid">
                  {shownDoctors.map((d) => (
                    <DoctorCard key={d._id} doctor={d} selected={d._id === doctorId} onSelect={chooseDoctor} onView={setViewDoctor} />
                  ))}
                  {shownDoctors.length === 0 && <p className="muted">No doctors match your search.</p>}
                </div>
              )}
            </>
          )}

          {step === 1 && (
            <>
              <label className="field">
                Appointment date
                <input type="date" value={date} min={todayISO()} onChange={(e) => { setDate(e.target.value); setTimeSlot(""); }} />
              </label>
              <p className="label">Available time slots</p>
              <SlotGrid value={timeSlot} onChange={setTimeSlot} bookedSlots={bookedSlots} />
              <p className="muted small">Greyed out slots are already booked for {selectedDoctor?.name}.</p>
            </>
          )}

          {step === 2 && (
            <>
              <p className="label">How would you like to consult?</p>
              <div className="visit-options">
                <label className={"visit" + (visitType === "in-person" ? " active" : "")}>
                  <input type="radio" name="visitType" value="in-person" checked={visitType === "in-person"} onChange={(e) => setVisitType(e.target.value)} />
                  <Building2 size={22} />
                  <strong>In-clinic visit</strong>
                  <span className="muted small">Meet the doctor at the clinic</span>
                </label>
                <label className={"visit" + (visitType === "video" ? " active" : "")}>
                  <input type="radio" name="visitType" value="video" checked={visitType === "video"} onChange={(e) => setVisitType(e.target.value)} />
                  <Video size={22} />
                  <strong>Video consult <span className="save">Save 20%</span></strong>
                  <span className="muted small">Consult from home on video</span>
                </label>
              </div>
              {error && <p className="form-error">{error}</p>}
            </>
          )}

          <div className="step-nav">
            {step > 0 ? (
              <button className="btn ghost" onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> Back</button>
            ) : <span />}
            {step < 2 ? (
              <button className="btn primary" disabled={step === 0 ? !selectedDoctor : !timeSlot} onClick={() => setStep(step + 1)}>
                Continue <ArrowRight size={16} />
              </button>
            ) : (
              <button className="btn primary" disabled={submitting} onClick={handleBook}>
                {submitting ? "Booking…" : "Confirm booking"}
              </button>
            )}
          </div>
        </section>

        <aside className="summary">
          <h3>Booking summary</h3>
          <dl>
            <dt>Doctor</dt><dd>{selectedDoctor ? selectedDoctor.name : "Not selected"}</dd>
            <dt>Speciality</dt><dd>{selectedDoctor?.specialization || "-"}</dd>
            <dt>Date</dt><dd>{date ? formatDate(date + "T00:00:00Z") : "-"}</dd>
            <dt>Time</dt><dd>{timeSlot || "-"}</dd>
            <dt>Visit</dt><dd>{visitType === "video" ? "Video consult" : "In-clinic"}</dd>
          </dl>
          <div className="fee-box">
            <span>Payable fee</span>
            <div>
              {selectedDoctor && visitType === "video" && <s className="muted">{rupees(selectedDoctor.consultationFee)}</s>}
              <strong>{rupees(payableFee)}</strong>
            </div>
          </div>
          <p className="muted small">Pay at the clinic or before your video call. Free cancellation until check-in.</p>
        </aside>
      </div>

      <DoctorDrawer doctor={viewDoctor} onClose={() => setViewDoctor(null)} onSelect={chooseDoctor} />
    </div>
  );
}

export default BookAppointmentPage;
