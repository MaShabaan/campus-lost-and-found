import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./ItemsList.css";

const API_URL = process.env.REACT_APP_API_URL;

function ItemsList() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("user"));
  } catch (err) {
    currentUser = null;
  }

  const getItems = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/api/items`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setItems(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load items.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getItems();
  }, [getItems]);

  const isOwner = (item) => {
    const itemUserId = item.user?._id || item.user;
    const currentUserId = currentUser?._id || currentUser?.id;

    return String(itemUserId) === String(currentUserId);
  };

  const isStaff = currentUser?.role === "staff";

  const canClaim = (item) => {
    return (
      currentUser?.role === "student" &&
      item.type === "Found" &&
      item.status === "Active" &&
      !isOwner(item)
    );
  };

  const getImageUrl = (image) => {
    if (!image || image === "no-photo.jpg") {
      return "";
    }

    return `${API_URL}/uploads/${image}`;
  };

  const filteredItems = items.filter((item) => {
    const searchText = search.toLowerCase();
    const matchesSearch =
      item.title?.toLowerCase().includes(searchText) ||
      item.description?.toLowerCase().includes(searchText);
    const matchesCategory = !category || item.category === category;
    const matchesType = !type || item.type === type;

    return matchesSearch && matchesCategory && matchesType;
  });

  const openItem = (itemId) => {
    navigate(`/items/${itemId}`);
  };

  const handleDeleteItem = async (event, item) => {
    event.stopPropagation();

    const confirmed = window.confirm(
      `Delete "${item.title}"? This will also remove its claim requests.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(item._id);
      setActionMessage("");
      setActionError("");

      await axios.delete(`${API_URL}/api/items/${item._id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      setItems((oldItems) => oldItems.filter((oldItem) => oldItem._id !== item._id));
      setActionMessage("Item deleted successfully.");
    } catch (err) {
      setActionError(err.response?.data?.message || "Unable to delete this item.");
    } finally {
      setDeletingId("");
    }
  };

  const getStatusLabel = (status) => {
    return status === "Returned" ? "Returned to Owner" : status || "Active";
  };

  return (
    <div className="items-page">
      <header className="items-header">
        <span>DISCOVER CAMPUS ITEMS</span>
        <h1>Lost & Found Items</h1>
        <p>Browse reported items and find what you are looking for.</p>
      </header>

      <section className="items-container">
        <div className="items-toolbar">
          <input
            type="text"
            placeholder="Search by item name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Books">Books</option>
            <option value="ID Cards">ID Cards</option>
            <option value="Keys">Keys</option>
            <option value="Wallets">Wallets</option>
            <option value="Clothing">Clothing</option>
            <option value="Other">Other</option>
          </select>

          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Lost & Found</option>
            <option value="Lost">Lost</option>
            <option value="Found">Found</option>
          </select>
        </div>

        <div className="items-count">
          Showing <strong>{filteredItems.length}</strong> of <strong>{items.length}</strong> items
        </div>

        {actionMessage && <p className="items-action-message">{actionMessage}</p>}
        {actionError && <p className="items-action-error">{actionError}</p>}

        {loading ? (
          <div className="items-message">Loading items...</div>
        ) : error ? (
          <div className="items-error">
            {error}
            <button onClick={getItems}>Try Again</button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="items-empty">
            <div>🔍</div>
            <h2>No Items Found</h2>
            <p>There are no items matching your search.</p>
            <button onClick={() => navigate("/report")}>Report an Item</button>
          </div>
        ) : (
          <div className="items-grid">
            {filteredItems.map((item) => (
              <article
                className="item-card"
                key={item._id}
                role="button"
                tabIndex={0}
                onClick={() => openItem(item._id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.target === e.currentTarget) {
                    openItem(item._id);
                  }
                }}
              >
                <div className="item-image">
                  {getImageUrl(item.image) ? (
                    <img src={getImageUrl(item.image)} alt={item.title} />
                  ) : (
                    <div className="item-no-image">
                      📦
                      <span>No Image</span>
                    </div>
                  )}

                  <span className={`item-type ${item.type === "Lost" ? "lost" : "found"}`}>
                    {item.type}
                  </span>
                </div>

                <div className="item-content">
                  <span className="item-category">{item.category}</span>
                  <h3>{item.title}</h3>
                  <p className="item-description">{item.description}</p>

                  <div className="item-details">
                    <span>Status:</span>
                    <strong className={`item-status ${String(item.status).toLowerCase()}`}>
                      {getStatusLabel(item.status)}
                    </strong>
                  </div>

                  <div className="item-details">
                    <span>Posted by:</span>
                    <strong>{item.user?.name || "Unknown User"}</strong>
                  </div>

                  <div className="item-date">
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                  </div>

                  <div className="item-card-actions">
                    <button
                      className="view-item-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        openItem(item._id);
                      }}
                    >
                      View Details
                    </button>

                    {canClaim(item) && (
                      <button
                        className="claim-item-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          openItem(item._id);
                        }}
                      >
                        Claim This Item
                      </button>
                    )}

                    {isStaff && (
                      <button
                        className="delete-item-btn"
                        onClick={(e) => handleDeleteItem(e, item)}
                        disabled={deletingId === item._id}
                      >
                        {deletingId === item._id ? "Deleting..." : "Delete Item"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="items-footer">
        Campus Lost & Found © 2026
      </footer>
    </div>
  );
}

export default ItemsList;
