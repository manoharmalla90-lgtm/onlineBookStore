// src/pages/ItemsList.jsx
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { API, BACKEND_URL } from "../utils/api"; // ✅ named exports

const ItemsList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();

  const isMarketplace = location.pathname.includes("marketplace");

  useEffect(() => {
    const fetchItems = async () => {
      try {
        setLoading(true);
        const res = await API.get("/items");

        // Ensure we always get an array
        if (Array.isArray(res.data)) {
          setItems(res.data);
        } else if (Array.isArray(res.data.items)) {
          setItems(res.data.items);
        } else {
          console.warn("Unexpected items response:", res.data);
          setItems([]);
        }
      } catch (err) {
        console.error("❌ Error fetching items:", err.response?.data || err.message);
        setError("Failed to fetch items");
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  if (loading) return <p className="text-center mt-4">Loading items...</p>;
  if (error) return <p className="text-center mt-4 text-red-500">{error}</p>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">
        {isMarketplace ? "🛒 Marketplace" : "📖 Products"}
      </h2>

      {items.length === 0 ? (
        <p className="text-gray-600">
          {isMarketplace ? "No items listed yet." : "No products found."}
        </p>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item._id} className="border rounded-lg p-4 shadow-md bg-white">
              {item.imageUrl && (
                <img
                  src={item.imageUrl.startsWith("http") ? item.imageUrl : `${BACKEND_URL}/${item.imageUrl}`}
                  alt={item.title}
                  className="w-full h-48 object-cover rounded-md mb-3"
                />
              )}

              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="text-gray-600">{item.description}</p>
              <p className={`font-bold ${isMarketplace ? "text-blue-600" : "text-green-600"}`}>
                ₹{item.price}
              </p>
              <p className="text-sm text-gray-500">
                Seller: {item.seller?.username || "Unknown"}
              </p>

              {item.seller?._id && (
                <Link
                  to={`/chat?seller=${item.seller._id}`}
                  className={`mt-3 inline-block ${
                    isMarketplace
                      ? "bg-blue-500 hover:bg-blue-600"
                      : "bg-green-500 hover:bg-green-600"
                  } text-white px-4 py-2 rounded-md transition`}
                >
                  💬 Chat with Seller
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ItemsList;
