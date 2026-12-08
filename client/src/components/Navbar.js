import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch (error) {
    user = null;
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="home-navbar">
      <Link to={token ? "/home" : "/"} className="home-logo">
        <img src="/alaa.png" alt="Campus Lost & Found" />
      </Link>

      <div className="home-nav-links">
        <Link
          to={token ? "/home" : "/"}
          className={location.pathname === "/home" ? "nav-active" : ""}
        >
          Home
        </Link>

        {token && (
          <>
            <Link
              to="/report"
              className={location.pathname === "/report" ? "nav-active" : ""}
            >
              Report Item
            </Link>

            {user?.role === "student" && (
              <Link
                to="/my-claims"
                className={location.pathname === "/my-claims" ? "nav-active" : ""}
              >
                Claim Status
              </Link>
            )}

            {user?.role === "staff" && (
              <Link
                to="/staff/claims"
                className={location.pathname === "/staff/claims" ? "nav-active" : ""}
              >
                Manage Claims
              </Link>
            )}

            {user?.role === "staff" && user?.canManageStaff === true && (
              <Link
                to="/staff/manage"
                className={location.pathname === "/staff/manage" ? "nav-active" : ""}
              >
                Manage Staff
              </Link>
            )}

            <Link
              to="/profile"
              className={location.pathname === "/profile" ? "nav-active" : ""}
            >
              Profile
            </Link>

            <button onClick={handleLogout} className="nav-logout">
              Logout
            </button>

          </>
        )}

        {!token && (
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
