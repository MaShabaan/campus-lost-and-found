
import { useState } from "react";
import axios from "axios";
import "./ReportItem.css";

function ReportItem() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    type: "",
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login first.");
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

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/items`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("Your report has been submitted successfully!");

      setFormData({
        title: "",
        description: "",
        category: "",
        type: "",
      });

      setImage(null);

      e.target.reset();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-page">
      <div className="report-container">

        <div className="report-header">
          <h1>Report an Item</h1>
          <p>
            Help our campus community by reporting a lost or found item.
          </p>
        </div>

        <form className="report-form" onSubmit={handleSubmit}>

          <div className="report-group">
            <label>Item Title</label>
            <input
              type="text"
              name="title"
              placeholder="Enter item name"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="report-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe the item and any identifying details..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="report-row">

            <div className="report-group">
              <label>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                <option value="Electronics">Electronics</option>
                <option value="Books">Books</option>
                <option value="ID Cards">ID Cards</option>
                <option value="Keys">Keys</option>
                <option value="Wallets">Wallets</option>
                <option value="Clothing">Clothing</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="report-group">
              <label>Report Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="">Select type</option>
                <option value="Lost">Lost Item</option>
                <option value="Found">Found Item</option>
              </select>
            </div>

          </div>

          <div className="report-group">
            <label>Upload Item Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
            />
          </div>

          {message && (
            <p className="report-message">{message}</p>
          )}

          <button
            type="submit"
            className="report-submit"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Report"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default ReportItem;
