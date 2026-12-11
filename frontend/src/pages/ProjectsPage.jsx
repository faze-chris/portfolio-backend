import { useEffect, useState } from "react";
import { getProjects } from "../api/projects.js";
import ProjectCard from "../components/ProjectCard.jsx";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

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

  if (status === "loading") return <p role="status">Loading projects...</p>;
  if (status === "error") return <p role="alert">{error || "Failed to load projects."}</p>;
  if (status === "empty") return <p>No projects found.</p>;

  return (
    <section aria-label="Projects">
      <h2>Projects</h2>
      <div className="list">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}