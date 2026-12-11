export default function PageHeader({ title, subtitle }) {
  return (
    <div className="page-header-container">
      <div className="page-header-card">
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  );
}