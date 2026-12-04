
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./ItemsList.css";

const API_URL = "http://localhost:5000";

const ItemsList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/api/items`);

      setItems(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load items. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "" || item.category === category;

    const matchesType =
      type === "" || item.type === type;

    return matchesSearch && matchesCategory && matchesType;
  });

  const getImageUrl = (image) => {
    if (!image || image === "no-photo.jpg") {
      return null;
    }

    return `${API_URL}/uploads/${image}`;
  };

  return (
    <div className="items-page">

      <nav className="items-navbar">
        <Link to="/" className="items-logo">
          Campus <span>Lost & Found</span>
        </Link>

        <div className="items-nav-links">
          <Link to="/">Home</Link>
          <Link to="/create-item" className="items-add-btn">
            + Create Item
          </Link>
        </div>
      </nav>

      <header className="items-header">
        <span>DISCOVER CAMPUS ITEMS</span>
        <h1>All Items</h1>
        <p>
          Browse all lost and found items reported by our campus community.
        </p>
      </header>

      <section className="items-container">

        <div className="items-toolbar">

          <input
            type="text"
            placeholder="Search by item name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Books">Books</option>
            <option value="ID Cards">ID Cards</option>
            <option value="Keys">Keys</option>
            <option value="Wallets">Wallets</option>
            <option value="Clothing">Clothing</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">Lost & Found</option>
            <option value="Lost">Lost</option>
            <option value="Found">Found</option>
          </select>

        </div>

        <div className="items-count">
          Showing <strong>{filteredItems.length}</strong> of{" "}
          <strong>{items.length}</strong> items
        </div>

        {loading ? (
          <div className="items-message">
            Loading items...
          </div>
        ) : error ? (
          <div className="items-error">
            {error}
            <button onClick={fetchItems}>Try Again</button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="items-empty">
            <div>🔍</div>
            <h2>No Items Found</h2>
            <p>
              There are no items matching your search.
            </p>
            <Link to="/create-item">
              Create the First Item
            </Link>
          </div>
        ) : (
          <div className="items-grid">

            {filteredItems.map((item) => (
              <article className="item-card" key={item._id}>

                <div className="item-image">
                  {getImageUrl(item.image) ? (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="item-no-image">
                      📦
                      <span>No Image</span>
                    </div>
                  )}

                  <span
                    className={`item-type ${
                      item.type === "Lost" ? "lost" : "found"
                    }`}
                  >
                    {item.type}
                  </span>
                </div>

                <div className="item-content">

                  <span className="item-category">
                    {item.category}
                  </span>

                  <h3>{item.title}</h3>

                  <p className="item-description">
                    {item.description}
                  </p>

                  <div className="item-details">
                    <span>
                      Status:
                    </span>

                    <strong className={`item-status ${item.status?.toLowerCase()}`}>
                      {item.status || "Active"}
                    </strong>
                  </div>

                  <div className="item-details">
                    <span>Posted by:</span>
                    <strong>{item.user?.name || "Unknown User"}</strong>
                  </div>

                  <div className="item-date">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : ""}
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
};

export default ItemsList;
