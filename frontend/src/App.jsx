import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ChatRoom from "./pages/ChatRoom";
import SellerChatRoom from "./pages/SellerChatRoom";
import SellItem from "./pages/SellItem"; 
import ProtectedRoute from "./components/ProtectedRoute"; 
import ItemsList from "./pages/ItemsList";

const App = () => {
  return (
    <>
      {/* ✅ Global Navbar */}
      <Navbar />

      {/* ✅ Routes */}
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<ItemsList />} />           {/* ✅ Home → ItemsList */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/marketplace" element={<ItemsList />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatRoom />
            </ProtectedRoute>
          }
        />
        <Route path="/seller-chat" element={<ProtectedRoute><SellerChatRoom /></ProtectedRoute>} />
        <Route
          path="/sell"
          element={
            <ProtectedRoute>
              <SellItem />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
};

export default App;
