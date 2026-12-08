import { Phone } from "lucide-react";

// emergency tab on the left + call button on the right (both real phone links)
function FloatingContact() {
  return (
    <>
      <a href="tel:18002004455" className="emergency-tab" title="Emergency 24x7">EMERGENCY</a>
      <a href="tel:18002004455" className="call-fab"><Phone size={18} /> Call us</a>
    </>
  );
}

export default FloatingContact;
