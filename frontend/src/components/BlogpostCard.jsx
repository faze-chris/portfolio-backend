import { Link } from "react-router";

export default function BlogpostCard({ blogpost }) {
  return (
    <article className="card">
      {blogpost.imageUrl && (
        <img src={blogpost.imageUrl} alt={blogpost.title} />
      )}
      <div className="card-content">
        <h3>{blogpost.title}</h3>
        {blogpost.date && (
          <p className="card-meta">
            {new Date(blogpost.date).toLocaleDateString()}
          </p>
        )}
        <p>{blogpost.content}</p>
        <Link to={`/blogposts/${blogpost.id}`} className="btn">
          Read More
        </Link>
      </div>
    </article>
  );
}