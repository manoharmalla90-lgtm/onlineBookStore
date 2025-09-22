// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BACKEND_URL, API } from "../utils/api";

const Dashboard = () => {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    price: "",
    condition: "",
    image: null,
  });

  const navigate = useNavigate();

  // ✅ Fetch user items
  const fetchItems = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage("❌ Please login to view your dashboard");
        setMessageType("error");
        return;
      }

      const res = await API.get("/items/my", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setItems(res.data);
    } catch (err) {
      console.error("Error fetching items:", err);
      setMessage(`❌ ${err.response?.data?.message || "Failed to load items"}`);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete item
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      const token = localStorage.getItem("token");
      await API.delete(`/items/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setItems(items.filter((item) => item._id !== id));
      setMessage("✅ Item deleted successfully");
      setMessageType("success");
    } catch (err) {
      console.error("Error deleting item:", err);
      setMessage(`❌ ${err.response?.data?.message || "Failed to delete item"}`);
      setMessageType("error");
    }
  };

  // ✅ Start editing
  const handleEdit = (item) => {
    setEditingItem(item._id);
    setFormData({
      title: item.title,
      description: item.description,
      category: item.category,
      price: item.price,
      condition: item.condition,
      image: null,
    });
  };

  // ✅ Save edit
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");

      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("category", formData.category);
      data.append("price", formData.price);
      data.append("condition", formData.condition);
      if (formData.image) data.append("image", formData.image);

      const res = await API.put(`/items/${editingItem}`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setItems(
        items.map((item) => (item._id === editingItem ? res.data.item : item))
      );

      setMessage("✅ Item updated successfully");
      setMessageType("success");
      setEditingItem(null);
      setFormData({
        title: "",
        description: "",
        category: "",
        price: "",
        condition: "",
        image: null,
      });
    } catch (err) {
      console.error("Error updating item:", err);
      setMessage(`❌ ${err.response?.data?.message || "Failed to update item"}`);
      setMessageType("error");
    }
  };

  // ✅ Notifications → chat
  const handleNotificationClick = (senderId) => {
    navigate(`/chat?seller=${senderId}`);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h2 className="text-3xl font-bold mb-6 text-center">📦 My Dashboard</h2>

      {message && (
        <p
          className={`mb-4 text-center font-semibold ${
            messageType === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}

      {/* 🔔 Notifications */}
      {notifications.length > 0 && (
        <div className="mb-6 p-4 bg-yellow-100 border rounded-lg shadow">
          <h3 className="font-bold mb-3">🔔 New Messages</h3>
          {notifications.map((n, idx) => (
            <div key={idx} className="flex justify-between items-center mb-2">
              <span>{n.text}</span>
              <button
                onClick={() => handleNotificationClick(n.senderId)}
                className="text-blue-600 hover:underline"
              >
                Open Chat
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 🌀 Loading / Items */}
      {loading ? (
        <p className="text-gray-500 text-center">Loading your items...</p>
      ) : items.length === 0 ? (
        <p className="text-gray-600 text-center">No items posted yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item._id}
              className="bg-white shadow-md rounded-lg p-4 border hover:shadow-lg transition"
            >
              {item.imageUrl && (
                <img
                  src={`${BACKEND_URL}/uploads/${item.imageUrl}`}
                  alt={item.title}
                  className="w-full h-40 object-cover rounded mb-3"
                />
              )}
              <h3 className="text-xl font-semibold">{item.title}</h3>
              <p className="text-gray-700">{item.description}</p>
              <p className="text-gray-500">Category: {item.category}</p>
              <p className="text-green-600 font-bold">₹{item.price}</p>
              <p className="text-sm text-gray-400">Condition: {item.condition}</p>
              <p className="text-sm text-gray-500 mt-1">
                Seller: {item.seller?.email || "Unknown"}
              </p>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => handleEdit(item)}
                  className="flex-1 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  ✏ Edit
                </button>
                <button
                  onClick={() => handleDelete(item._id)}
                  className="flex-1 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  🗑 Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ✏ Edit Form */}
      {editingItem && (
        <div className="mt-8 p-6 border rounded-lg bg-white shadow-lg max-w-xl mx-auto">
          <h3 className="text-xl font-bold mb-4 text-center">✏ Edit Item</h3>
          <form onSubmit={handleUpdate} className="space-y-4">
            <input
              type="text"
              placeholder="Title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-400"
              required
            />
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-400"
              required
            />
            <input
              type="text"
              placeholder="Category"
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-400"
              required
            />
            <input
              type="number"
              placeholder="Price"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-400"
              required
            />
            <input
              type="text"
              placeholder="Condition"
              value={formData.condition}
              onChange={(e) =>
                setFormData({ ...formData, condition: e.target.value })
              }
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-400"
              required
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFormData({ ...formData, image: e.target.files[0] })
              }
              className="w-full"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                ✅ Save
              </button>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="flex-1 bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                ❌ Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
