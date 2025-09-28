import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "../api/axios";

const ItemDetail = () => {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await axios.get(`/items/${id}`);
        setItem(res.data);
      } catch (err) {
        console.error("Error fetching item:", err);
        setError("Failed to load item");
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  if (loading) return <p className="text-center mt-6">Loading...</p>;
  if (error) return <p className="text-center text-red-500 mt-6">{error}</p>;
  if (!item) return <p className="text-center mt-6">Item not found.</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow-md rounded-lg mt-6">
      {item.image && (
        <img
          src={`http://localhost:5000/${item.image}`}
          alt={item.title}
          className="w-full h-64 object-cover rounded-md mb-4"
        />
      )}
      <h2 className="text-2xl font-bold mb-2">{item.title}</h2>
      <p className="text-gray-700 mb-2">{item.description}</p>
      <p className="text-gray-500">{item.category} · {item.condition}</p>
      <p className="text-blue-600 font-bold text-xl mt-3">₹{item.price}</p>

      {/* Chat Link */}
      <Link
        to={`/chat?seller=${item.seller}&product=${item._id}`}
        className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded"
      >
        Chat with Seller
      </Link>
    </div>
  );
};

export default ItemDetail;
