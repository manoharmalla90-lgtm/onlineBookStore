import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axios";

const MyItems = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch my items
  useEffect(() => {
    const fetchMyItems = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("You must be logged in to view your items.");
          setLoading(false);
          return;
        }

        const res = await axios.get("/items/my", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setItems(res.data);
      } catch (err) {
        console.error("Error fetching my items:", err);
        setError("Failed to load your items");
      } finally {
        setLoading(false);
      }
    };

    fetchMyItems();
  }, []);

  // Delete item
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`/items/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setItems(items.filter((item) => item._id !== id));
    } catch (err) {
      console.error("Error deleting item:", err);
      alert("Failed to delete item");
    }
  };

  // Edit item → navigate to edit page
  const handleEdit = (id) => {
    navigate(`/edit-item/${id}`);
  };

  return (
    <div className="p-6 min-h-screen bg-gray-100">
      <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
        My Items
      </h2>

      {loading && <p className="text-gray-600 text-center">Loading your items...</p>}
      {error && <p className="text-red-500 text-center">{error}</p>}

      {!loading && items.length === 0 && (
        <p className="text-gray-600 text-center">You haven’t posted any items yet.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item._id}
            className="bg-white shadow-md rounded-lg overflow-hidden border hover:shadow-lg transition"
          >
            {item.imageUrl ? (
              <img
                src={`http://localhost:5000/${item.imageUrl}`}
                alt={item.title}
                className="w-full h-48 object-cover"
              />
            ) : (
              <div className="w-full h-48 flex items-center justify-center bg-gray-200 text-gray-500">
                No Image
              </div>
            )}
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {item.title}
              </h3>
              <p className="text-gray-700 text-sm mt-1 line-clamp-2">
                {item.description}
              </p>
              <p className="text-gray-500 text-sm mt-1">
                {item.category} · {item.condition}
              </p>
              <p className="text-blue-600 font-bold mt-2">₹{item.price}</p>
              <p className="text-gray-500 text-sm mt-1">
                Seller: {item.seller?.username || "Unknown"}
              </p>

              <div className="flex justify-between mt-3">
                <Link
                  to={`/item/${item._id}`}
                  className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium py-1 px-3 rounded"
                >
                  View
                </Link>
                <button
                  onClick={() => handleEdit(item._id)}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium py-1 px-3 rounded"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(item._id)}
                  className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium py-1 px-3 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyItems;
