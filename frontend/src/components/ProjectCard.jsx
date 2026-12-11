import { Link } from "react-router";

export default function ProjectCard({ project }) {
  return (
    <article className="card">
      {project.imageUrl && (
        <img src={project.imageUrl} alt={project.title} />
      )}
      <div className="card-content">
        <h3>{project.title}</h3>
        {project.category && <p className="card-meta">{project.category}</p>}
        <p>{project.description}</p>
        <Link to={`/projects/${project.id}`} className="btn">
          View Project
        </Link>
      </div>
    </article>
  );
}