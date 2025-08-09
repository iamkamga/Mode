import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./css/style.css";

function Home() {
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

  return (
    <div>
      {/* HEADER */}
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
                  <a href="#" className="nav-link text-dark">
                    Contact
                  </a>
                </li>
                <li className="nav-item panier ms-3">
                  <a href="#" className="nav-link text-dark">
                    <i className="bi bi-cart2 d-none d-lg-inline"></i>
                    <span className="d-inline d-lg-none">Panier</span>
                  </a>
                </li>
                <li className="nav-item wishlist ms-3">
                  <a href="#" className="nav-link text-dark">
                    <i className="bi bi-heart d-none d-lg-inline"></i>
                    <span className="d-inline d-lg-none">Wishlist</span>
                  </a>
                </li>

                {prenom ? (
                  <>
                    <li className="nav-item user ms-3 d-flex align-items-center">
                      <i className="bi bi-person fs-4 me-2"></i>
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

      {/* HERO BANNER */}
      <div
        id="carouselAccueil"
        className="carousel slide position-relative"
        data-bs-ride="carousel"
      >
        <div
          className="position-absolute start-50 top-50 translate-middle text-center"
          style={{ zIndex: 10 }}
        >
          <h2
            style={{
              fontSize: "60px",
              color: "white",
              textShadow: "0 2px 4px rgba(0,0,0,0.6)",
              marginBottom: "20px",
            }}
          >
            Nouvelle collection été 2025
          </h2>

          <a
            href="products"
            className="btn text-light"
            style={{
              padding: "12px 25px",
              fontSize: "25px",
              borderRadius: "30px",
              border: "2px solid white",
              backgroundColor: "transparent",
            }}
          >
            Découvrir la collection
          </a>
        </div>

        <div className="carousel-inner rounded shadow">
          <div className="carousel-item active">
            <img
              src="/images/banniere_Femme.jpg"
              className="d-block w-100"
              alt="Bannière Femme"
            />
          </div>
          <div className="carousel-item">
            <img
              src="/images/baniere_Homme.webp"
              className="d-block w-100"
              alt="Bannière Homme"
            />
          </div>
          <div className="carousel-item">
            <img
              src="/images/baniere_Mixte.webp"
              className="d-block w-100"
              alt="Bannière Mixte"
            />
          </div>
        </div>

        <button
          className="carousel-control-prev"
          type="button"
          data-bs-target="#carouselAccueil"
          data-bs-slide="prev"
        >
          <span className="carousel-control-prev-icon"></span>
        </button>
        <button
          className="carousel-control-next"
          type="button"
          data-bs-target="#carouselAccueil"
          data-bs-slide="next"
        >
          <span className="carousel-control-next-icon"></span>
        </button>
      </div>

      {/* SECTIONS */}

      <div className="mt-5 text-center section-titre">
        <h2>Magasiner par genre</h2>
      </div>

      <section className="genre mt-5 mb-5">
        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/Femme.webp"
            className="card-img-top"
            alt="Femme"
          />
          <div className="card-body">
            <h5 className="card-title">Femme</h5>
            <p className="card-text">Découvrez toute la collection Femme.</p>
            <a href="#" className="btn">
              Magasiner
            </a>
          </div>
        </div>

        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/Homme.webp"
            className="card-img-top"
            alt="Homme"
          />
          <div className="card-body">
            <h5 className="card-title">Homme</h5>
            <p className="card-text">Découvrez toute la collection Homme.</p>
            <a href="#" className="btn">
              Magasiner
            </a>
          </div>
        </div>
      </section>

      <div className="mt-5 text-center section-titre">
        <h2>Nos tendances</h2>
      </div>

      <section className="tendance mt-5 mb-5 container">
        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/swim.webp"
            className="card-img-top"
            alt="À l'eau!"
          />
          <div className="card-body">
            <h5 className="card-title">À l'eau!</h5>
            <p className="card-text">
              Découvrez toutes les tendances de cette collection.
            </p>
            <a href="#" className="btn">
              Découvrir
            </a>
          </div>
        </div>

        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/casual.webp"
            className="card-img-top"
            alt="Casual"
          />
          <div className="card-body">
            <h5 className="card-title">Décontracté avec style</h5>
            <p className="card-text">
              Découvrez toutes les tendances de cette collection.
            </p>
            <a href="#" className="btn">
              Découvrir
            </a>
          </div>
        </div>

        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/chicMadame.webp"
            className="card-img-top"
            alt="Chic Madame"
          />
          <div className="card-body">
            <h5 className="card-title">Chic Madame</h5>
            <p className="card-text">
              Découvrez toutes les tendances de cette collection.
            </p>
            <a href="#" className="btn">
              Découvrir
            </a>
          </div>
        </div>

        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/chicMonsieur.webp"
            className="card-img-top"
            alt="Chic Monsieur"
          />
          <div className="card-body">
            <h5 className="card-title">Chic Monsieur</h5>
            <p className="card-text">
              Découvrez toutes les tendances de cette collection.
            </p>
            <a href="#" className="btn">
              Découvrir
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="text-lg-start mt-5 py-4 border-top footer">
        <div className="container">
          <div className="d-flex justify-content-between">
            <div className="d-flex flex-column">
              <p style={{ fontSize: "18px" }}>
                <Link to="/home" className="text-dark text-decoration-none">
                  CasaMode
                </Link>
              </p>
              <p>Copyright © 2025 CasaMode. Tous droits réservés.</p>
            </div>

            <div className="d-flex flex-column text-end">
              <p className="mb-1">
                <a href="#" className="text-dark text-decoration-none">
                  Mentions légales
                </a>
              </p>
              <p className="mb-1">
                <a href="#" className="text-dark text-decoration-none">
                  Contact
                </a>
              </p>
            </div>
          </div>

          <div className="d-flex justify-content-center gap-4 my-3">
            <a href="#" className="text-dark">
              <i className="bi bi-facebook fs-4"></i> CasaMode
            </a>
            <a href="#" className="text-dark">
              <i className="bi bi-twitter fs-4"></i> CasaMode
            </a>
            <a href="#" className="text-dark">
              <i className="bi bi-instagram fs-4"></i> CasaMode_officiel
            </a>
            <a href="#" className="text-dark">
              <i className="bi bi-tiktok fs-4"></i> CasaMode_officiel
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
