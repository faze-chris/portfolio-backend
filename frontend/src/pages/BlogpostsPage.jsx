import { useEffect, useState } from "react";
import { createBlogpost, getBlogposts } from "../api/blogposts.js";
import { useAuth } from "../auth/AuthContext.jsx";
import BlogpostCard from "../components/BlogpostCard.jsx";
import BlogpostForm from "../components/BlogpostForm.jsx";
import PageHeader from "../components/PageHeader.jsx";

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
    <section aria-label="Blogposts" className="blog-section fade-in">
      <PageHeader
        title="Blog"
        subtitle="All the news about me and my projects"
      />

      {isAdmin && (
        <div className="projects-toolbar">
          <button
            type="button"
            className="btn btn-red"
            onClick={() => setShowForm((prev) => !prev)}
          >
            {showForm ? "Close Form" : "+ Add Blogpost"}
          </button>
        </div>
      )}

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
        <div className="blog-card-container">
          {blogposts.map((blogpost) => (
            <BlogpostCard key={blogpost.id} blogpost={blogpost} />
          ))}
        </div>
      )}
    </section>
  );
}