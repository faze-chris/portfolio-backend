import { useEffect, useState } from "react";
import { createProject, getProjects } from "../api/projects.js";
import { useAuth } from "../auth/AuthContext.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectForm from "../components/ProjectForm.jsx";

export default function ProjectsPage() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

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

  return (
    <section aria-label="Projects">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Projects</h2>
        {isAdmin && (
          <button
            type="button"
            className="btn"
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
        <div className="list">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}