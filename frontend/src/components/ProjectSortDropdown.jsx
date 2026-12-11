export default function ProjectSortDropdown({ activeFilter, onChange }) {
  const labels = {
    all: "Sort ▾",
    game: "Games only ▾",
    app: "Apps only ▾",
  };

  return (
    <div className="dropdown">
      <button type="button" className="btn btn-red">
        {labels[activeFilter] ?? "Sort ▾"}
      </button>
      <div className="dropdown-content">
        <button type="button" onClick={() => onChange("all")}>
          All projects
        </button>
        <button type="button" onClick={() => onChange("game")}>
          Games only
        </button>
        <button type="button" onClick={() => onChange("app")}>
          Apps only
        </button>
      </div>
    </div>
  );
}