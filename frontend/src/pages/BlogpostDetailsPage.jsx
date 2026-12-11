import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getBlogpost } from "../api/blogposts.js";

export default function BlogpostPage() {
  const { id } = useParams();
  const [blogpost, setBlogpost] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus("loading");
      setError("");
      try {
        const data = await getBlogpost(id, controller.signal);
        if (controller.signal.aborted) return;
        setBlogpost(data);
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

  if (status === "loading") return <p role="status">Loading blogpost...</p>;

  if (status === "notfound") {
    return (
      <section className="detail-card">
        <p role="alert" className="error-message">Blogpost not found.</p>
        <Link to="/blogposts" className="btn">Back to blogposts</Link>
      </section>
    );
  }

  if (status === "error") {
    return <p role="alert" className="error-message">{error || "Failed to load blogpost."}</p>;
  }

  return (
    <article className="detail-card">
      <h2>{blogpost.title}</h2>
      {blogpost.date && (
        <p className="card-meta">
          <strong>Date:</strong> {new Date(blogpost.date).toLocaleDateString()}
        </p>
      )}
      {blogpost.imageUrl && (
        <img src={blogpost.imageUrl} alt={blogpost.title} />
      )}
      <p>{blogpost.content}</p>
      {blogpost.linkedInUrl && (
        <p>
          <a href={blogpost.linkedInUrl} target="_blank" rel="noreferrer" className="btn">
            View on LinkedIn
          </a>
        </p>
      )}
      <p>
        <Link to="/blogposts" className="btn btn-secondary">Back to blogposts</Link>
      </p>
    </article>
  );
}