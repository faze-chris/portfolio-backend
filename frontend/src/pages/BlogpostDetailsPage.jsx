import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { deleteBlogpost, getBlogpost, updateBlogpost } from "../api/blogposts.js";
import { useAuth } from "../auth/AuthContext.jsx";
import BlogpostForm from "../components/BlogpostForm.jsx";

export default function BlogpostDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [blogpost, setBlogpost] = useState(null);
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

  async function handleUpdate(updatedData) {
    const saved = await updateBlogpost(id, { ...updatedData, id: Number(id) });
    setBlogpost(saved ?? { ...blogpost, ...updatedData });
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this blogpost?")) return;
    setDeleting(true);
    setError("");
    try {
      await deleteBlogpost(id);
      navigate("/blogposts");
    } catch (err) {
      setError(err.message || "Failed to delete blogpost.");
      setDeleting(false);
    }
  }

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

  if (editing && isAdmin) {
    return (
      <BlogpostForm
        initialData={blogpost}
        onSubmit={handleUpdate}
        onCancel={() => setEditing(false)}
      />
    );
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

      {error && (
        <p role="alert" className="error-message">{error}</p>
      )}

      <div style={{ display: "flex", gap: "10px", marginTop: "20px", flexWrap: "wrap" }}>
        <Link to="/blogposts" className="btn btn-secondary">Back to blogposts</Link>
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