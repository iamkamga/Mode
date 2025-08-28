import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./css/style.css";
import "./css/products.css";
import ProductModal from "./ProductModal";

export default function Products() {
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("homme");

  const [show, setShow] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleShow = (product) => {
    setSelectedProduct(product);
    setShow(true);
  };

  const handleClose = () => {
    setSelectedProduct(null);
    setShow(false);
  };

  // NEW: prénom depuis le localStorage
  const [prenom, setPrenom] = useState(null);

  // Mode recherche avec clique
  const [searchTriggered, setSearchTriggered] = useState(false);
  useEffect(() => {
    const p = localStorage.getItem("prenom");
    if (p) setPrenom(p);
  }, []);

  // Données démo – adapte/branche tes vraies données
  const products = useMemo(
    () => [
      {
        id: 1,
        tag: "T Shirt Cotton",
        title: "T-Shirt Ajusté Basique",
        price: 75,
        img: "/images/tshirt1.avif",
        images: [
          "/images/tshirt1.avif",
          "/images/images2.png",
          "/images/images1.png",
        ],
        description:
          "Occasion: Quotidien, Sortie décontractée / Type: Top / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Uni / Style: Minimaliste, Moderne / Détails: Coupe moulante, Encolure ras-du-cou / Ourlet/finition: Classique / Type de manches: Manches courtes / Encolure: Col rond / Longueur des manches: Courtes / Longueur: Crop / Type d'ajustement: Coupe ajustée / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Jersey doux / Composition: 95% Coton, 5% Élasthanne / Instructions d'entretien: Laver à froid, sécher à plat, ne pas nettoyer à sec / Transparent: Non",
      },
      {
        id: 2,
        tag: "T-Shirt col rond",
        title: "T-Shirt Basique En Tissu Épais",
        price: 60,
        img: "/images/tshirt2.avif",
        images: [
          "/images/tshirt2.avif",
          "/images/images4.png",
          "/images/images3.png",
        ],
        description:
          "Occasion: Quotidien, Urbain / Type: T-shirt / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Uni avec logo brodé / Style: Décontracté, Moderne / Détails: Logo brodé, Col rond, Manches courtes / Ourlet/finition: Classique / Type de manches: Manches standards / Encolure: Col rond / Longueur des manches: Courtes / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Jersey doux / Composition: 95% Coton, 5% Élasthanne / Instructions d'entretien: Laver à froid, sécher à plat, ne pas nettoyer à sec / Transparent: Non",
      },
      {
        id: 3,
        tag: "T Shirt Cotton",
        title: "Gilet zippé manches longues",
        price: 120,
        img: "/images/gilet1.webp",
        images: [
          "/images/gilet1.webp",
          "/images/images5.png",
          "/images/images6.png",
        ],
        description:
          "Occasion: Quotidien, Printemps, Automne / Type: Cardigan / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Floral brodé / Style: Féminin, Élégant / Détails: Broderie florale, Poche zippée, Fermeture ouverte / Ourlet/finition: Classique / Type de manches: Manches longues / Encolure: Col rond / Longueur des manches: Longues / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Tricot léger / Composition: 100% Polyester / Instructions d'entretien: Laver à froid, sécher à plat, ne pas nettoyer à sec / Transparent: Non",
      },
      {
        id: 4,
        tag: "Sweat oversize imprimé",
        title: "Sweat oversize imprimé",
        price: 85,
        img: "/images/sweat1.webp",
        images: [
          "/images/sweat1.webp",
          "/images/images7.png",
          "/images/images8.png",
        ],
        description:
          "Occasion: Quotidien, Streetwear / Type: Sweatshirt / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Graphique, Texte, Illustrations / Style: Urbain, Audacieux / Détails: Imprimé repent au dos, motifs papillon, globe, flammes, étoiles, cœur, chauve-souris / Ourlet/finition: Classique / Type de manches: Manches longues / Encolure: Col rond / Longueur des manches: Longues / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Molleton doux / Composition: 80% Coton, 20% Polyester / Instructions d'entretien: Laver à froid, à l’envers, ne pas repasser sur les motifs / Transparent: Non",
      },
      {
        id: 5,
        tag: "T-Shirt brodé",
        title: "T-Shirt brodé",
        price: 65,
        img: "/images/tshirt3.avif",
        images: [
          "/images/tshirt3.avif",
          "/images/images9.png",
          "/images/images10.png",
        ],
        description:
          "Occasion: Quotidien, Printemps, Été / Type: T-shirt / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Floral, Papillon, Globe, Flamme / Style: Féminin, Artistique / Détails: Imprimé multicolore, Col rond, Manches courtes / Ourlet/finition: Classique / Type de manches: Manches standards / Encolure: Col rond / Longueur des manches: Courtes / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Jersey doux / Composition: 100% Coton / Instructions d'entretien: Laver à froid, à l’envers, ne pas repasser sur les motifs / Transparent: Non",
      },
      {
        id: 6,
        tag: "T-Shirt minimal",
        title: "T-Shirt minimal",
        price: 70,
        img: "/images/tshirt4.avif",
        images: [
          "/images/tshirt4.avif",
          "/images/images11.png",
          "/images/images12.png",
        ],
        description:
          "Occasion: Quotidien, Urbain / Type: T-shirt / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Graphique noir et blanc / Style: Moderne, Minimaliste / Détails: Imprimé vélo sur rue pavée, Col rond, Manches courtes / Ourlet/finition: Classique / Type de manches: Manches standards / Encolure: Col rond / Longueur des manches: Courtes / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Jersey doux / Composition: 100% Coton / Instructions d'entretien: Laver à froid, à l’envers, ne pas repasser sur les motifs / Transparent: Non",
      },
      {
        id: 7,
        tag: "T Shirt Cotton",
        title: "T-Shirt Ajusté Basique",
        price: 75,
        img: "/images/tshirt5.webp",
        images: [
          "/images/tshirt5.webp",
          "/images/images13.png",
          "/images/images14.png",
        ],
        description:
          "Occasion: Quotidien, Été / Type: T-shirt / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Rayures discrètes / Style: Décontracté, Minimaliste / Détails: Motif rayé ton sur ton, Col rond, Manches courtes / Ourlet/finition: Classique / Type de manches: Manches standards / Encolure: Col rond / Longueur des manches: Courtes / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Jersey léger / Composition: 95% Coton, 5% Élasthanne / Instructions d'entretien: Laver à froid, sécher à plat, ne pas nettoyer à sec / Transparent: Non",
      },
      {
        id: 8,
        tag: "T-Shirt col rond",
        title: "T-Shirt Basique En Tissu Épais",
        price: 60,
        img: "/images/tshirt6.webp",
        images: [
          "/images/tshirt6.webp",
          "/images/images15.png",
          "/images/images16.png",
        ],
        description:
          "Occasion: Quotidien, Printemps, Été / Type: T-shirt / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Uni / Style: Décontracté, Minimaliste / Détails: Col en V, Manches courtes / Ourlet/finition: Classique / Type de manches: Manches standards / Encolure: Col en V / Longueur des manches: Courtes / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Jersey doux / Composition: 95% Coton, 5% Élasthanne / Instructions d'entretien: Laver à froid, sécher à plat, ne pas nettoyer à sec / Transparent: Non",
      },
      {
        id: 9,
        tag: "T Shirt Cotton",
        title: "Gilet zippé manches longues",
        price: 120,
        img: "/images/gilet2.jpg",
        images: [
          "/images/gilet2.jpg",
          "/images/images17.png",
          "/images/images18.png",
        ],
        description:
          "Quotidien, Nuageux / Type: Robe longue / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Uni / Style: Modeste, Élégant / Détails: Fermeture zippée avec tirette anneau, Col chemise, Manches longues / Ourlet/finition: Classique / Type de manches: Manches longues / Encolure: Col chemise / Longueur des manches: Longues / Longueur: Longue / Type d'ajustement: Coupe droite / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Tricot doux / Composition: 100% Polyester / Instructions d'entretien: Laver à froid, ne pas nettoyer à sec, repasser à basse température / Transparent: Non",
      },
      {
        id: 10,
        tag: "Sweat oversize imprimé",
        title: "Sweat oversize imprimé",
        price: 85,
        img: "/images/sweat2.webp",
        images: [
          "/images/sweat2.webp",
          "/images/images19.png",
          "/images/images20.png",
        ],
        description:
          "Occasion: Quotidien, Streetwear / Type: Sweatshirt  Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Graphique, Texte / Style: Urbain, Audacieux / Détails: Imprimé aigle avec texte HOLER Wings, Col rond, Manches longues / Ourlet/finition: Classique / Type de manches: Manches longues / Encolure: Col rond / Longueur des manches: Longues / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Molleton doux / Composition: 80% Coton, 20% Polyester / Instructions d'entretien: Laver à froid, à l’envers, ne pas repasser sur les motifs / Transparent: Non",
      },
      {
        id: 11,
        tag: "T-Shirt brodé",
        title: "T-Shirt brodé",
        price: 65,
        img: "/images/tshirt7.png",
        images: [
          "/images/tshirt7.png",
          "/images/images21.png",
          "/images/images22.png",
        ],
        description:
          "Occasion: Quotidien, Chic décontracté / Type: T-shirt / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Texte décoratif / Style: Féminin, Élégant / Détails: Mot Fleur en strass, Col rond, Manches courtes / Ourlet/finition: Classique / Type de manches: Manches standards / Encolure: Col rond / Longueur des manches: Courtes / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Jersey doux / Composition: 95% Coton, 5% Élasthanne / Instructions d'entretien: Laver à froid, à l’envers, ne pas repasser sur les motifs / Transparent: Non",
      },
      {
        id: 12,
        tag: "T-Shirt minimal",
        title: "T-Shirt minimal",
        price: 70,
        img: "/images/tshirt8.webp",
        images: [
          "/images/tshirt8.webp",
          "/images/images23.png",
          "/images/images24.png",
        ],
        description:
          "Occasion: Quotidien, Casual / Type: T-shirt / Doublure: Sans doublure / Doublée pour avoir plus chaud: Non / Type de motif: Texte imprimé / Style: Décontracté, Minimaliste / Détails: Mot So... en rouge, Col rond, Manches courtes / Ourlet/finition: Classique / Type de manches: Manches standards / Encolure: Col rond / Longueur des manches: Courtes / Longueur: Classique / Type d'ajustement: Coupe régulière / Élasticité du tissu: Légèrement extensible / Tissu/matériel: Jersey doux / Composition: 100% Coton / Instructions d'entretien: Laver à froid, à l’envers, ne pas repasser sur les motifs / Transparent: Non",
      },
    ],
    []
  );

  const filtered = useMemo(() => {
    if (!searchTriggered || search.trim() === "") return products;

    const q = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q)
    );
  }, [products, search, searchTriggered]);

  /* ---------------- Pagination (flèches flottantes) ---------------- */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      // remonte un peu pour que l’utilisateur voie la grille du haut
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Réinitialiser à la page 1 si le nombre d’items change (recherche)
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  // Navigation clavier ← →
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") goToPage(currentPage + 1);
      if (e.key === "ArrowLeft") goToPage(currentPage - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentPage, totalPages]);
  /* ----------------------------------------------------------------- */

  return (
    <div>
      {/* ========= HEADER ========= */}
      <header className="container-fluid header py-3">
        <div className="d-flex justify-content-between align-items-center">
          <div className="align-items-center">
            <Link to="/home">
              <img
                src="/images/logo.png"
                alt="CasaMode Logo"
                style={{ height: "80px" }}
                className="ms-3 logo"
              />
            </Link>
          </div>

          <h5
            className="text-center text-dark m-0"
            style={{ fontFamily: "Lucida Calligraphy" }}
          >
            La mode qui te suit partout
          </h5>

          <nav className="navbar navbar-expand-lg navbar-light p-0">
            <button
              className="navbar-toggler"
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
                    <i className="bi bi-cart2"></i>
                  </a>
                </li>
                <li className="nav-item wishlist ms-3">
                  <a href="#" className="nav-link text-dark">
                    <i className="bi bi-heart"></i>
                  </a>
                </li>

                {/* NEW: badge utilisateur SI connecté */}
                {prenom && (
                  <li className="nav-item ms-3 d-flex align-items-center user-badge px-3 py-1">
                    <i className="bi bi-person me-2" />
                    <span className="fw-bold">{prenom}</span>
                  </li>
                )}
                {/* Si pas connecté: rien n’apparaît */}
              </ul>
            </div>
          </nav>
        </div>
      </header>
      {/* ========= /HEADER ========= */}

      <main className="container-xxl my-4 products-page">
        <div className="row g-4">
          {/* ===== Filtres ===== */}
          <aside className="col-12 col-lg-3">
            <div className="filters-card p-3">
              <h6 className="fw-bold mb-3">Filtres</h6>

              <div className="mb-4">
                <div className="filter-label">TAILLE</div>
                <div className="sizes mt-2 d-flex gap-2 flex-wrap">
                  {["XS", "S", "M", "L", "XL", "2X"].map((s) => (
                    <span key={s} className="size-box">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <div className="filter-label">GENRE</div>
                <div className="mt-2">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="gender"
                      id="g-femme"
                      checked={gender === "femme"}
                      onChange={() => setGender("femme")}
                    />
                    <label className="form-check-label" htmlFor="g-femme">
                      Femme
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="gender"
                      id="g-homme"
                      checked={gender === "homme"}
                      onChange={() => setGender("homme")}
                    />
                    <label className="form-check-label" htmlFor="g-homme">
                      Homme
                    </label>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="filter-label">CATEGORIE</div>
                  <i className="bi bi-chevron-right small"></i>
                </div>
                <div className="text-muted small mt-1">—</div>
              </div>

              <div className="mb-4">
                <div className="filter-label">COULEUR</div>
                <div className="mt-2 d-flex align-items-center gap-3">
                  <span className="color-dot bg-primary"></span>
                  <span className="color-dot bg-warning"></span>
                  <span className="color-dot bg-dark"></span>
                  <span className="color-dot bg-light border"></span>
                  <span className="color-dot bg-info"></span>
                </div>
              </div>

              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="filter-label">PLAGE DE PRIX</div>
                  <i className="bi bi-chevron-right small"></i>
                </div>
                <div className="text-muted small mt-1">—</div>
              </div>

              <button className="btn btn-warning w-100 rounded-pill">
                RÉINITIALISER LES FILTRES
              </button>
            </div>
          </aside>

          {/* ===== Colonne produits ===== */}
          <section className="col-12 col-lg-9">
            {/* En-tête comme la maquette */}
            <div className="listing-head mb-4">
              <div className="crumb small text-muted">
                Collection – CasaMode
              </div>
              <h2 className="list-title">NOS ARTICLES</h2>

              <div className="top-search d-inline-flex align-items-center px-3">
                <input
                  type="text"
                  className="form-control border-0 shadow-0 p-0"
                  placeholder="Rechercher un article"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setSearchTriggered(false); // désactive la recherche tant que le bouton n’est pas cliqué
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setSearchTriggered(true); // déclenche aussi avec Entrée
                  }}
                />
                <button
                  className="btn btn-sm btn-warning rounded-pill px-3"
                  onClick={() => setSearchTriggered(true)}
                >
                  Rechercher
                </button>
              </div>
            </div>

            {/* Grille produits */}
            <div className="row g-4">
              {currentItems.map((p) => (
                <div key={p.id} className="col-12 col-md-6 col-xl-4">
                  <article className="product-card h-100">
                    <div className="img-wrap">
                      <img src={p.img} alt={p.title} />
                    </div>
                    <div className="meta">
                      <div className="tag">{p.tag}</div>
                      <div className="title">{p.title}</div>
                      <div className="d-flex justify-content-between align-items-center mt-2">
                        <div className="price">{p.price}$</div>
                        <button
                          className="btn btn-sm btn-warning rounded-pill px-3"
                          onClick={() => {
                            handleShow(p);
                          }}
                        >
                          Voir
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>

            {/* Modale en dehors du grid */}
            <ProductModal
              show={show}
              handleClose={handleClose}
              product={selectedProduct}
            />
          </section>
        </div>

        {/* Pagination centrée sous la grille */}
        {totalPages > 1 && (
          <div className="center-pager mt-4">
            <button
              className="pager-arrow"
              aria-label="Page précédente"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              title="Précédent"
            >
              <i className="bi bi-chevron-left" />
            </button>

            <span className="pager-indicator">
              {currentPage} / {totalPages}
            </span>

            <button
              className="pager-arrow"
              aria-label="Page suivante"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              title="Suivant"
            >
              <i className="bi bi-chevron-right" />
            </button>
          </div>
        )}
      </main>

      {/* ========= FOOTER ========= */}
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
                <a href="contact" className="text-dark text-decoration-none">
                  Contact
                </a>
              </p>
            </div>
          </div>

          <div className="d-flex justify-content-center gap-4 my-3">
            <a href="#" className="text-dark">
              <i className="bi bi-facebook fs-4" /> CasaMode
            </a>
            <a href="#" className="text-dark">
              <i className="bi bi-twitter fs-4" /> CasaMode
            </a>
            <a href="#" className="text-dark">
              <i className="bi bi-instagram fs-4" /> CasaMode_officiel
            </a>
            <a href="#" className="text-dark">
              <i className="bi bi-tiktok fs-4" /> CasaMode_officiel
            </a>
          </div>
        </div>
      </footer>
      {/* ========= /FOOTER ========= */}
    </div>
  );
}
