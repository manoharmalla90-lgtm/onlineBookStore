import React, { useState, useEffect } from "react";
import axios from "axios";

const SellItem = ({ itemToEdit, onSuccess }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("");
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (itemToEdit) {
      setTitle(itemToEdit.title);
      setDescription(itemToEdit.description);
      setCategory(itemToEdit.category);
      setPrice(itemToEdit.price);
      setCondition(itemToEdit.condition);
      setImage(null); // don't preload old image
    }
  }, [itemToEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("You must be logged in to sell items");
        return;
      }

      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("price", price);
      formData.append("condition", condition);

      if (image) {
        formData.append("image", image);
      }

      let res;
      if (itemToEdit) {
        // ✅ UPDATE item
        res = await axios.put(
          `http://localhost:5000/api/items/${itemToEdit._id}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } else {
        // ✅ CREATE item
        res = await axios.post("http://localhost:5000/api/items", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        });
      }

      if (res.data) {
        alert(itemToEdit ? "Item updated!" : "Item created!");
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      console.error("Error submitting item:", err);
      alert("Something went wrong while saving the item.");
    }
  };

  return (
    <div className="sell-item-form">
      <h2>{itemToEdit ? "Edit Item" : "Sell a New Item"}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Condition"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          required
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
        />

        <button type="submit">
          {itemToEdit ? "Update Item" : "Sell Item"}
        </button>
      </form>
    </div>
  );
};

export default SellItem;
