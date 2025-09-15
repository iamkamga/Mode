import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API =
  (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim()) ||
  "http://localhost:5000";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState(""); // ← pas de valeur par défaut
  const [motDePasse, setMotDePasse] = useState("");
  const [err, setErr] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // cookie de session
        body: JSON.stringify({ email, mot_de_passe: motDePasse }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Erreur ${res.status}`);

      // garder l’affichage du prénom côté UI
      if (data?.prenom) localStorage.setItem("prenom", data.prenom);

      window.location.assign("/home");
    } catch (e) {
      setErr(e.message || "Connexion impossible.");
    }
  };

  return (
    <div
      style={{ minHeight: "100vh", background: "#2e2e2e" }}
      className="d-flex align-items-center"
    >
      <div className="container">
        <div className="mx-auto" style={{ maxWidth: 540 }}>
          <div className="card shadow-lg border-0" style={{ borderRadius: 12 }}>
            <div className="card-body p-4 p-md-5">
              <h2
                className="text-center mb-4"
                style={{ fontFamily: "Times New Roman, serif", fontSize: 32 }}
              >
                Se connecter
              </h2>

              {err && <div className="alert alert-danger">{err}</div>}

              {/* désactiver l’autofill agressif */}
              <form onSubmit={onSubmit} noValidate autoComplete="off">
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre@email.com"
                    autoComplete="off" // ← limite l’auto-remplissage
                    name="email_login" // ← nom différent des forms sauvegardés
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Mot de passe</label>
                  <input
                    type="password"
                    className="form-control"
                    value={motDePasse}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    name="password_login"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn w-100"
                  style={{
                    background: "#ff8c00",
                    color: "#fff",
                    borderRadius: 9999,
                    padding: "10px 16px",
                    fontWeight: 600,
                  }}
                >
                  Se connecter
                </button>

                <div className="text-center mt-3">
                  <Link
                    to="/forgot-password"
                    className="small text-decoration-none"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
              </form>
            </div>
          </div>

          {/* espace sous la carte */}
          <div style={{ height: 40 }} />
        </div>
      </div>
    </div>
  );
}
