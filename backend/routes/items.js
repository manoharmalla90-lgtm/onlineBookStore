import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import Item from "../models/Item.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Helper: delete old images
const deleteImageFile = (filePath) => {
  if (!filePath) return;
  const fullPath = path.resolve(filePath);
  fs.unlink(fullPath, (err) => {
    if (err) console.warn("⚠ Could not delete file:", err.message);
  });
};

// ---------------- POST: create item ----------------
router.post("/", auth, upload.single("image"), async (req, res) => {
  try {
    const { title, description, category, price, condition } = req.body;
    const newItem = new Item({
      title,
      description,
      category,
      price,
      condition,
      imageUrl: req.file ? `uploads/${req.file.filename}` : null,
      seller: req.user.id,
    });

    await newItem.save();
    const populatedItem = await newItem.populate("seller", "username email _id");
    res.status(201).json(populatedItem);
  } catch (err) {
    console.error("❌ Error saving item:", err);
    res.status(500).json({ message: "Failed to create item" });
  }
});

// ---------------- GET: all items ----------------
router.get("/", async (req, res) => {
  try {
    const items = await Item.find()
      .populate("seller", "username email _id")
      .sort({ createdAt: -1 });
    res.json(Array.isArray(items) ? items : []); // ✅ always array
  } catch (err) {
    console.error("❌ Error fetching items:", err);
    res.status(500).json({ message: "Failed to fetch items" });
  }
});

// ---------------- GET: logged-in user's items ----------------
router.get("/my", auth, async (req, res) => {
  try {
    const items = await Item.find({ seller: req.user.id })
      .populate("seller", "username email _id")
      .sort({ createdAt: -1 });
    res.json(Array.isArray(items) ? items : []);
  } catch (err) {
    console.error("❌ Error fetching user items:", err);
    res.status(500).json({ message: "Failed to fetch user items" });
  }
});

// ---------------- GET: single item by ID ----------------
router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("seller", "username email _id");
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (err) {
    console.error("❌ Error fetching item:", err);
    res.status(500).json({ message: "Failed to fetch item" });
  }
});

// ---------------- DELETE item ----------------
router.delete("/:id", auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (item.seller.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    if (item.imageUrl) deleteImageFile(item.imageUrl);
    await item.deleteOne();

    res.json({ message: "Item deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting item:", err);
    res.status(500).json({ message: "Failed to delete item" });
  }
});

// ---------------- UPDATE item ----------------
router.put("/:id", auth, upload.single("image"), async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (item.seller.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    item.title = req.body.title || item.title;
    item.description = req.body.description || item.description;
    item.category = req.body.category || item.category;
    item.price = req.body.price || item.price;
    item.condition = req.body.condition || item.condition;

    if (req.file) {
      if (item.imageUrl) deleteImageFile(item.imageUrl);
      item.imageUrl = `uploads/${req.file.filename}`;
    }

    await item.save();
    const populatedItem = await item.populate("seller", "username email _id");

    res.json({ message: "Item updated successfully", item: populatedItem });
  } catch (err) {
    console.error("❌ Error updating item:", err);
    res.status(500).json({ message: "Failed to update item" });
  }
});

export default router;
