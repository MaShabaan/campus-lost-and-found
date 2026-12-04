
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const loggedInUser = localStorage.getItem("user");

      if (loggedInUser) {
        setUser(JSON.parse(loggedInUser));
      } else {
        navigate("/login");
      }
    } catch (error) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) return <div className="profile-loading">Loading profile...</div>;

  return (
    <div className="profile-page">
      <header className="profile-header">
        <Link to="/" className="profile-brand">
          Campus <span>Lost & Found</span>
        </Link>
        <button className="profile-logout-top" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="profile-content">
        <section className="profile-card">
          <div className="profile-avatar">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>

          <p className="profile-label">MY ACCOUNT</p>
          <h1>Welcome, {user.name || "User"}!</h1>
          <p className="profile-description">
            Manage your account and explore the campus community.
          </p>

          <div className="profile-divider"></div>

          <div className="profile-info">
            <div className="profile-info-item">
              <span>Name</span>
              <strong>{user.name || "Not provided"}</strong>
            </div>

            <div className="profile-info-item">
              <span>Email Address</span>
              <strong>{user.email || "Not provided"}</strong>
            </div>

            <div className="profile-info-item">
              <span>Account Role</span>
              <strong>{user.role || "User"}</strong>
            </div>
          </div>

          <div className="profile-actions">
            <Link to="/search" className="profile-action primary-action">
              Search Lost & Found Items
            </Link>

            <Link to="/reviews" className="profile-action secondary-action">
              Go to Reviews
            </Link>
          </div>

          <button className="profile-logout" onClick={handleLogout}>
            Logout
          </button>
        </section>
      </main>

      <footer className="profile-footer">
        Campus Lost & Found - Connecting people with their belongings.
      </footer>
    </div>
  );
}

export default Profile;