import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API =
  (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim()) ||
  "http://localhost:5000";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", mot_de_passe: "" });
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true); // ← évite le ping-pong

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Au montage : si déjà connecté admin → on va au dashboard (une seule fois)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await fetch(`${API}/admin/auth/me`, {
          credentials: "include",
        });
        const d = await r.json();
        if (!alive) return;
        if (d?.ok === true) {
          navigate("/admin/dashboard", { replace: true });
        }
      } catch {
        /* ignore */
      } finally {
        if (alive) setChecking(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`);

      // Vérifie que la session ADMIN (admin_*) existe bien
      const check = await fetch(`${API}/admin/auth/me`, {
        credentials: "include",
      });
      const me = await check.json().catch(() => ({}));
      if (!me?.ok) {
        setError("Accès admin requis.");
        return;
      }

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Connexion impossible.");
    }
  };
  // Pendant la vérification initiale, ne rien rediriger/rendre de contradictoire
  if (checking) {
    return (
      <div className="container py-5" style={{ maxWidth: 420 }}>
        <h3 className="mb-3">Connexion administrateur</h3>
        <div className="text-muted">Vérification de session…</div>
      </div>
    );
  }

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
