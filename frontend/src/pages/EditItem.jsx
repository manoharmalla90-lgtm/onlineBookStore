import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axios";

const EditItem = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Book",
    price: "",
    condition: "New",
    image: null,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch existing item
  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await axios.get(`/items/${id}`);
        setForm({
          title: res.data.title,
          description: res.data.description,
          category: res.data.category,
          price: res.data.price,
          condition: res.data.condition,
          image: null, // keep null unless uploading new one
        });
      } catch (err) {
        console.error("Error fetching item:", err);
        setError("Failed to load item");
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  // Handle text input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle file upload
  const handleFileChange = (e) => {
    setForm({ ...form, image: e.target.files[0] });
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const data = new FormData();
      data.append("title", form.title);
      data.append("description", form.description);
      data.append("category", form.category);
      data.append("price", form.price);
      data.append("condition", form.condition);
      if (form.image) data.append("image", form.image);

      await axios.put(`/items/${id}`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess("Item updated successfully!");
      setTimeout(() => navigate("/my-items"), 1500);
    } catch (err) {
      console.error("Error updating item:", err);
      setError(err.response?.data?.message || "Failed to update item");
    }
  };

  if (loading) {
    return <p className="text-center mt-10">Loading item...</p>;
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded px-8 pt-6 pb-8 w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-4">Edit Item</h2>

        {error && <p className="text-red-500 mb-2">{error}</p>}
        {success && <p className="text-green-500 mb-2">{success}</p>}

        <input
          type="text"
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={handleChange}
          className="border p-2 mb-2 w-full"
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          className="border p-2 mb-2 w-full"
          required
        />
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          className="border p-2 mb-2 w-full"
        >
          <option value="Book">Book</option>
          <option value="Engineering Item">Engineering Item</option>
          <option value="Other">Other</option>
        </select>
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          className="border p-2 mb-2 w-full"
          required
        />
        <select
          name="condition"
          value={form.condition}
          onChange={handleChange}
          className="border p-2 mb-2 w-full"
        >
          <option value="New">New</option>
          <option value="Used">Used</option>
        </select>
        <input
          type="file"
          onChange={handleFileChange}
          className="border p-2 mb-2 w-full"
        />
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full"
        >
          Update
        </button>
      </form>
    </div>
  );
};

export default EditItem;
