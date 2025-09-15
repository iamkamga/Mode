
import React from "react";
import { useNavigate } from "react-router-dom";

const API =
  (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim()) ||
  "http://localhost:5000";

export default function AdminHeader({ prenom = "Admin" }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // IMPORTANT: route dédiée admin pour ne pas impacter la session client
      const res = await fetch(`${API}/logout-admin`, {
        method: "POST",
        credentials: "include",
      });
      // Même si le réseau coupe, on renvoie vers la page de login admin
      if (!res.ok) {
        console.warn("Logout admin non OK:", await res.text());
      }
    } catch (err) {
      console.error("Erreur logout admin:", err);
    } finally {
      navigate("/admin/login");
    }
  };

  return (
    <header className="d-flex justify-content-between align-items-center p-3 border-bottom bg-light">
      <h5 className="mb-0">👤 {prenom}</h5>
      <button className="btn btn-danger" onClick={handleLogout}>
        Déconnexion
      </button>
    </header>
  );
}
