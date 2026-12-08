import { Link, NavLink } from 'react-router-dom';

export default function Navbar({ user = null, onLogout }) {
  const isLoggedIn = Boolean(user);
  const roles = user?.roles || [];
  // In case I want to create admin page later,   const isAdmin = roles.includes('Admin');

  return (
    <header>
      <nav aria-label="Main navigation">
        <Link to="/" className="logo">
          Ling&apos;s Portfolio
        </Link>

        <ul>
          <li>
            <NavLink to="/" end>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/projects">
              Projects
            </NavLink>
          </li>
          <li>
            <NavLink to="/blogs">
              Blogs
            </NavLink>
          </li>
          <li>
            <NavLink to="/contact">
              Contact me!
            </NavLink>
          </li>

          {isLoggedIn ? (
            <>
              <li className="nav-user-info">
                <span>
                  {user.email} ({roles.join(', ') || 'Gast'})
                </span>
              </li>
              <li>
                <button
                  type="button"
                  className="nav-logout-btn"
                  onClick={onLogout}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <li>
              <NavLink to="/login">
                Login
              </NavLink>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}