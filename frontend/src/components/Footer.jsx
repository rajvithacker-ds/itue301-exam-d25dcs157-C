import { ShieldCheck, Phone, MapPin, Mail } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <span className="brand small"><span className="brand-mark">+</span> MediSlot</span>
          <p className="muted small footer-about">
            Multi-speciality clinic appointments, in clinic or over video. Book, track and manage every visit in one place.
          </p>
          <span className="footer-line"><ShieldCheck size={15} /> Private &amp; secure records</span>
        </div>
        <div>
          <h4>Specialities</h4>
          <p>General Physician</p><p>Cardiology</p><p>Dermatology</p><p>Paediatrics</p><p>Orthopaedics</p><p>ENT</p>
        </div>
        <div>
          <h4>Contact</h4>
          <p className="footer-line"><MapPin size={14} /> Alkapuri, Vadodara</p>
          <p className="footer-line"><Phone size={14} /> 1800-200-4455</p>
          <p className="footer-line"><Mail size={14} /> care@medislot.in</p>
          <p>Mon to Sat, 9 AM to 1 PM</p>
        </div>
        <div>
          <h4>Company</h4>
          <p>About us</p><p>Privacy policy</p><p>Terms of use</p><p>Cancellation policy</p>
        </div>
      </div>
      <div className="footer-bottom">© 2026 MediSlot · Built by Rajvi Thacker (D25DCS157) for ITUE301</div>
    </footer>
  );
}

export default Footer;
