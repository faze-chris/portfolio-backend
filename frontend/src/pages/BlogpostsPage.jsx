import { useEffect, useState } from "react";
import { createBlogpost, getBlogposts } from "../api/blogposts.js";
import { useAuth } from "../auth/AuthContext.jsx";
import BlogpostCard from "../components/BlogpostCard.jsx";
import BlogpostForm from "../components/BlogpostForm.jsx";

export default function BlogpostsPage() {
  const { isAdmin } = useAuth();
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus("loading");
      setError("");
      try {
        const data = await getBlogposts(controller.signal);
        if (controller.signal.aborted) return;
        setBlogposts(data);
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

  async function handleCreate(newBlogpost) {
    const created = await createBlogpost(newBlogpost);
    setBlogposts((prev) => [created, ...prev]);
    setStatus("success");
    setShowForm(false);
  }

  return (
    <section aria-label="Blogposts">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Blogposts</h2>
        {isAdmin && (
          <button
            type="button"
            className="btn"
            onClick={() => setShowForm((prev) => !prev)}
          >
            {showForm ? "Close Form" : "+ Add Blogpost"}
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <BlogpostForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {status === "loading" && <p role="status">Loading blogposts...</p>}
      {status === "error" && (
        <p role="alert" className="error-message">
          {error || "Failed to load blogposts."}
        </p>
      )}
      {status === "empty" && <p>No blogposts found.</p>}

      {status === "success" && (
        <div className="list">
          {blogposts.map((blogpost) => (
            <BlogpostCard key={blogpost.id} blogpost={blogpost} />
          ))}
        </div>
      )}
    </section>
  );
}