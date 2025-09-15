import { Link, useNavigate } from "react-router-dom";
import React, { useEffect, useState, useRef } from "react";
import "../css/style.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/css/bootstrap.min.css";

const API =
  (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim()) ||
  "http://localhost:5000";

export default function Header() {
  const navigate = useNavigate();
  const [prenom, setPrenom] = useState(null);
  const didRun = useRef(false);
  //const navigate = useNavigate();

  // Lire l'état d'auth côté client via la session (cookie)
  useEffect(() => {
    if (didRun.current) return; // ← bloque le 2e passage en dev
    didRun.current = true;

    const cached = localStorage.getItem("prenom");
    if (cached) setPrenom(cached);

    let alive = true;
    (async () => {
      try {
        const r = await fetch(`${API}/auth/me`, { credentials: "include" });
        const d = await r.json();
        if (alive) setPrenom(d?.ok ? d.prenom || null : null);
      } catch {
        if (alive) setPrenom(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const refreshAuth = async () => {
      try {
        const r = await fetch(`${API}/auth/me`, { credentials: "include" });
        const d = await r.json();
        setPrenom(d?.ok ? d.prenom || null : null);
      } catch {
        setPrenom(null);
      }
    };

    window.addEventListener("auth-changed", refreshAuth);
    return () => window.removeEventListener("auth-changed", refreshAuth);
  }, []);

  // Déconnexion CLIENT UNIQUEMENT
  const handleLogout = async () => {
    try {
      await fetch(`${API}/logout-user`, {
        method: "POST",
        credentials: "include", // indispensable pour supprimer le cookie côté serveur
      });
    } catch {}
    localStorage.removeItem("prenom");

    // Pas besoin de garder le prénom en localStorage : tout vient de /auth/me
    setPrenom(null);
    window.dispatchEvent(new Event("auth-changed"));

    navigate("/home", { replace: true }); // ou window.location.reload() si tu préfères
  };

  return (
    <header className="header sticky-top ">
      <div className="d-flex justify-content-between align-items-center">
        <div className="align-items-center mt-3">
          <Link to="/home">
            <img
              src="/images/logo.png"
              alt="CasaMode Logo"
              style={{ height: "100px" }}
              className="m-3 logo"
            />
          </Link>
        </div>

        <h1
          className="text-center text-dark"
          style={{ fontFamily: "Lucida Calligraphy" }}
        >
          La mode qui te suit partout
        </h1>

        <nav className="navbar navbar-expand-lg navbar-dark p-0">
          <button
            className="navbar-toggler text-dark"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#menu"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="menu">
            <ul className="navbar-nav ms-auto d-flex align-items-center">
              <li className="nav-item">
                <Link to="/home" className="nav-link text-dark">
                  Accueil
                </Link>
              </li>
              <li className="nav-item">
                <a href="#" className="nav-link text-dark">
                  Nouveautés
                </a>
              </li>
              <li className="nav-item">
                <Link to="/contact" className="nav-link text-dark">
                  Contact
                </Link>
              </li>

              <li className="nav-item panier ms-3">
                <a href="#" className="nav-link text-dark">
                  <i className="bi bi-cart2 d-none d-lg-inline"></i>
                  <span className="d-inline d-lg-none">Panier</span>
                </a>
              </li>

              <li className="nav-item wishlist ms-3">
                <Link to="/wishlist" className="nav-link text-dark">
                  <i className="bi bi-heart d-none d-lg-inline"></i>
                  <span className="d-inline d-lg-none">Wishlist</span>
                </Link>
              </li>

              {prenom ? (
                <>
                  <li className="nav-item ms-3 d-flex align-items-center user-badge px-3 py-1">
                    <i className="bi bi-person text-dark me-2"></i>
                    <span className="text-dark fw-bold">{prenom}</span>
                  </li>
                  <li className="nav-item ms-3">
                    <button
                      className="btn btn-outline-dark btn-sm"
                      onClick={handleLogout}
                    >
                      Déconnexion
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item ms-3">
                    <Link to="/signup" className="nav-link text-dark">
                      <i className="bi bi-person-plus-fill me-1"></i> S'inscrire
                    </Link>
                  </li>
                  <li className="nav-item ms-3">
                    <Link to="/login" className="nav-link text-dark">
                      <i className="bi bi-box-arrow-in-right me-1"></i> Se
                      connecter
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </nav>
      </div>
    </header>
  );
}
