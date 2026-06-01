export default function PageHeader({ title, subtitle, kicker, actions }) {
  return (
    <div className="page-header">
      <div className="page-title-block">
        {kicker && <span className="page-kicker">{kicker}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}
