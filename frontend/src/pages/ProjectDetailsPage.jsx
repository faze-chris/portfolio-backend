import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { deleteProject, getProject, updateProject } from "../api/projects.js";
import { useAuth } from "../auth/AuthContext.jsx";
import ProjectForm from "../components/ProjectForm.jsx";

export default function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus("loading");
      setError("");
      try {
        const data = await getProject(id, controller.signal);
        if (controller.signal.aborted) return;
        setProject(data);
        setStatus("success");
      } catch (err) {
        if (err.name === "AbortError") return;
        if (err.status === 404) {
          setStatus("notfound");
        } else {
          setError(err.message);
          setStatus("error");
        }
      }
    }

    load();
    return () => controller.abort();
  }, [id]);

  async function handleUpdate(updatedData) {
    const saved = await updateProject(id, { ...updatedData, id: Number(id) });
    setProject(saved ?? { ...project, ...updatedData });
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    setDeleting(true);
    setError("");
    try {
      await deleteProject(id);
      navigate("/projects");
    } catch (err) {
      setError(err.message || "Failed to delete project.");
      setDeleting(false);
    }
  }

  if (status === "loading") return <p role="status">Loading project...</p>;

  if (status === "notfound") {
    return (
      <section className="detail-card">
        <p role="alert" className="error-message">Project not found.</p>
        <Link to="/projects" className="btn">Back to projects</Link>
      </section>
    );
  }

  if (status === "error") {
    return <p role="alert" className="error-message">{error || "Failed to load project."}</p>;
  }

  if (editing && isAdmin) {
    return (
      <ProjectForm
        initialData={project}
        onSubmit={handleUpdate}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <article className="detail-card">
      <h2>{project.title}</h2>
      {project.category && (
        <p className="card-meta"><strong>Category:</strong> {project.category}</p>
      )}
      {project.date && (
        <p className="card-meta">
          <strong>Date:</strong> {new Date(project.date).toLocaleDateString()}
        </p>
      )}
      {project.imageUrl && (
        <img src={project.imageUrl} alt={project.title} />
      )}
      <p>{project.description}</p>

      {project.gitHubUrl && (
        <p>
          <a href={project.gitHubUrl} target="_blank" rel="noreferrer" className="btn">
            GitHub Repository
          </a>
        </p>
      )}

      {error && (
        <p role="alert" className="error-message">{error}</p>
      )}

      <div style={{ display: "flex", gap: "10px", marginTop: "20px", flexWrap: "wrap" }}>
        <Link to="/projects" className="btn btn-secondary">Back to projects</Link>
        {isAdmin && (
          <>
            <button type="button" className="btn" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button
              type="button"
              className="btn"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </>
        )}
      </div>
    </article>
  );
}