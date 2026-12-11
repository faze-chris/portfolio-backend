import { Link } from "react-router";

export default function BlogpostCard({ blogpost }) {
  return (
    <article className="blog-card">
      {blogpost.imageUrl && (
        <div className="blog-card-image-wrap">
          <img src={blogpost.imageUrl} alt={blogpost.title} />
        </div>
      )}
      <div className="blog-card-content">
        <h3>{blogpost.title}</h3>
        <p>{blogpost.content}</p>
        <Link to={`/blogposts/${blogpost.id}`} className="btn btn-red btn-full">
          Read More
        </Link>
      </div>
    </article>
  );
}