import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./css/style.css";
import "./css/products.css";
import ProductModal from "./ProductModal";

export default function Products() {
  // Recherche
  const [search, setSearch] = useState("");
  const [searchTriggered, setSearchTriggered] = useState(false);

  // Genre ("" = tous)
  const [gender, setGender] = useState("");

  // Modale produit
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

  // Badge prénom
  const [prenom, setPrenom] = useState(null);
  useEffect(() => {
    const p = localStorage.getItem("prenom");
    if (p) setPrenom(p);
  }, []);

  // ================== Données (tailles multiples) ==================
  const products = useMemo(
    () => [
      {
        id: 1,
        tag: "T Shirt Court",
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
        gender: "femme",
        category: "Court",
        sizes: ["S", "M", "L"],
        color: "noir",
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

        gender: "homme",
        category: "T-Shirt",
        sizes: ["M", "L", "XL"],
        color: "jaune",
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

        gender: "femme",
        category: "Gilet",
        sizes: ["S", "M"],
        color: "jaune",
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

        gender: "homme",
        category: "Chandail",
        sizes: ["L", "XL", "2XL"],
        color: "noir",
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

        gender: "femme",
        category: "T-Shirt",
        sizes: ["XS", "S", "M"],
        color: "blanc",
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

        gender: "homme",
        category: "T-Shirt",
        sizes: ["S", "M"],
        color: "blanc",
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

        gender: "homme",
        category: "T-Shirt",
        sizes: ["M", "L"],
        color: "cyan",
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

        gender: "femme",
        category: "T-Shirt",
        sizes: ["S", "M", "L"],
        color: "vert",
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

        gender: "femme",
        category: "Gilet",
        sizes: ["M", "L"],
        color: "bleu",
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

        gender: "homme",
        category: "Sweat",
        sizes: ["S", "M", "L", "XL", "2XL"],
        color: "gris",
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

        gender: "femme",
        category: "T-Shirt",
        sizes: ["XS", "S", "M", "L"],
        color: "blanc",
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

        gender: "homme",
        category: "T-Shirt",
        sizes: ["M", "L", "XL"],
        color: "blanc",
      },
    ],
    []
  );

  // ================== Constantes UI ==================
  const ALL_SIZES = ["XS", "S", "M", "L", "XL", "2XL"];
  const ALL_CATEGORIES = [
    "T-Shirt",
    "Gilet",
    "Sweat",
    "Robe",
    "Pantalon",
    "Short",
    "Chandail",
  ];
  const COLOR_LABELS = [
    { key: "bleu", cls: "bg-primary" },
    { key: "jaune", cls: "bg-warning" },
    { key: "noir", cls: "bg-dark" },
    { key: "blanc", cls: "bg-light border" },
    { key: "cyan", cls: "bg-info" },
    { key: "rouge", cls: "bg-danger" },
    { key: "gris", cls: "bg-secondary" },
    { key: "vert", cls: "bg-success" },
  ];

  // ================== États filtres ==================
  const [selectedSizes, setSelectedSizes] = useState(new Set());
  const [selectedCategories, setSelectedCategories] = useState(new Set());
  const [selectedColors, setSelectedColors] = useState(new Set());

  //=================  Prix min/max dynamiques =============
  const minPrice = useMemo(
    () => Math.min(...products.map((p) => p.price)),
    [products]
  );
  const maxPrice = useMemo(
    () => Math.max(...products.map((p) => p.price)),
    [products]
  );
  const [priceMin, setPriceMin] = useState(minPrice);
  const [priceMax, setPriceMax] = useState(maxPrice);
  useEffect(() => {
    setPriceMin(minPrice);
    setPriceMax(maxPrice);
  }, [minPrice, maxPrice]);

  // ==================== Helpers toggle ==================
  const toggleInSet = (setter) => (value) => {
    setter((prev) => {
      const next = new Set(prev);
      next.has(value) ? next.delete(value) : next.add(value);
      return next;
    });
  };
  const toggleSize = toggleInSet(setSelectedSizes);
  const toggleCategory = toggleInSet(setSelectedCategories);
  const toggleColor = toggleInSet(setSelectedColors);

  // Reset
  const resetFilters = () => {
    setSelectedSizes(new Set());
    setSelectedCategories(new Set());
    setSelectedColors(new Set());
    setGender("");
    setPriceMin(minPrice);
    setPriceMax(maxPrice);
    setSearch("");
    setSearchTriggered(false);
    setCurrentPage(1);
  };

  // ================== Filtrage ==================
  const filtered = useMemo(() => {
    let res = products.filter((p) => {
      if (gender && p.gender !== gender) return false;

      if (selectedSizes.size) {
        const hasOverlap = p.sizes?.some((s) => selectedSizes.has(s));
        if (!hasOverlap) return false;
      }
      if (selectedCategories.size && !selectedCategories.has(p.category))
        return false;
      if (selectedColors.size && !selectedColors.has(p.color)) return false;
      if (typeof priceMin === "number" && p.price < priceMin) return false;
      if (typeof priceMax === "number" && p.price > priceMax) return false;

      return true;
    });

    if (searchTriggered && search.trim() !== "") {
      const q = search.trim().toLowerCase();
      res = res.filter(
        (p) =>
          p.title.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q)
      );
    }
    return res;
  }, [
    products,
    gender,
    selectedSizes,
    selectedCategories,
    selectedColors,
    priceMin,
    priceMax,
    search,
    searchTriggered,
  ]);

  // ================== Pagination ==================
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    gender,
    selectedSizes,
    selectedCategories,
    selectedColors,
    priceMin,
    priceMax,
    searchTriggered,
  ]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") goToPage(currentPage + 1);
      if (e.key === "ArrowLeft") goToPage(currentPage - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentPage, totalPages]);

  // ================== “Voir” ouvre les tailles dans la carte ==================
  const [openSizesId, setOpenSizesId] = useState(null);
  const [pickedSize, setPickedSize] = useState({});
  const toggleSizes = (id) =>
    setOpenSizesId((prev) => (prev === id ? null : id));

  // ================== UI ==================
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
                {prenom && (
                  <li className="nav-item ms-3 d-flex align-items-center user-badge px-3 py-1">
                    <i className="bi bi-person me-2" />
                    <span className="fw-bold">{prenom}</span>
                  </li>
                )}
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

              {/* Taille */}
              <div className="mb-4">
                <div className="filter-label">TAILLE</div>
                <div className="mt-2 d-flex gap-2 flex-wrap">
                  {ALL_SIZES.map((s) => {
                    const active = selectedSizes.has(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        className={"size-chip " + (active ? "active" : "")}
                        onClick={() => toggleSize(s)}
                        aria-pressed={active}
                        aria-label={`Taille ${s}`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Genre */}
              <div className="mb-4">
                <div className="filter-label">GENRE</div>
                <div
                  className="mt-2 segmented"
                  role="tablist"
                  aria-label="Genre"
                >
                  <button
                    type="button"
                    className={"seg-btn " + (gender === "" ? "active" : "")}
                    onClick={() => setGender("")}
                    role="tab"
                  >
                    Tous
                  </button>
                  <button
                    type="button"
                    className={
                      "seg-btn " + (gender === "femme" ? "active" : "")
                    }
                    onClick={() => setGender("femme")}
                    role="tab"
                  >
                    Femme
                  </button>
                  <button
                    type="button"
                    className={
                      "seg-btn " + (gender === "homme" ? "active" : "")
                    }
                    onClick={() => setGender("homme")}
                    role="tab"
                  >
                    Homme
                  </button>
                </div>
              </div>

              {/* Catégorie */}
              <div className="mb-4">
                <div className="filter-label">CATÉGORIE</div>
                <div className="mt-2 d-flex gap-2 flex-wrap">
                  {ALL_CATEGORIES.map((c) => {
                    const on = selectedCategories.has(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        className={"chip " + (on ? "active" : "")}
                        onClick={() => toggleCategory(c)}
                        aria-pressed={on}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Couleur */}
              <div className="mb-4">
                <div className="filter-label">COULEUR</div>
                <div className="mt-3 d-flex align-items-center gap-3">
                  {COLOR_LABELS.map(({ key, cls }) => {
                    const on = selectedColors.has(key);
                    return (
                      <span
                        key={key}
                        className={
                          "color-swatch " + cls + (on ? " active" : "")
                        }
                        onClick={() => toggleColor(key)}
                        role="button"
                        aria-label={`Couleur ${key}`}
                        aria-pressed={on}
                        title={key}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Prix */}
              <div className="mb-2">
                <div className="d-flex justify-content-between align-items-end">
                  <div className="filter-label">PLAGE DE PRIX</div>
                  <div className="help-muted">
                    {priceMin}$ — {priceMax}$
                  </div>
                </div>

                <div className="range mt-2">
                  <div className="range-track">
                    <div
                      className="fill"
                      style={{
                        left: `${
                          ((priceMin - minPrice) * 100) / (maxPrice - minPrice)
                        }%`,
                        width: `${
                          ((priceMax - minPrice) * 100) /
                            (maxPrice - minPrice) -
                          ((priceMin - minPrice) * 100) / (maxPrice - minPrice)
                        }%`,
                      }}
                    />
                  </div>

                  <input
                    type="range"
                    min={minPrice}
                    max={maxPrice}
                    step="1"
                    value={priceMin}
                    onChange={(e) => {
                      const v = Math.min(Number(e.target.value), priceMax - 1);
                      setPriceMin(v);
                    }}
                  />
                  <input
                    type="range"
                    min={minPrice}
                    max={maxPrice}
                    step="1"
                    value={priceMax}
                    onChange={(e) => {
                      const v = Math.max(Number(e.target.value), priceMin + 1);
                      setPriceMax(v);
                    }}
                  />
                </div>

                <div className="mt-2 d-flex align-items-center gap-2">
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    style={{ maxWidth: 110 }}
                    min={minPrice}
                    max={maxPrice}
                    value={priceMin}
                    onChange={(e) =>
                      setPriceMin(
                        Math.min(
                          Number(e.target.value) || minPrice,
                          priceMax - 1
                        )
                      )
                    }
                  />
                  <span className="help-muted">—</span>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    style={{ maxWidth: 110 }}
                    min={minPrice}
                    max={maxPrice}
                    value={priceMax}
                    onChange={(e) =>
                      setPriceMax(
                        Math.max(
                          Number(e.target.value) || maxPrice,
                          priceMin + 1
                        )
                      )
                    }
                  />
                </div>
              </div>

              <button
                className="btn btn-warning w-100 rounded-pill mt-3"
                onClick={resetFilters}
              >
                RÉINITIALISER LES FILTRES
              </button>
            </div>
          </aside>

          {/* ===== Colonne produits ===== */}
          <section className="col-12 col-lg-9">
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
                    setSearchTriggered(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setSearchTriggered(true);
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
                          onClick={() => toggleSizes(p.id)}
                        >
                          {openSizesId === p.id ? "Masquer" : "Voir"}
                        </button>
                      </div>

                      {/* Tailles dans la carte */}
                      {openSizesId === p.id && (
                        <div className="mt-3 pt-2 border-top">
                          <div className="filter-label mb-2">
                            TAILLES DISPONIBLES{" "}
                          </div>

                          <div className="d-flex gap-2 flex-wrap">
                            {(p.sizes ?? []).map((s) => {
                              const active = pickedSize[p.id] === s;
                              return (
                                <button
                                  key={`${p.id}-${s}`}
                                  type="button"
                                  className={
                                    "size-chip " + (active ? "active" : "")
                                  }
                                  onClick={() =>
                                    setPickedSize((m) => ({ ...m, [p.id]: s }))
                                  }
                                >
                                  {s}
                                </button>
                              );
                            })}
                          </div>

                          <div className="d-flex justify-content-end mt-2">
                            <button
                              className="btn btn-outline-dark btn-sm rounded-pill"
                              onClick={() => handleShow(p)}
                            >
                              Détails
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                </div>
              ))}
            </div>

            {/* Modale produit complète */}
            <ProductModal
              show={show}
              handleClose={handleClose}
              product={selectedProduct}
            />
          </section>
        </div>

        {/* Pagination */}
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
