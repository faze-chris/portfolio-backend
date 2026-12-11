import { useEffect, useState } from "react";
import { getBlogposts } from "../api/blogposts.js";
import BlogpostCard from "../components/BlogpostCard.jsx";

export default function BlogpostsPage() {
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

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

  if (status === "loading") return <p role="status">Loading blogposts...</p>;
  if (status === "error") return <p role="alert" className="error-message">{error || "Failed to load blogposts."}</p>;
  if (status === "empty") return <p>No blogposts found.</p>;

  return (
    <section aria-label="Blogposts">
      <h2>Blogposts</h2>
      <div className="list">
        {blogposts.map((blogpost) => (
          <BlogpostCard key={blogpost.id} blogpost={blogpost} />
        ))}
      </div>
    </section>
  );
}