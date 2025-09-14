// src/AdminLogin.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
// const API = process.env.REACT_APP_API_URL;                 // ← on n'utilise plus cette variable
import { jfetch } from "./api";                           // ← on passe par api.js

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", mot_de_passe: "" });
  const [error, setError] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // const res = await fetch(`${API}/login`, {              // ← ANCIEN (provoquait undefined/login)
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   credentials: "include",
      //   body: JSON.stringify(form),
      // });
      // const data = await res.json();
      // if (!res.ok) throw new Error(data.error || "Email ou mot de passe invalide");

      const data = await jfetch("/login", {                    // ← NOUVEAU (URL relative + cookies)
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (data.role !== "admin") {
        setError("Accès refusé : vous n'êtes pas administrateur.");
        return;
      }

      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Connexion impossible.");
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 420 }}>
      <h3 className="mb-3">Connexion administrateur</h3>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <form onSubmit={onSubmit} noValidate>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            name="email"
            value={form.email}
            onChange={onChange}
            placeholder="admin@exemple.com"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Mot de passe</label>
          <input
            type="password"
            className="form-control"
            name="mot_de_passe"
            value={form.mot_de_passe}
            onChange={onChange}
            required
          />
        </div>

        <button className="btn btn-primary w-100" type="submit">
          Se connecter
        </button>
      </form>
    </div>
  );
}
