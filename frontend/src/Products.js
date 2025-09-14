// src/Products.js
import React, { useMemo, useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./css/style.css";
import "./css/products.css";
import ProductModal from "./jsx/ProductModal";
import Header from "./Layouts/Header.js";
import Footer from "./Layouts/Footer.js";

/* API: fallback localhost si la variable d'env est vide */
const API =
  (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim()) ||
  "http://localhost:5000";

/* Normalisation douce pour les comparaisons (catégories, recherche) */
const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export default function Products() {
  //recupere le prenom depuis le backend pour le passer dans header
  const [prenom, setPrenom] = useState(null);
  useEffect(() => {
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => d?.ok && d.prenom && setPrenom(d.prenom))
      .catch(() => {});
  }, []);

  // --------- Produits / chargement ----------
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --------- Recherche ----------
  const [search, setSearch] = useState("");
  const [searchTriggered, setSearchTriggered] = useState(false);

  // --------- Genre ----------
  const [gender, setGender] = useState(""); // "" = tous

  // --------- Modale ----------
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

  // --------- Constantes UI ----------
  const ALL_SIZES = ["XS", "S", "M", "L", "XL", "2XL"];
  const ALL_CATEGORIES = [
    "T-Shirt",
    "Chemise",
    "Robe",
    "Pantalon",
    "Short",
    "Souliers",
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

  // --------- États filtres ----------
  const [selectedSizes, setSelectedSizes] = useState(new Set());
  const [selectedCategories, setSelectedCategories] = useState(new Set()); // stocke clés normalisées
  const [selectedColors, setSelectedColors] = useState(new Set());

  // --------- Prix min/max sûrs ----------
  const prices = products.map((p) => Number(p.price) || 0);
  const safeMin = prices.length ? Math.min(...prices) : 0;
  const safeMax = prices.length ? Math.max(...prices) : 0;
  const minPrice = safeMin;
  const maxPrice = Math.max(safeMin, safeMax);

  const [priceMin, setPriceMin] = useState(minPrice);
  const [priceMax, setPriceMax] = useState(maxPrice);
  useEffect(() => {
    setPriceMin(minPrice);
    setPriceMax(maxPrice);
  }, [minPrice, maxPrice]);

  // --------- Charger les produits ----------
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");

    const url = `${API.replace(/\/+$/, "")}/products`;

    fetch(url)
      .then(async (r) => {
        const text = await r.text();
        if (!r.ok) {
          // Essayer d'extraire un message JSON
          try {
            const j = JSON.parse(text);
            throw new Error(j?.error || `Erreur ${r.status}`);
          } catch {
            throw new Error(
              `Erreur ${r.status}. Réponse non JSON: ${text.slice(0, 120)}…`
            );
          }
        }
        // Forcer JSON (évite le "<!DOCTYPE …" non JSON)
        try {
          return JSON.parse(text);
        } catch {
          throw new Error(
            "La réponse de l’API n’est pas du JSON valide. Vérifie REACT_APP_API_URL."
          );
        }
      })
      .then((data) => {
        if (!alive) return;
        const arr = Array.isArray(data) ? data : data?.products ?? [];

        const mapped = arr.map((p) => {
          const cat = String(p.category ?? p.tag ?? "").trim();

          // Harmoniser le genre si nécessaire
          const g = String(p.gender || "").toLowerCase();
          const g2 = g === "women" ? "femme" : g === "men" ? "homme" : g;

          const sizes = Array.isArray(p.sizes)
            ? p.sizes
            : p.size
            ? [p.size]
            : [];

          return {
            id: p.id,
            title: p.name ?? "",
            tag: cat,
            category: cat,
            img:
              p.image_url ??
              p.img ??
              (Array.isArray(p.images) && p.images.length ? p.images[0] : ""),
            sizes,
            gender: g2,
            color: String(p.color || "").toLowerCase(),
            price: Number(p.price ?? 0),
            description: p.description ?? "",
            images: Array.isArray(p.images) ? p.images : undefined,
          };
        });

        setProducts(mapped);
      })
      .catch((e) => alive && setError(e.message || "Échec de chargement."))
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
    };
  }, []);

  // --------- Helpers toggle ----------
  const toggleInSet = (setter) => (value) => {
    setter((prev) => {
      const next = new Set(prev);
      next.has(value) ? next.delete(value) : next.add(value);
      return next;
    });
  };
  const toggleSize = toggleInSet(setSelectedSizes);
  // Catégories: stocker la version normalisée
  const toggleCategory = (label) => {
    const key = norm(label);
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };
  const toggleColor = toggleInSet(setSelectedColors);

  // --------- Reset ----------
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

  // --------- Filtrage ----------
  const filtered = useMemo(() => {
    let res = products.filter((p) => {
      if (gender && p.gender !== gender) return false;

      if (selectedSizes.size) {
        const hasOverlap = p.sizes?.some((s) => selectedSizes.has(s));
        if (!hasOverlap) return false;
      }

      if (selectedCategories.size) {
        const catKey = norm(p.category);
        if (!selectedCategories.has(catKey)) return false;
      }

      if (selectedColors.size && !selectedColors.has(p.color)) return false;

      if (typeof priceMin === "number" && p.price < priceMin) return false;
      if (typeof priceMax === "number" && p.price > priceMax) return false;

      return true;
    });

    if (searchTriggered && search.trim() !== "") {
      const q = norm(search);
      res = res.filter(
        (p) => norm(p.title).includes(q) || norm(p.tag).includes(q)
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

  // --------- Pagination ----------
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

  // --------- “Voir” ouvre les tailles dans la carte ----------
  const [openSizesId, setOpenSizesId] = useState(null);
  const [pickedSize, setPickedSize] = useState({});
  const toggleSizes = (id) =>
    setOpenSizesId((prev) => (prev === id ? null : id));

  // --------- UI ----------
  const range = Math.max(1, maxPrice - minPrice);

  return (
    <div>
      <Header prenom={prenom ?? "Invité"} />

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
                    const on = selectedCategories.has(norm(c));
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
                        left: `${((priceMin - minPrice) * 100) / range}%`,
                        width: `${((priceMax - priceMin) * 100) / range}%`,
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

            {loading && <div className="text-muted">Chargement…</div>}
            {!loading && error && (
              <div className="alert alert-danger">{error}</div>
            )}

            {/* Grille produits */}
            {!loading && !error && currentItems.length === 0 && (
              <div className="alert alert-light border">
                Aucun article ne correspond à vos filtres.
              </div>
            )}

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
                          <div className="filter-label mb-2">TAILLES</div>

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

            {/* Modale produit */}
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

      <Footer />
    </div>
  );
}
