import { Link, Route, Routes } from "react-router";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";

export default function App() {
  return (
    <>
      <header>
        <h1>Portfolio</h1>
        <nav aria-label="Main navigation">
          <Link to="/projects">Projects</Link>{" | "}
          <Link to="/blogposts">Blogposts</Link>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<ProjectsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectPage />} />
          <Route path="/blogposts" element={<p>Blogposts coming soon...</p>} />
          <Route path="*" element={<p role="alert">Page not found (404).</p>} />
        </Routes>
      </main>

      <footer>
        <p>Portfolio App</p>
      </footer>
    </>
  );
}