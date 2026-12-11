import { useEffect, useState } from "react";
import { createProject, getProjects } from "../api/projects.js";
import { useAuth } from "../auth/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import ProjectSortDropdown from "../components/ProjectSortDropdown.jsx";

export default function ProjectsPage() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus("loading");
      setError("");
      try {
        const data = await getProjects(controller.signal);
        if (controller.signal.aborted) return;
        setProjects(data);
        setStatus(data.length ? "success" : "empty");
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
          setStatus("error");
        }
      }
    }

    load();
    return () => controller.abort();
  }, []);

  async function handleCreate(newProject) {
    const created = await createProject(newProject);
    setProjects((prev) => [created, ...prev]);
    setStatus("success");
    setShowForm(false);
  }

  const filteredProjects = projects.filter((project) => {
    if (filter === "all") return true;
    const cat = (project.category || "").toLowerCase();
    return cat.includes(filter);
  });

  return (
    <section aria-label="Projects" className="fade-in">
      <PageHeader title="My projects" />

      <div className="projects-toolbar">
        <ProjectSortDropdown activeFilter={filter} onChange={setFilter} />
        {isAdmin && (
          <button
            type="button"
            className="btn btn-red"
            onClick={() => setShowForm((prev) => !prev)}
          >
            {showForm ? "Close Form" : "+ Add Project"}
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <ProjectForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {status === "loading" && <p role="status">Loading projects...</p>}
      {status === "error" && (
        <p role="alert" className="error-message">
          {error || "Failed to load projects."}
        </p>
      )}
      {status === "empty" && <p>No projects found.</p>}

      {status === "success" && (
        filteredProjects.length > 0 ? (
          <div className="card-container">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <p style={{ textAlign: "center" }}>No projects match this filter.</p>
        )
      )}
    </section>
  );
}