import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ItemDetails.css";

const API_URL = process.env.REACT_APP_API_URL;

function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [myClaim, setMyClaim] = useState(null);
  const [previousRejectedClaim, setPreviousRejectedClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [claimError, setClaimError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("user"));
  } catch (err) {
    currentUser = null;
  }

  const isStudent = currentUser?.role === "student";
  const currentUserId = currentUser?._id || currentUser?.id;
  const itemUserId = item?.user?._id || item?.user;
  const isOwner = String(itemUserId) === String(currentUserId);

  useEffect(() => {
    const getItemDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const itemResponse = await axios.get(
          `${API_URL}/api/items/${id}`,
          config
        );

        setItem(itemResponse.data.data);

        if (isStudent) {
          const claimsResponse = await axios.get(
            `${API_URL}/api/claims/my`,
            config
          );

          const claims = claimsResponse.data.data || [];
          const itemClaims = claims.filter((claim) => {
            const claimItemId = claim.item?._id || claim.item;
            return String(claimItemId) === String(id);
          });

          const activeClaim = itemClaims.find(
            (claim) => claim.status !== "Rejected"
          );

          const rejectedClaim = itemClaims.find(
            (claim) => claim.status === "Rejected"
          );

          setMyClaim(activeClaim || null);
          setPreviousRejectedClaim(rejectedClaim || null);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load item details.");
      } finally {
        setLoading(false);
      }
    };

    getItemDetails();
  }, [id, isStudent]);

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    setClaimError("");
    setSuccessMessage("");

    if (!description.trim()) {
      setClaimError("Please explain why this item belongs to you.");
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API_URL}/api/claims`,
        {
          itemId: id,
          description: description.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMyClaim(response.data.data);
      setPreviousRejectedClaim(null);
      setDescription("");
      setSuccessMessage("Your claim has been submitted successfully.");
    } catch (err) {
      setClaimError(
        err.response?.data?.message || "Unable to submit your claim. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="details-loading">Loading item details...</p>;
  }

  if (error && !item) {
    return <p className="details-error">{error}</p>;
  }

  if (!item) {
    return <p className="details-error">Item not found.</p>;
  }

  return (
    <div className="item-details-page">
      <div className="item-details-container">
        <button className="back-button" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <h1>Item Details</h1>

        {item.image && item.image !== "no-photo.jpg" ? (
          <img
            src={`${API_URL}/uploads/${item.image}`}
            alt={item.title}
            className="item-details-image"
          />
        ) : (
          <div className="item-details-no-image">No Image Available</div>
        )}

        <div className="item-details-info">
          <h2>{item.title}</h2>
          <p><strong>Description:</strong> {item.description}</p>
          <p><strong>Category:</strong> {item.category}</p>
          <p><strong>Type:</strong> {item.type}</p>
          <p><strong>Status:</strong> {item.status === "Returned" ? "Returned to Owner" : item.status}</p>
          <p>
            <strong>Date & Time:</strong>{" "}
            {item.createdAt ? new Date(item.createdAt).toLocaleString("en-GB") : "Unavailable"}
          </p>
          <p><strong>Reported by:</strong> {item.user?.name || "Unknown"}</p>
        </div>

        {myClaim && (
          <div className="claim-status-box">
            <h3>Your Claim Status</h3>
            <p>
              <strong>Status:</strong>{" "}
              <span className="claim-status-value">{myClaim.status === "Returned" ? "Returned to Owner" : myClaim.status}</span>
            </p>

            {myClaim.status === "Under Review" && (
              <p>Your claim is waiting for the staff to review it.</p>
            )}

            {myClaim.status === "Approved" && (
              <p>Your claim has been approved. Please visit the Lost and Found office to collect the item.</p>
            )}

            {myClaim.status === "Returned" && (
              <p>The item has been returned to you.</p>
            )}

            {myClaim.staffNote && (
              <p><strong>Staff Note:</strong> {myClaim.staffNote}</p>
            )}
          </div>
        )}

        {!myClaim && isStudent && item.type === "Found" && item.status === "Active" && !isOwner && (
          <section className="claim-section">
            <h3>Is This Your Item?</h3>
            <p>
              Explain how you can identify this item. Include details that are not obvious from the picture.
            </p>

            {previousRejectedClaim && (
              <p className="claim-info-message">
                Your previous claim was rejected. You can submit a new request with more information.
                {previousRejectedClaim.staffNote && ` Staff note: ${previousRejectedClaim.staffNote}`}
              </p>
            )}

            <form onSubmit={handleClaimSubmit}>
              <label htmlFor="claim-description">Why does this item belong to you?</label>
              <textarea
                id="claim-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe unique details, marks, contents, or other information that proves the item belongs to you..."
                rows="5"
                required
              />

              {claimError && <p className="details-error">{claimError}</p>}
              {successMessage && <p className="claim-success">{successMessage}</p>}

              <button type="submit" className="claim-submit-btn" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Claim"}
              </button>
            </form>
          </section>
        )}

        {isOwner && item.type === "Found" && (
          <p className="claim-info-message">This is the item you reported.</p>
        )}

        {item.type === "Lost" && (
          <p className="claim-info-message">Claims are available for Found items only.</p>
        )}

        {item.status !== "Active" && !myClaim && (
          <p className="claim-info-message">This item is no longer available for new claims.</p>
        )}

        {!isStudent && !isOwner && item.type === "Found" && item.status === "Active" && (
          <p className="claim-info-message">Only students can submit claims.</p>
        )}

        {error && <p className="details-error">{error}</p>}
      </div>
    </div>
  );
}

export default ItemDetails;
