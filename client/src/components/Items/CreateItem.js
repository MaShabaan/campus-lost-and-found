
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./CreateItem.css";

const CreateItem = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    type: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const data = new FormData();

    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("category", formData.category);
    data.append("type", formData.type);

    if (image) {
      data.append("image", image);
    }

    setLoading(true);

    try {
      await axios.post(
        "http://localhost:5000/api/items",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      navigate("/items");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );

      if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-item-page">

      <nav className="create-navbar">
        <Link to="/" className="create-logo">
          Campus <span>Lost & Found</span>
        </Link>

        <Link to="/items" className="back-items">
          Browse Items
        </Link>
      </nav>

      <div className="create-container">

        <div className="create-heading">
          <span>SHARE WITH YOUR COMMUNITY</span>

          <h1>Create New Item</h1>

          <p>
            Report a lost or found item and help someone
            reconnect with their belongings.
          </p>
        </div>

        <form className="create-form" onSubmit={handleSubmit}>

          {error && (
            <div className="create-error">
              {error}
            </div>
          )}

          <div className="create-field">
            <label>Item Title</label>

            <input
              type="text"
              name="title"
              placeholder="Example: Black Samsung Phone"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="create-field">
            <label>Description</label>

            <textarea
              name="description"
              placeholder="Describe the item..."
              value={formData.description}
              onChange={handleChange}
              rows="5"
              required
            />
          </div>

          <div className="create-row">

            <div className="create-field">
              <label>Category</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>
                <option value="Electronics">Electronics</option>
                <option value="Books">Books</option>
                <option value="ID Cards">ID Cards</option>
                <option value="Keys">Keys</option>
                <option value="Wallets">Wallets</option>
                <option value="Clothing">Clothing</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="create-field">
              <label>Item Type</label>

              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="">Select Type</option>
                <option value="Lost">Lost</option>
                <option value="Found">Found</option>
              </select>
            </div>

          </div>

          <div className="create-field">
            <label>Item Image (Optional)</label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            <small>
              JPG, PNG or WEBP — Maximum size 5 MB.
            </small>
          </div>

          {preview && (
            <div className="image-preview">
              <img src={preview} alt="Item preview" />
            </div>
          )}

          <button
            type="submit"
            className="create-submit"
            disabled={loading}
          >
            {loading ? "Creating Item..." : "Create Item"}
          </button>

          <Link to="/items" className="cancel-create">
            Cancel
          </Link>

        </form>
      </div>

    </div>
  );
};

export default CreateItem;
