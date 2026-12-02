export default function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="stat-card">
      <span className={`stat-icon tone-${tone}`}><Icon size={22} /></span>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
