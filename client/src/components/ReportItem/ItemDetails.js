
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ItemDetails.css";

function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("user"));
  } catch {
    currentUser = null;
  }

  const itemUserId =
    typeof item?.user === "object" ? item.user?._id : item?.user;

  const currentUserId = currentUser?._id || currentUser?.id;

  const isOwner =
    itemUserId &&
    currentUserId &&
    String(itemUserId) === String(currentUserId);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/items/${id}`
        );

        setItem(response.data.data);
      } catch (err) {
        setError("Unable to load item details.");
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  const handleMarkReturned = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      setUpdating(true);

      await axios.put(
        `http://localhost:5000/api/items/${id}`,
        { status: "Returned" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setItem((previousItem) => ({
        ...previousItem,
        status: "Returned",
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update item status."
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <p>Loading item details...</p>;
  if (error && !item) return <p>{error}</p>;
  if (!item) return <p>Item not found.</p>;

  return (
    <div className="item-details-page">
      <div className="item-details-container">

        <button
          className="back-button"
          onClick={() => navigate("/search")}
        >
          Back to Search
        </button>

        <h1>Item Details</h1>

        {item.image && item.image !== "no-photo.jpg" ? (
          <img
            src={`http://localhost:5000/uploads/${item.image}`}
            alt={item.title}
            className="item-details-image"
          />
        ) : (
          <div className="item-details-no-image">
            No Image Available
          </div>
        )}

        <div className="item-details-info">
          <h2>{item.title}</h2>

          <p><strong>Description:</strong> {item.description}</p>
          <p><strong>Category:</strong> {item.category}</p>
          <p><strong>Type:</strong> {item.type}</p>
          <p><strong>Status:</strong> {item.status}</p>

          <p>
            <strong>Date & Time:</strong>{" "}
            {item.createdAt
              ? new Date(item.createdAt).toLocaleString("en-GB")
              : "Unavailable"}
          </p>

          <p>
            <strong>Reported by:</strong>{" "}
            {item.user?.name || "Unknown"}
          </p>
        </div>

        {isOwner && (
          <button
            className="returned-btn details-return-btn"
            onClick={handleMarkReturned}
            disabled={item.status === "Returned" || updating}
          >
            {updating
              ? "Updating..."
              : item.status === "Returned"
              ? "Returned"
              : "Mark as Returned"}
          </button>
        )}

        {error && <p className="details-error">{error}</p>}

      </div>
    </div>
  );
}

export default ItemDetails;
