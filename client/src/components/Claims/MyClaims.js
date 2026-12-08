import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./MyClaims.css";

const API_URL = process.env.REACT_APP_API_URL;

function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getMyClaims = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(`${API_URL}/api/claims/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setClaims(response.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your claims.");
      } finally {
        setLoading(false);
      }
    };

    getMyClaims();
  }, []);

  const getStatusClass = (status) => {
    return String(status || "").toLowerCase().replace(/\s+/g, "-");
  };

  const formatDate = (date) => {
    if (!date) return "Unavailable";
    return new Date(date).toLocaleString("en-GB");
  };

  if (loading) {
    return (
      <div className="my-claims-page">
        <p className="my-claims-message">Loading your claims...</p>
      </div>
    );
  }

  return (
    <div className="my-claims-page">
      <header className="my-claims-header">
        <span>STUDENT DASHBOARD</span>
        <h1>My Claim Requests</h1>
        <p>Follow the status of your submitted requests.</p>
      </header>

      <main className="my-claims-container">
        {error && <div className="my-claims-error">{error}</div>}

        {!error && claims.length === 0 && (
          <div className="my-claims-empty">
            <h2>No Claims Yet</h2>
            <p>You haven't submitted any claim requests.</p>
            <Link to="/home">Browse Found Items</Link>
          </div>
        )}

        {!error && claims.length > 0 && (
          <div className="my-claims-list">
            {claims.map((claim) => {
              const item = claim.item || {};

              return (
                <article className="my-claim-card" key={claim._id}>
                  <div className="my-claim-top">
                    <h2>{item.title || "Unknown Item"}</h2>
                    <span className={`my-claim-status ${getStatusClass(claim.status)}`}>
                      {claim.status === "Returned" ? "Returned to Owner" : claim.status}
                    </span>
                  </div>

                  <div className="my-claim-details">
                    {item.image && item.image !== "no-photo.jpg" ? (
                      <img
                        src={`${API_URL}/uploads/${item.image}`}
                        alt={item.title}
                        className="my-claim-image"
                      />
                    ) : (
                      <div className="my-claim-no-image">No Image</div>
                    )}

                    <div className="my-claim-info">
                      <p><strong>Category:</strong> {item.category || "Unavailable"}</p>
                      <p><strong>Item Type:</strong> {item.type || "Unavailable"}</p>
                      <p><strong>Submitted:</strong> {formatDate(claim.createdAt)}</p>
                      <p><strong>Your Explanation:</strong></p>
                      <p className="my-claim-description">{claim.description}</p>
                    </div>
                  </div>

                  <div className={`my-claim-message ${getStatusClass(claim.status)}`}>
                    {claim.status === "Under Review" && (
                      <p>Your request is currently being reviewed by the Staff.</p>
                    )}
                    {claim.status === "Approved" && (
                      <p>Your request has been approved. Visit the Lost and Found office to collect your item.</p>
                    )}
                    {claim.status === "Rejected" && (
                      <p>Your request has been rejected. You can open the item details and submit a new explanation while the item is still available.</p>
                    )}
                    {claim.status === "Returned" && (
                      <p>Your item has been successfully returned to its owner.</p>
                    )}

                    {claim.staffNote && (
                      <div className="my-claim-staff-note">
                        <strong>Staff Note:</strong>
                        <p>{claim.staffNote}</p>
                      </div>
                    )}
                  </div>

                  {item._id && (
                    <Link to={`/items/${item._id}`} className="my-claim-details-link">
                      View Item Details
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyClaims;
