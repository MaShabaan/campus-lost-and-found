import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (
      !formData.email.includes("@") ||
      !formData.email.split("@")[1].includes(".")
    ) {
      setError("Please enter a valid email address");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/register",
        formData
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data));

      navigate("/profile");
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      <div className="register-welcome">
        <Link to="/" className="register-brand">
          Campus <span>Lost & Found</span>
        </Link>

        <div className="register-welcome-content">
          <div className="register-icon">🤝</div>

          <h1>Join Our Community!</h1>

          <p>
            Become part of a helpful campus community.
            Create your account and help reconnect lost
            belongings with their owners.
          </p>

          <div className="register-highlight">
            Together, we make a difference.
          </div>
        </div>

        <span className="register-footer">
          © 2026 Campus Lost & Found
        </span>
      </div>

      <div className="register-form-section">
        <div className="register-box">

          <div className="register-heading">
            <span className="register-small-title">
              GET STARTED
            </span>

            <h2>Create Account</h2>

            <p>Fill in your details to join us.</p>
          </div>

          {error && (
            <div className="register-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="register-field">
              <label>Full Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-field">
              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-field">
              <label>Password</label>

              <input
                type="password"
                name="password"
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <div className="register-login">
            <p>Already have an account?</p>
            <Link to="/login">Sign In</Link>
          </div>

          <Link to="/" className="register-home-link">
            ← Back to Home
          </Link>

        </div>
      </div>

    </div>
  );
};

export default Register;