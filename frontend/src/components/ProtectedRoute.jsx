import { jwtDecode } from "jwt-decode";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = jwtDecode(token);

    if (decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      return <Navigate to="/login" replace />;
    }

    return children;
  } catch (err) {
    console.error("❌ Invalid token:", err);
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;
