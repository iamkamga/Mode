import React from "react";
import { useNavigate } from "react-router-dom";

const API = process.env.REACT_APP_API_URL;

export default function AdminHeader({ prenom = "Admin" }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await fetch(`${API}/logout`, {
        method: "POST",
        credentials: "include", // Important pour la session
      });
      navigate("/admin/login");
    } catch (err) {
      console.error("Erreur logout:", err);
    }
  };

  return (
    <header className="d-flex justify-content-between align-items-center p-3 border-bottom bg-light">
      <h5 className="mb-0">👤 {prenom}</h5>
      <button
        className="btn btn-warning"
        onClick={handleLogout}
      >
        Déconnexion
      </button>
    </header>
  );
}
