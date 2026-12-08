import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./ChangePassword.css";
import PasswordInput from "../PasswordInput";

function ChangePassword() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/auth/change-password`,
        {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const oldUser = JSON.parse(localStorage.getItem("user") || "{}");
      const updatedUser = {
        ...oldUser,
        ...response.data.data,
        mustChangePassword: false,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      setSuccess("Password changed successfully.");
      navigate("/home");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to change password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-page">
      <div className="change-password-card">
        <span className="change-password-label">FIRST LOGIN</span>
        <h1>Change Your Password</h1>
        <p>
          Your account was created with a temporary password. Please choose a new password before continuing.
        </p>

        {error && <div className="change-password-error">{error}</div>}
        {success && <div className="change-password-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <label>Temporary Password</label>
          <PasswordInput
            name="currentPassword"
            value={formData.currentPassword}
            onChange={handleChange}
            required
            autoComplete="current-password"
          />

          <label>New Password</label>
          <PasswordInput
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            minLength={8}
            required
            autoComplete="new-password"
          />

          <label>Confirm New Password</label>
          <PasswordInput
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            minLength={8}
            required
            autoComplete="new-password"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save New Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChangePassword;
