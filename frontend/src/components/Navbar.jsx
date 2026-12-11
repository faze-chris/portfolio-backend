import { NavLink } from "react-router";

export default function Navbar() {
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
        </ul>
      </nav>
    </header>
  );
}