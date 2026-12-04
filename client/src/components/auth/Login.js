import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

const Login = () => {
  const [formData, setFormData] = useState({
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
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        formData
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data));

      navigate("/profile");
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid credentials"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-welcome">
        <Link to="/" className="login-brand">
          Campus <span>Lost & Found</span>
        </Link>

        <div className="welcome-content">
          <div className="welcome-icon">🔎</div>

          <h1>Welcome Back!</h1>

          <p>
            Find what you've lost and help others
            reconnect with their belongings.
          </p>

          <div className="welcome-decoration">
            Your campus community starts here.
          </div>
        </div>

        <span className="welcome-footer">
          © 2026 Campus Lost & Found
        </span>
      </div>

      <div className="login-form-section">
        <div className="login-box">

          <div className="login-heading">
            <span className="login-small-title">
              WELCOME BACK
            </span>

            <h2>Sign In</h2>

            <p>Enter your details to access your account.</p>
          </div>

          {error && (
            <div className="login-error">{error}</div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="login-field">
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

            <div className="login-field">
              <label>Password</label>

              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

          </form>

          <div className="login-register">
            <p>Don't have an account?</p>
            <Link to="/register">Create an Account</Link>
          </div>

          <Link to="/" className="login-home-link">
            ← Back to Home
          </Link>

        </div>
      </div>

    </div>
  );
};

export default Login;