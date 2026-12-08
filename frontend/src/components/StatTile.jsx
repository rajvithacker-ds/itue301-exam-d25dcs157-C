function StatTile({ icon, label, value, tone = "teal" }) {
  return (
    <div className={"stat-tile " + tone}>
      <span className="stat-icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

export default StatTile;
