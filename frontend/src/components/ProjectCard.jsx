import { Link } from "react-router";

export default function ProjectCard({ project }) {
  return (
    <article className="project-card">
      {project.imageUrl && (
        <div className="project-card-image-wrap">
          <img src={project.imageUrl} alt={project.title} />
        </div>
      )}
      <div className="project-card-content">
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <Link to={`/projects/${project.id}`} className="btn btn-red btn-full">
          View Project
        </Link>
      </div>
    </article>
  );
}