import { TIME_SLOTS } from "../utils/helpers";

// 8 slot buttons; booked ones are greyed out
function SlotGrid({ value, onChange, bookedSlots = [], disabled }) {
  return (
    <div className="slot-grid">
      {TIME_SLOTS.map((slot) => {
        const taken = bookedSlots.includes(slot);
        return (
          <button
            type="button"
            key={slot}
            className={"slot" + (value === slot ? " active" : "") + (taken ? " taken" : "")}
            disabled={disabled || taken}
            onClick={() => onChange(slot)}
            title={taken ? "Already booked" : "Available"}
          >
            {slot}
            {taken && <small>Booked</small>}
          </button>
        );
      })}
    </div>
  );
}

export default SlotGrid;
