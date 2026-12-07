
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Search.css";


const Search = () => {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const navigate = useNavigate();

  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("user"));
  } catch {
    currentUser = null;
  }

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSearched(true);

    try {
      const params = {};

      if (title.trim()) params.title = title.trim();
      if (category) params.category = category;
      if (type) params.type = type;
      if (status) params.status = status;

      const response = await axios.get(
        "http://localhost:5000/api/items",
        { params }
      );

      setItems(response.data.data || []);
    } catch (err) {
      setError("Unable to load items. Please try again.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTitle("");
    setCategory("");
    setType("");
    setStatus("");
    setItems([]);
    setError("");
    setSearched(false);
    setSelectedItem(null);
  };

  const handleMarkReturned = async (itemId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      setUpdatingId(itemId);

      await axios.put(
        `http://localhost:5000/api/items/${itemId}`,
        { status: "Returned" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setItems((previousItems) =>
        previousItems.map((item) =>
          item._id === itemId
            ? { ...item, status: "Returned" }
            : item
        )
      );

      if (selectedItem?._id === itemId) {
        setSelectedItem((previousItem) => ({
          ...previousItem,
          status: "Returned",
        }));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update item status. Please try again."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isItemOwner = (item) => {
    const itemUserId =
      typeof item.user === "object" ? item.user?._id : item.user;

    const currentUserId = currentUser?._id || currentUser?.id;

    return (
      itemUserId &&
      currentUserId &&
      String(itemUserId) === String(currentUserId)
    );
  };

  return (
    <div className="search-page">
      <main className="search-main">
        <section className="search-intro">
          <span className="search-eyebrow">CAMPUS COMMUNITY</span>
          <h1>Find What You've Lost</h1>
          <p>
            Search for lost and found belongings across your campus.
            Let's help you reconnect with your items.
          </p>
        </section>

        <form className="search-form" onSubmit={handleSearch}>
          <h2>Search Items</h2>
          <p className="search-form-description">
            Use the filters below to find an item.
          </p>

          <div className="search-fields">
            <div className="search-field search-field-full">
              <label htmlFor="item-title">Item Name</label>
              <input
                id="item-title"
                type="text"
                placeholder="Enter item name..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="search-field">
              <label htmlFor="item-category">Category</label>
              <select
                id="item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {[
                  "Electronics",
                  "Books",
                  "ID Cards",
                  "Keys",
                  "Wallets",
                  "Clothing",
                  "Other",
                ].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="search-field">
              <label htmlFor="item-type">Item Type</label>
              <select
                id="item-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="">Lost and Found</option>
                <option value="Lost">Lost</option>
                <option value="Found">Found</option>
              </select>
            </div>

            <div className="search-field search-field-full">
              <label htmlFor="item-status">Status</label>
              <select
                id="item-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Claimed">Claimed</option>
                <option value="Returned">Returned</option>
              </select>
            </div>
          </div>

          <div className="search-buttons">
            <button
              type="submit"
              className="search-submit"
              disabled={loading}
            >
              {loading ? "Searching..." : "Search Items"}
            </button>

            <button
              type="button"
              className="search-reset"
              onClick={handleReset}
            >
              Clear Filters
            </button>
          </div>
        </form>

        <section className="search-results">
          <div className="results-heading">
            <h2>Search Results</h2>
            <span>{items.length} Items Found</span>
          </div>

          {loading && (
            <p className="search-message">Loading items...</p>
          )}

          {error && (
            <p className="search-error">{error}</p>
          )}

          {!loading && searched && !error && items.length === 0 && (
            <div className="search-empty">
              <h3>No Items Found</h3>
              <p>Try changing your filters and searching again.</p>
            </div>
          )}

          {!loading && !searched && (
            <div className="search-empty">
              <h3>Start Your Search</h3>
              <p>Enter an item name or choose a filter above.</p>
            </div>
          )}

          <div className="search-items-grid">
            {items.map((item) => (
              <article className="search-item-card" key={item._id}>
                {item.image && item.image !== "no-photo.jpg" ? (
                  <img
                    src={`http://localhost:5000/uploads/${item.image}`}
                    alt={item.title}
                    className="search-item-image"
                  />
                ) : (
                  <div className="search-no-image">
                    No Image Available
                  </div>
                )}

                <div className="search-item-body">
                  <h3>{item.title}</h3>

                  <p className="search-item-description">
                    {item.description}
                  </p>

                  <div className="search-item-details">
                    <p>
                      <strong>Category:</strong> {item.category}
                    </p>
                    <p>
                      <strong>Type:</strong> {item.type}
                    </p>
                    <p>
                      <strong>Status:</strong> {item.status}
                    </p>
                    <p>
                      <strong>Date & Time:</strong>{" "}
                      {formatDate(item.createdAt)}
                    </p>
                  </div>

                  <div className="search-card-buttons">
                  <button
  type="button"
  onClick={() => navigate(`/items/${item._id}`)}
    className="view-details-btn"
>
  View Details
</button>

                   {isItemOwner(item) && (
  <button
    type="button"
    className="returned-btn"
    onClick={() => handleMarkReturned(item._id)}
    disabled={item.status === "Returned" || updatingId === item._id}
  >
    {updatingId === item._id
      ? "Updating..."
      : item.status === "Returned"
      ? "Returned"
      : "Mark as Returned"}
  </button>
)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {selectedItem && (
        <div
          className="details-overlay"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="details-close"
              onClick={() => setSelectedItem(null)}
            >
              &times;
            </button>

            <h2>{selectedItem.title}</h2>

            {selectedItem.image &&
            selectedItem.image !== "no-photo.jpg" ? (
              <img
                src={`http://localhost:5000/uploads/${selectedItem.image}`}
                alt={selectedItem.title}
                className="details-image"
              />
            ) : (
              <div className="search-no-image">
                No Image Available
              </div>
            )}

            <p>
              <strong>Description:</strong> {selectedItem.description}
            </p>
            <p>
              <strong>Category:</strong> {selectedItem.category}
            </p>
            <p>
              <strong>Type:</strong> {selectedItem.type}
            </p>
            <p>
              <strong>Status:</strong> {selectedItem.status}
            </p>
            <p>
              <strong>Date & Time:</strong>{" "}
              {formatDate(selectedItem.createdAt)}
            </p>
            <p>
              <strong>Reported by:</strong>{" "}
              {selectedItem.user?.name || "Unknown"}
            </p>

            {selectedItem.status === "Active" &&
              isItemOwner(selectedItem) && (
                <button
                  type="button"
                  className="returned-btn details-return-btn"
                  onClick={() => handleMarkReturned(selectedItem._id)}
                  disabled={updatingId === selectedItem._id}
                >
                  {updatingId === selectedItem._id
                    ? "Updating..."
                    : "Mark as Returned"}
                </button>
              )}
          </div>
        </div>
      )}

      <footer className="search-footer">
        Campus Lost & Found - Helping you find what matters.
      </footer>
    </div>
  );
};

export default Search;

