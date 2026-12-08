import { ShieldCheck, Phone } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span className="brand small"><span className="brand-mark">+</span> MediSlot</span>
        <span><ShieldCheck size={15} /> Private &amp; secure records</span>
        <span><Phone size={15} /> 1800-200-4455 (9 AM to 6 PM)</span>
        <span className="muted">© 2026 Rajvi Thacker · D25DCS157</span>
      </div>
    </footer>
  );
}

export default Footer;
