// src/Login.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [err, setErr] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      // const res = await fetch(`${process.env.REACT_APP_API_URL}/login`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email, mot_de_passe: motDePasse }),
      // });

      const res = await fetch(`/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // <- IMPORTANT : envoie/pose le cookie de session
        body: JSON.stringify({ email, mot_de_passe: motDePasse }),
      });

      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `Erreur ${res.status}`);
      }

      nav("/products"); // où tu veux rediriger
    } catch (e) {
      setErr(e.message || "Connexion impossible.");
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: 480 }}>
      <h3 className="mb-3">Connexion</h3>

      {err && <div className="alert alert-danger">{err}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Mot de passe</label>
          <input
            type="password"
            className="form-control"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>
        <div className="text-center mt-3">
          <Link to="/forgot-password" className="small text-decoration-none">
            Mot de passe oublié ?
          </Link>
        </div>

        <button className="btn btn-primary">Se connecter</button>
      </form>
    </div>
  );
}
