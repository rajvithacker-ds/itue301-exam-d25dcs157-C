import { STATUS_COLORS } from "../utils/helpers";

function StatusPill({ status }) {
  const color = STATUS_COLORS[status] || "#6B7280";
  return (
    <span className="pill" style={{ color, background: color + "1A", borderColor: color + "40" }}>
      <span className="dot" style={{ background: color }} />
      {status}
    </span>
  );
}

export default StatusPill;
