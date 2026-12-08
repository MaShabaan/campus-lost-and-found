import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import "./StaffClaims.css";

const API_URL = process.env.REACT_APP_API_URL;

const getTokenConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

function StaffClaims() {
  const [claims, setClaims] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState("");

  const getClaims = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/api/claims`,
        getTokenConfig()
      );

      setClaims(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load claims.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getClaims();
  }, [getClaims]);

  const handleDecision = async (claimId, status) => {
    try {
      setProcessingId(claimId);
      setError("");
      setMessage("");

      const response = await axios.patch(
        `${API_URL}/api/claims/${claimId}/review`,
        {
          status,
          staffNote: notes[claimId] || "",
        },
        getTokenConfig()
      );

      setClaims((oldClaims) =>
        oldClaims.map((claim) => {
          if (claim._id === claimId) {
            return response.data.data;
          }

          const currentItemId = claim.item?._id || claim.item;
          const approvedItemId = response.data.data.item?._id || response.data.data.item;

          if (
            status === "Approved" &&
            String(currentItemId) === String(approvedItemId) &&
            claim.status === "Under Review"
          ) {
            return {
              ...claim,
              status: "Rejected",
              staffNote: "Another claim for this item was approved.",
            };
          }

          return claim;
        })
      );

      setMessage(`Claim ${status.toLowerCase()} successfully.`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update claim.");
    } finally {
      setProcessingId("");
    }
  };

  const handleStudentBlock = async (claim, shouldBlock) => {
    const studentId = claim.student?._id;

    if (!studentId) {
      setError('Student information is missing.');
      return;
    }

    let reason = '';

    if (shouldBlock) {
      reason = window.prompt('Enter a reason for blocking this Student:');

      if (reason === null) {
        return;
      }

      if (!reason.trim()) {
        setError('Please enter a reason before blocking the Student.');
        return;
      }
    } else {
      const confirmUnblock = window.confirm('Unblock this Student account?');

      if (!confirmUnblock) {
        return;
      }
    }

    try {
      setProcessingId(claim._id);
      setError('');
      setMessage('');

      const url = shouldBlock
        ? `${API_URL}/api/staff/students/${studentId}/block`
        : `${API_URL}/api/staff/students/${studentId}/unblock`;

      await axios.patch(url, { reason }, getTokenConfig());

      setClaims((oldClaims) =>
        oldClaims.map((oldClaim) => {
          if (oldClaim.student?._id === studentId) {
            return {
              ...oldClaim,
              student: {
                ...oldClaim.student,
                isBlocked: shouldBlock,
                blockedReason: shouldBlock ? reason : '',
              },
            };
          }

          return oldClaim;
        })
      );

      setMessage(
        shouldBlock
          ? 'Student account blocked successfully.'
          : 'Student account unblocked successfully.'
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update Student account.');
    } finally {
      setProcessingId('');
    }
  };

  const handleReturn = async (claimId) => {
    const confirmReturn = window.confirm(
      "Confirm that the student has collected this item?"
    );

    if (!confirmReturn) {
      return;
    }

    try {
      setProcessingId(claimId);
      setError("");
      setMessage("");

      const response = await axios.patch(
        `${API_URL}/api/claims/${claimId}/return`,
        {},
        getTokenConfig()
      );

      setClaims((oldClaims) =>
        oldClaims.map((claim) =>
          claim._id === claimId ? response.data.data : claim
        )
      );

      setMessage("Item marked as returned successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to confirm item return.");
    } finally {
      setProcessingId("");
    }
  };

  if (loading) {
    return <p className="staff-loading">Loading requests...</p>;
  }

  return (
    <div className="staff-claims-page">
      <header className="staff-claims-header">
        <h1>Claim Requests</h1>
        <p>Review requests submitted by students.</p>
      </header>

      <main className="staff-claims-container">
        {error && <p className="staff-error">{error}</p>}
        {message && <p className="staff-success">{message}</p>}

        <div className="staff-claims-count">
          Total Requests: {claims.length}
        </div>

        {claims.length === 0 ? (
          <div className="staff-empty">
            <h2>No Claims Found</h2>
            <p>New student requests will appear here.</p>
          </div>
        ) : (
          claims.map((claim) => (
            <div className="staff-claim-card" key={claim._id}>
              <div className="staff-claim-heading">
                <h2>{claim.item?.title || "Unknown Item"}</h2>
                <span
                  className={`staff-status ${claim.status === "Under Review" ? "pending" : claim.status.toLowerCase()}`}
                >
                  {claim.status === "Returned" ? "Returned to Owner" : claim.status}
                </span>
              </div>

              <div className="staff-claim-info">
                {claim.item?.image && claim.item.image !== "no-photo.jpg" ? (
                  <img
                    src={`${API_URL}/uploads/${claim.item.image}`}
                    alt={claim.item.title}
                  />
                ) : (
                  <div className="staff-no-image">No Image</div>
                )}

                <div>
                  <h3>Item Information</h3>
                  <p><strong>Category:</strong> {claim.item?.category || "Unavailable"}</p>
                  <p><strong>Type:</strong> {claim.item?.type || "Unavailable"}</p>
                  <p><strong>Description:</strong> {claim.item?.description || "Unavailable"}</p>

                  <h3>Student Information</h3>
                  <p><strong>Name:</strong> {claim.student?.name || "Unknown"}</p>
                  <p><strong>Email:</strong> {claim.student?.email || "Unavailable"}</p>
                  <p>
                    <strong>Submitted:</strong>{" "}
                    {claim.createdAt ? new Date(claim.createdAt).toLocaleString("en-GB") : "Unavailable"}
                  </p>
                </div>
              </div>

              <div className="student-explanation">
                <h3>Why does this item belong to the student?</h3>
                <p>{claim.description}</p>
              </div>

              {claim.staffNote && (
                <p className="staff-old-note">
                  <strong>Staff Note:</strong> {claim.staffNote}
                </p>
              )}

              {claim.status === "Under Review" && (
                <div className="staff-decision">
                  <label>Staff Note (Optional)</label>
                  <textarea
                    rows="3"
                    value={notes[claim._id] || ""}
                    onChange={(e) =>
                      setNotes({
                        ...notes,
                        [claim._id]: e.target.value,
                      })
                    }
                    placeholder="Write a note for the student..."
                  />

                  <div className="staff-buttons">
                    <button
                      className="approve-button"
                      onClick={() => handleDecision(claim._id, "Approved")}
                      disabled={processingId === claim._id}
                    >
                      {processingId === claim._id ? "Processing..." : "Approve"}
                    </button>

                    <button
                      className="reject-button"
                      onClick={() => handleDecision(claim._id, "Rejected")}
                      disabled={processingId === claim._id}
                    >
                      {processingId === claim._id ? "Processing..." : "Reject"}
                    </button>
                  </div>
                </div>
              )}

              {claim.status === "Approved" && (
                <div className="staff-return-section">
                  <p>The claim is approved. Confirm here after the student collects the item.</p>
                  <button
                    className="return-button"
                    onClick={() => handleReturn(claim._id)}
                    disabled={processingId === claim._id}
                  >
                    {processingId === claim._id ? "Processing..." : "Mark as Returned to Owner"}
                  </button>
                </div>
              )}

              {claim.status === "Rejected" && (
                <div className="staff-block-section">
                  <p className="staff-finished">This request was rejected.</p>
                  {claim.student?.isBlocked ? (
                    <div>
                      <p className="staff-blocked-label">This Student account is blocked.</p>
                      <button
                        className="unblock-button"
                        onClick={() => handleStudentBlock(claim, false)}
                        disabled={processingId === claim._id}
                      >
                        {processingId === claim._id ? 'Processing...' : 'Unblock Student'}
                      </button>
                    </div>
                  ) : (
                    <button
                      className="block-button"
                      onClick={() => handleStudentBlock(claim, true)}
                      disabled={processingId === claim._id}
                    >
                      {processingId === claim._id ? 'Processing...' : 'Block Student'}
                    </button>
                  )}
                </div>
              )}

              {claim.status === "Returned" && (
                <p className="staff-finished">The item was returned to its owner successfully.</p>
              )}
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default StaffClaims;
