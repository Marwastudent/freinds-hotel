export default function StatCard({ label, value, helper, icon: Icon }) {
  return (
    <div className="panel metric p-3 d-flex justify-content-between align-items-start">
      <div>
        <div className="text-muted small fw-semibold">{label}</div>
        <div className="display-6 fw-bold mt-2">{value ?? 0}</div>
        {helper && <small className="text-muted">{helper}</small>}
      </div>
      {Icon && <div className="brand-mark text-white"><Icon size={20} /></div>}
    </div>
  );
}
