export default function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="card stat">
      <div className="stat-icon"><Icon size={18} aria-hidden /></div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
    </div>
  );
}
