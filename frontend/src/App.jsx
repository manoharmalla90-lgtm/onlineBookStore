import React from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import ChatRoom from "./pages/ChatRoom";
import SellerChatRoom from "./pages/SellerChatRoom";
// other imports ...

const App = () => {
  return (
    <>
      {/* Your Navbar component here if any */}

      <Routes>
        {/* Other routes */}
        
        {/* Buyer chat */}
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatRoom />
            </ProtectedRoute>
          }
        />

        {/* Seller chat dashboard */}
        <Route
          path="/seller-chat"
          element={
            <ProtectedRoute>
              <SellerChatRoom />
            </ProtectedRoute>
          }
        />

        {/* Add other routes like login, products, etc. */}
      </Routes>
    </>
  );
};

export default App;
