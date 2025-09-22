import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem("token"); // clear JWT
    navigate("/login"); // redirect back to login page
  }, [navigate]);

  return <p>Logging out...</p>;
}
