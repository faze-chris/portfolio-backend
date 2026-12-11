import { useState } from "react";

export default function BlogpostForm({ initialData = null, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [date, setDate] = useState(
    initialData?.date ? initialData.date.slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl ?? "");
  const [linkedInUrl, setLinkedInUrl] = useState(initialData?.linkedInUrl ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        date: new Date(date).toISOString(),
        imageUrl: imageUrl.trim(),
        linkedInUrl: linkedInUrl.trim(),
      });
    } catch (err) {
      setError(err.message || "Failed to save blogpost.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="detail-card">
      <h3>{initialData ? "Edit Blogpost" : "New Blogpost"}</h3>

      <div className="form-group">
        <label htmlFor="blog-title">Title</label>
        <input
          id="blog-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="blog-date">Date</label>
        <input
          id="blog-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="blog-content">Content</label>
        <textarea
          id="blog-content"
          rows="5"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="blog-image">Image URL (optional)</label>
        <input
          id="blog-image"
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="blog-linkedin">LinkedIn URL (optional)</label>
        <input
          id="blog-linkedin"
          type="url"
          value={linkedInUrl}
          onChange={(e) => setLinkedInUrl(e.target.value)}
        />
      </div>

      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}

     <div style={{ display: "flex", gap: "10px" }}>
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Saving..." : initialData ? "Update Blogpost" : "Create Blogpost"}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}