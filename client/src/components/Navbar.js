
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="home-navbar">
      <Link to="/" className="home-logo">
        <img src="/alaa.png" alt="Logo" />
      </Link>

      <div className="home-nav-links">
        <Link to="/" className={location.pathname === "/" ? "nav-active" : ""}>
          Home
        </Link>

        <Link to="/search" className={location.pathname === "/search" ? "nav-active" : ""}>
          Search
        </Link>

        {token ? (
          <>
            <Link
              to="/report"
              className={location.pathname === "/report" ? "nav-active" : ""}
            >
              Report Item
            </Link>

            <Link to="/profile">Dashboard</Link>

            <button onClick={handleLogout} className="nav-logout">
              Logout
            </button>

            <span className="nav-user">
              {user?.name || "User"}
            </span>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="nav-register">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
