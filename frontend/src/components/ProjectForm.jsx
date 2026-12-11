import { useState } from "react";

export default function ProjectForm({ initialData = null, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [category, setCategory] = useState(initialData?.category ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [date, setDate] = useState(
    initialData?.date ? initialData.date.slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl ?? "");
  const [gitHubUrl, setGitHubUrl] = useState(initialData?.gitHubUrl ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await onSubmit({
        title: title.trim(),
        category: category.trim(),
        description: description.trim(),
        date: new Date(date).toISOString(),
        imageUrl: imageUrl.trim() || null,
        gitHubUrl: gitHubUrl.trim() || null,
      });
    } catch (err) {
      setError(err.message || "Failed to save project.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="detail-card">
      <h3>{initialData ? "Edit Project" : "New Project"}</h3>

      <div className="form-group">
        <label htmlFor="project-title">Title</label>
        <input
          id="project-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="project-category">Category</label>
        <input
          id="project-category"
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="project-date">Date</label>
        <input
          id="project-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="project-description">Description</label>
        <textarea
          id="project-description"
          rows="4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="project-image">Image URL (optional)</label>
        <input
          id="project-image"
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="project-github">GitHub URL (optional)</label>
        <input
          id="project-github"
          type="url"
          value={gitHubUrl}
          onChange={(e) => setGitHubUrl(e.target.value)}
        />
      </div>

      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}

      <div style={{ display: "flex", gap: "10px" }}>
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Saving..." : initialData ? "Update Project" : "Create Project"}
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