import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Profile.css";

const API_URL = process.env.REACT_APP_API_URL;

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");
  const [photoError, setPhotoError] = useState("");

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

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("The image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    const data = new FormData();
    data.append("image", file);

    try {
      setUploading(true);
      setPhotoError("");
      setPhotoMessage("");

      const response = await axios.patch(
        `${API_URL}/api/auth/profile-picture`,
        data,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const updatedUser = {
        ...user,
        ...response.data.data,
      };

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setPhotoMessage("Profile picture updated successfully.");
    } catch (error) {
      setPhotoError(
        error.response?.data?.message || "Unable to upload your profile picture."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  if (!user) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  return (
    <div className="profile-page">
      <main className="profile-content">
        <section className="profile-card">
          <div className="profile-avatar">
            {user.profileImage ? (
              <img
                src={`${API_URL}/uploads/${user.profileImage}`}
                alt={`${user.name || "User"} profile`}
              />
            ) : (
              (user.name || "U").charAt(0).toUpperCase()
            )}
          </div>

          <label className="profile-photo-button" htmlFor="profile-photo-input">
            {uploading ? "Uploading..." : user.profileImage ? "Change Photo" : "Upload Profile Photo"}
          </label>
          <input
            id="profile-photo-input"
            className="profile-photo-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            disabled={uploading}
          />
          <p className="profile-photo-hint">JPG, PNG or WEBP. Maximum size: 5 MB.</p>
          {photoError && <p className="profile-photo-error">{photoError}</p>}
          {photoMessage && <p className="profile-photo-success">{photoMessage}</p>}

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
              <strong>{user.role || "Student"}</strong>
            </div>
          </div>
        </section>
      </main>

      <footer className="profile-footer">
        Campus Lost & Found - Connecting people with their belongings.
      </footer>
    </div>
  );
}

export default Profile;
