import mongoose from "mongoose";
import dotenv from "dotenv";
import Item from "./models/Item.js";

dotenv.config();

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bookstore");

const seedItems = [
  { title: "Book A", description: "A test book", price: 10, image: "" },
  { title: "Laptop", description: "A test laptop", price: 500, image: "" },
];

const seedDB = async () => {
  try {
    await Item.deleteMany({});
    const inserted = await Item.insertMany(seedItems);
    console.log("✅ Seeded:", inserted);
  } catch (err) {
    console.error("❌ Seed error:", err);
  } finally {
    mongoose.connection.close();
  }
};

seedDB();
