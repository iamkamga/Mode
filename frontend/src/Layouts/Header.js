import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import "../css/style.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Header() {
  const [prenom, setPrenom] = useState(null);

  useEffect(() => {
    const storedPrenom = localStorage.getItem("prenom");
    if (storedPrenom) {
      setPrenom(storedPrenom);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("prenom");
    window.location.reload();
  };

  {
    /* HEADER */
  }
  return (
    <header className="container-fluid header">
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
                <a href="/wishlist" className="nav-link text-dark">
                  <i className="bi bi-heart d-none d-lg-inline"></i>
                  <span className="d-inline d-lg-none">Wishlist</span>
                </a>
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
                      <i className="bi bi-person-plus-fill me-1"></i>
                      S'inscrire
                    </Link>
                  </li>
                  <li className="nav-item ms-3">
                    <Link to="/login" className="nav-link text-dark">
                      <i className="bi bi-box-arrow-in-right me-1"></i>
                      Se connecter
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
