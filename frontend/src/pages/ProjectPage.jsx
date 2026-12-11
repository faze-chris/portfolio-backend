import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getProject } from "../api/projects.js";

export default function ProjectPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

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

  if (status === "loading") return <p role="status">Loading project...</p>;

  if (status === "notfound") {
    return (
      <section>
        <p role="alert">Project not found.</p>
        <Link to="/projects">Back to projects</Link>
      </section>
    );
  }

  if (status === "error") {
    return <p role="alert">{error || "Failed to load project."}</p>;
  }

  return (
    <article>
      <h2>{project.title}</h2>
      {project.category && <p><strong>Category:</strong> {project.category}</p>}
      {project.date && (
        <p><strong>Date:</strong> {new Date(project.date).toLocaleDateString()}</p>
      )}
      <p>{project.description}</p>
      {project.imageUrl && (
        <img src={project.imageUrl} alt={project.title} style={{ maxWidth: "400px" }} />
      )}
      {project.gitHubUrl && (
        <p>
          <a href={project.gitHubUrl} target="_blank" rel="noreferrer">
            GitHub Repository
          </a>
        </p>
      )}
      <p>
        <Link to="/projects">Back to projects</Link>
      </p>
    </article>
  );
}