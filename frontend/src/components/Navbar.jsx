import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/projects");
  }

  return (
    <header className="navbar">
      <nav aria-label="Main navigation">
        <ul>
          <li>
            <NavLink to="/projects">Projects</NavLink>
          </li>
          <li>
            <NavLink to="/blogposts">Blog</NavLink>
          </li>

          {!user ? (
            <>
              <li style={{ marginLeft: "auto" }}>
                <NavLink to="/login">Login</NavLink>
              </li>
              <li>
                <NavLink to="/register">Register</NavLink>
              </li>
            </>
          ) : (
            <>
              <li style={{ marginLeft: "auto", fontSize: "0.95rem" }}>
                {user.email} {isAdmin ? "(Admin)" : "(Guest)"}
              </li>
              <li>
                <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}