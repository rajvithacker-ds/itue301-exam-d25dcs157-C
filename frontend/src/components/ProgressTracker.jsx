import { STEPS } from "../utils/helpers";

// 4 dots: booked -> checked-in -> in-consultation -> completed
function ProgressTracker({ status }) {
  if (status === "cancelled") return <p className="tracker-cancelled">This appointment was cancelled</p>;
  const current = STEPS.indexOf(status);
  return (
    <div className="tracker">
      {STEPS.map((step, i) => (
        <div key={step} className={"tracker-step" + (i <= current ? " done" : "")}>
          <span className="tracker-dot" />
          <span className="tracker-label">{step.replace("-", " ")}</span>
        </div>
      ))}
    </div>
  );
}

export default ProgressTracker;
