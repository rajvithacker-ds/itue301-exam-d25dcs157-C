import { Check } from "lucide-react";

function StepIndicator({ steps, current }) {
  return (
    <ol className="stepper">
      {steps.map((label, i) => (
        <li key={label} className={i < current ? "done" : i === current ? "active" : ""}>
          <span className="step-num">{i < current ? <Check size={14} /> : i + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}

export default StepIndicator;
