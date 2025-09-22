import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react"; // icons
import { motion, AnimatePresence } from "framer-motion"; // animations

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    navigate("/login");
  };

  // ✅ Tailwind active/inactive styling
  const linkClass = ({ isActive }) =>
    isActive
      ? "bg-yellow-400 text-blue-900 px-3 py-1 rounded-full font-semibold block"
      : "hover:bg-blue-500 px-3 py-1 rounded-full transition block";

  return (
    <nav className="sticky top-0 z-50 bg-blue-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* ✅ Logo */}
          <h1 className="text-2xl font-bold flex items-center gap-2">
            📚 Online Bookstore
          </h1>

          {/* ✅ Desktop Menu */}
          <div className="hidden md:flex gap-4 items-center">
            <NavLink to="/" className={linkClass}>
              🏠 Home
            </NavLink>
            <NavLink to="/products" className={linkClass}>
              📖 Products
            </NavLink>
            <NavLink to="/marketplace" className={linkClass}>
              🛒 Marketplace
            </NavLink>
            <NavLink to="/sell" className={linkClass}>
              💲 Sell Item
            </NavLink>

            {token ? (
              <>
                <NavLink to="/dashboard" className={linkClass}>
                  📦 My Dashboard
                </NavLink>
                <NavLink to="/chat" className={linkClass}>
                  💬 Chat
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded-full font-semibold transition"
                >
                  🚪 Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>
                  🔑 Login
                </NavLink>
                <NavLink to="/register" className={linkClass}>
                  📝 Register
                </NavLink>
              </>
            )}
          </div>

          {/* ✅ Mobile Hamburger */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="focus:outline-none"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Mobile Menu with animation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="md:hidden bg-blue-700 px-4 pb-4 flex flex-col gap-2 overflow-hidden"
          >
            <NavLink to="/" className={linkClass} onClick={() => setIsOpen(false)}>
              🏠 Home
            </NavLink>
            <NavLink to="/products" className={linkClass} onClick={() => setIsOpen(false)}>
              📖 Products
            </NavLink>
            <NavLink to="/marketplace" className={linkClass} onClick={() => setIsOpen(false)}>
              🛒 Marketplace
            </NavLink>
            <NavLink to="/sell" className={linkClass} onClick={() => setIsOpen(false)}>
              💲 Sell Item
            </NavLink>

            {token ? (
              <>
                <NavLink to="/dashboard" className={linkClass} onClick={() => setIsOpen(false)}>
                  📦 My Dashboard
                </NavLink>
                <NavLink to="/chat" className={linkClass} onClick={() => setIsOpen(false)}>
                  💬 Chat
                </NavLink>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded-full font-semibold transition text-left"
                >
                  🚪 Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass} onClick={() => setIsOpen(false)}>
                  🔑 Login
                </NavLink>
                <NavLink to="/register" className={linkClass} onClick={() => setIsOpen(false)}>
                  📝 Register
                </NavLink>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
