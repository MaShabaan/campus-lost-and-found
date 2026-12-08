import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import "./ManageStaff.css";
import PasswordInput from "../PasswordInput";

const API_URL = process.env.REACT_APP_API_URL;

const getTokenConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

function ManageStaff() {
  const [staffMembers, setStaffMembers] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    temporaryPassword: "",
  });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getStaffMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/api/staff`,
        getTokenConfig()
      );

      setStaffMembers(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load Staff members.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getStaffMembers();
  }, [getStaffMembers]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (formData.temporaryPassword.length < 8) {
      setError("Temporary password must be at least 8 characters.");
      return;
    }

    try {
      setCreating(true);

      const response = await axios.post(
        `${API_URL}/api/staff`,
        formData,
        getTokenConfig()
      );

      setMessage(
        `${response.data.data.name} was added successfully. They must change the temporary password at first login.`
      );

      setFormData({
        name: "",
        email: "",
        temporaryPassword: "",
      });

      await getStaffMembers();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add Staff member.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="manage-staff-page">
      <header className="manage-staff-header">
        <span>MAIN STAFF MANAGER</span>
        <h1>Manage Staff</h1>
        <p>Add new Staff accounts and manage the Staff list.</p>
      </header>

      <main className="manage-staff-container">
        <section className="add-staff-card">
          <h2>Add a Staff Member</h2>
          <p>
            The new member will sign in with the temporary password and must change it before using the system.
          </p>

          {error && <div className="manage-staff-error">{error}</div>}
          {message && <div className="manage-staff-success">{message}</div>}

          <form onSubmit={handleSubmit}>
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter Staff full name"
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter Staff email"
              required
            />

            <label>Temporary Password</label>
            <PasswordInput
              name="temporaryPassword"
              value={formData.temporaryPassword}
              onChange={handleChange}
              placeholder="At least 8 characters"
              minLength={8}
              required
              autoComplete="new-password"
            />

            <button type="submit" disabled={creating}>
              {creating ? "Adding Staff..." : "Add Staff Member"}
            </button>
          </form>
        </section>

        <section className="staff-list-section">
          <div className="staff-list-heading">
            <h2>Staff Members</h2>
            <span>{staffMembers.length} accounts</span>
          </div>

          {loading ? (
            <p className="manage-staff-empty">Loading Staff members...</p>
          ) : staffMembers.length === 0 ? (
            <p className="manage-staff-empty">No Staff accounts found.</p>
          ) : (
            <div className="staff-members-list">
              {staffMembers.map((member) => (
                <div className="staff-member-row" key={member._id}>
                  <div>
                    <h3>{member.name}</h3>
                    <p>{member.email}</p>
                  </div>

                  <div className="staff-member-labels">
                    {member.canManageStaff ? (
                      <span className="staff-manager-label">Main Manager</span>
                    ) : (
                      <span className="staff-normal-label">Staff Member</span>
                    )}

                    {member.mustChangePassword && (
                      <span className="staff-password-label">Password change required</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ManageStaff;
