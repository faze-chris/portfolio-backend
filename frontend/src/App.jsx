import { Route, Routes } from "react-router";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectDetailsPage from "./pages/ProjectDetailsPage.jsx";
import BlogpostsPage from "./pages/BlogpostsPage.jsx";
import BlogpostDetailsPage from "./pages/BlogpostDetailsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<ProjectsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />
          <Route path="/blogposts" element={<BlogpostsPage />} />
          <Route path="/blogposts/:id" element={<BlogpostDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<p role="alert" className="error-message">Page not found (404).</p>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
