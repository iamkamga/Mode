import React, { useState, useEffect, useContext } from "react";
import { Modal, Carousel } from "react-bootstrap";
import axios from "axios";
import "../css/products.css";

import { SIZE_CHARTS } from "../data/sizeCharts.js";
import ProductWishlistContext from "../contexts/ProductWishlistContext.jsx";
import { useUserName } from "../hooks/useUserName.js";

const API =
  (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim()) ||
  "http://localhost:5000";

/* Pastilles couleurs (inchangé) */
const COLOR_OPTIONS = [
  { name: "primary", class: "bg-primary" },
  { name: "warning", class: "bg-warning" },
  { name: "dark", class: "bg-dark" },
  { name: "light", class: "bg-light border" },
  { name: "info", class: "bg-info" },
];

/* ---------- Helpers normalisation pour la charte ---------- */
function _norm(s = "") {
  return s
    .toString()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}
function _normGender(g) {
  const t = _norm(g);
  if (["homme", "man", "men", "male", "m", "h"].includes(t)) return "Homme";
  if (["femme", "woman", "women", "female", "w", "f"].includes(t))
    return "Femme";
  if (["unisexe", "unisex", "mixte"].includes(t)) return "Unisexe";
  return "";
}
function _normCategory(c) {
  const t = _norm(c).replace(/\s+/g, " ");
  if (["t-shirt", "tshirt", "t shirt"].includes(t)) return "T-Shirt";
  if (["pantalon", "jean", "pants", "trousers"].includes(t)) return "Pantalon";
  if (["souliers", "chaussures", "shoes"].includes(t)) return "Souliers";
  if (["chemise", "shirt"].includes(t)) return "Chemise";
  if (["robe", "dress"].includes(t)) return "Robe";
  return (c || "").trim();
}

function getLocalSizeChart(product) {
  const cat = _normCategory(
    product?.category || product?.categorie || product?.tag || ""
  );
  const gen = _normGender(
    product?.gender || product?.genre || product?.sexe || ""
  );
  if (!cat) return null;

  const keysToTry = [];
  if (gen) keysToTry.push(`${cat}:${gen}`);
  // Unisexe / genre inconnu → on tente Homme puis Femme
  keysToTry.push(`${cat}:Homme`, `${cat}:Femme`);

  for (const k of keysToTry) {
    if (SIZE_CHARTS[k])
      return { ...SIZE_CHARTS[k], __key: k, __source: "local" };
  }
  return null;
}

export default function ProductModal({ show, handleClose, product }) {
  // UI
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);

  // wishlist
  const productWishlistContext = useContext(ProductWishlistContext);
  const { prenom } = useUserName();
  const wishlist = productWishlistContext.data;
  const isInWishlist =
    !!product && wishlist.some((item) => item.id === product.id);

  // auth
  const [auth, setAuth] = useState({
    ok: false,
    prenom: null,
    role: null,
    user_id: null,
    email: null,
  });

  // avis
  const [reviews, setReviews] = useState([]);
  const [avg, setAvg] = useState(0);
  const [count, setCount] = useState(0);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  // size chart
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [sizeChart, setSizeChart] = useState(null);
  const [scLoading, setScLoading] = useState(false);
  const [scError, setScError] = useState("");

  // Reset UI à l'ouverture
  useEffect(() => {
    if (show) {
      setSelectedColor(null);
      setSelectedSize(null);
    }
  }, [product, show]);

  // Vérifier la session (une seule fois à l'ouverture)
  useEffect(() => {
    if (!show) return;
    (async () => {
      try {
        const r = await fetch(`${API}/auth/me`, { credentials: "include" });
        const d = await r.json();
        setAuth({
          ok: !!d.ok,
          prenom: d.prenom || null,
          role: d.role || null,
          user_id: d.user_id ?? null,
          email: d.email ?? null,
        });
      } catch {
        setAuth({
          ok: false,
          prenom: null,
          role: null,
          user_id: null,
          email: null,
        });
      }
    })();
  }, [show]);

  const computeAvg = (list) => {
    if (!Array.isArray(list) || list.length === 0) return 0;
    const sum = list.reduce((s, r) => s + (Number(r.rating ?? r.note) || 0), 0);
    return sum / list.length;
  };

  // Charger avis (quand produit visible + auth connue)
  useEffect(() => {
    if (!product || !show) return;
    (async () => {
      try {
        const { data } = await axios.get(
          `${API}/api/products/${product.id}/reviews`,
          {
            withCredentials: true,
          }
        );

        const list = Array.isArray(data?.reviews)
          ? data.reviews
          : Array.isArray(data)
          ? data
          : [];

        const apiAvg =
          typeof data?.avg_rating === "number" ? data.avg_rating : null;
        const apiCount = Number.isFinite(data?.count)
          ? data.count
          : Number.isFinite(data?.total)
          ? data.total
          : list.length;

        setReviews(list);
        setAvg(apiAvg ?? computeAvg(list));
        setCount(apiCount);

        setAlreadyReviewed(
          auth.ok &&
            list.some((r) => {
              const a = r?.auteur || {};
              if (a.id != null && auth.user_id != null)
                return a.id === auth.user_id;
              if (a.email && auth.email)
                return (
                  String(a.email).toLowerCase() ===
                  String(auth.email).toLowerCase()
                );
              return false;
            })
        );
      } catch (e) {
        console.error(e);
        setReviews([]);
        setAvg(0);
        setCount(0);
        setAlreadyReviewed(false);
      }
    })();
  }, [product, show, auth.ok, auth.user_id, auth.email]);

  // Charger la charte (backend → local)
  const loadSizeChart = async () => {
    setScLoading(true);
    setScError("");
    setSizeChart(null);
    try {
      if (product?.id) {
        // 1) Essai route conseillée
        try {
          const r1 = await fetch(`${API}/api/size-chart/${product.id}`, {
            credentials: "include",
          });
          if (r1.ok) {
            const d1 = await r1.json();
            if (d1?.rows?.length) {
              setSizeChart(d1);
              return;
            }
          }
        } catch {}

        // 2) Essai alternative éventuelle
        try {
          const r2 = await fetch(
            `${API}/size-charts?product_id=${product.id}`,
            {
              credentials: "include",
            }
          );
          if (r2.ok) {
            const d2 = await r2.json();
            if (d2?.ok && d2.chart?.rows?.length) {
              setSizeChart(d2.chart);
              return;
            }
          }
        } catch {}
      }

      // 3) Fallback: data locale
      const local = getLocalSizeChart(product);
      if (local) {
        setSizeChart(local);
        return;
      }

      throw new Error("Aucune charte disponible.");
    } catch (e) {
      setScError(e.message || "Aucune charte disponible.");
    } finally {
      setScLoading(false);
    }
  };

  /* Sortie rapide si pas de produit */
  if (!show || !product) return null;

  // Galerie d’images
  const title = product.title || product.name || "";
  const price = product.price != null ? Number(product.price) : null;
  const rawImages = Array.isArray(product.images)
    ? product.images.filter(Boolean)
    : [];
  const cover = product.image_url || product.img || rawImages[0] || null;
  const others = rawImages.filter((u) => u && u !== cover);
  const gallery = [...new Set([cover, ...others].filter(Boolean))];

  /* Wishlist */
  const handleClickSaved = (item) => {
    if (!auth.ok) {
      alert(
        "Vous devez être connecté pour ajouter cet article à votre wishlist!"
      );
      return;
    }
    productWishlistContext.setData(item);
  };

  /* Soumettre un avis */
  const canReview = auth.ok && auth.role !== "admin";

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setMessage("");

    if (rating < 1 || rating > 5) {
      setMessage("Choisissez une note entre 1 et 5.");
      return;
    }
    if (!comment || comment.trim().length < 10) {
      setMessage("Le commentaire doit contenir au moins 10 caractères.");
      return;
    }

    try {
      setSubmitting(true);
      await axios.post(
        `${API}/api/products/${product.id}/reviews`,
        { rating, comment },
        { withCredentials: true }
      );

      setMessage("Avis enregistré.");
      setAlreadyReviewed(true);

      // recharge les avis
      const { data } = await axios.get(
        `${API}/api/products/${product.id}/reviews`,
        {
          withCredentials: true,
        }
      );
      const list = Array.isArray(data?.reviews) ? data.reviews : [];
      setReviews(list);
      setAvg(
        typeof data?.avg_rating === "number"
          ? data.avg_rating
          : computeAvg(list)
      );
      setCount(
        Number.isFinite(data?.count)
          ? data.count
          : Number.isFinite(data?.total)
          ? data.total
          : list.length
      );

      setRating(0);
      setComment("");
    } catch (e) {
      const m =
        e?.response?.status === 409
          ? "Vous avez déjà laissé un avis pour ce produit."
          : e?.response?.data?.error || "Erreur lors de l’envoi de l’avis.";
      setMessage(m);
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (n = 0) =>
    Array.from({ length: 5 }).map((_, i) => (
      <i
        key={i}
        className={`bi ${i < n ? "bi-star-fill" : "bi-star"} text-warning`}
      />
    ));

  return (
    <>
      <Modal show={show} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>{title}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* ----- CARROUSEL / IMAGE ----- */}
          {gallery.length > 1 ? (
            <Carousel interval={null} className="mb-3">
              {gallery.slice(0, 4).map((src, i) => (
                <Carousel.Item key={src + i}>
                  <img
                    className="d-block w-100"
                    src={src}
                    alt={`Image ${i + 1}`}
                    style={{ maxHeight: "420px", objectFit: "cover" }}
                    loading="lazy"
                  />
                </Carousel.Item>
              ))}
            </Carousel>
          ) : (
            gallery[0] && (
              <div className="mb-3">
                <img
                  src={gallery[0]}
                  alt={title}
                  className="d-block w-100"
                  style={{ maxHeight: "420px", objectFit: "cover" }}
                  loading="lazy"
                />
              </div>
            )
          )}

          <p>{product.tag}</p>
          <p>
            <strong>{price != null ? `${price}$` : ""}</strong>
          </p>

          {/* Couleur */}
          <div className="mb-4">
            <div className="filter-label">COULEUR</div>
            <div className="mt-2 d-flex align-items-center gap-3">
              {COLOR_OPTIONS.map((color) => (
                <span
                  key={color.name}
                  className={`color-dot ${color.class} ${
                    selectedColor === color.name ? "active" : ""
                  }`}
                  onClick={() => setSelectedColor(color.name)}
                />
              ))}
            </div>
          </div>

          {/* Tailles */}
          <div className="mb-4">
            <div className="filter-label">TAILLE</div>
            <div className="sizes mt-2 d-flex gap-2 flex-wrap">
              {["XS", "S", "M", "L", "XL", "2XL"].map((s) => (
                <span
                  key={s}
                  className={`size-box ${selectedSize === s ? "active" : ""}`}
                  onClick={() => setSelectedSize(s)}
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-2">
              <button
                type="button"
                className="btn btn-link p-0"
                onClick={() => {
                  setShowSizeChart(true);
                  loadSizeChart();
                }}
              >
                Guide des tailles
              </button>
            </div>
          </div>

          {product.description && <p>{product.description}</p>}

          <div className="d-flex">
            <a href="#" className="nav-link text-dark">
              <i className="bi bi-cart2 cart-icon"></i>
            </a>
            <button
              type="button"
              className="btn-heart"
              onClick={() => handleClickSaved(product)}
              aria-disabled={!auth.ok}
              title={
                !auth.ok
                  ? "Connectez-vous pour ajouter à la wishlist"
                  : "Ajouter à la wishlist"
              }
            >
              <i
                className={`bi bi-heart-fill ms-3 heart-icon ${
                  isInWishlist && auth.ok ? "active" : ""
                }`}
              />
            </button>
          </div>

          {/* Avis des clients */}
          <h5 className="mt-3">Avis des clients</h5>

          <div className="mb-2 d-flex align-items-center gap-2">
            <strong>{Number(avg).toFixed(1)} / 5</strong>
            <span>{renderStars(Math.round(Number(avg) || 0))}</span>
            <small className="text-muted">
              ({count} {count <= 1 ? "avis" : "avis"})
            </small>
          </div>

          <ul className="list-unstyled">
            {reviews.map((r) => (
              <li
                key={r.id ?? r._id ?? `${r.auteur?.prenom}-${r.created_at}`}
                className="mb-2 border-bottom pb-2"
              >
                <div>{renderStars(Number(r.rating ?? r.note) || 0)}</div>
                <small className="text-muted">
                  {r.auteur ? `${r.auteur.prenom}` : "Utilisateur"} –{" "}
                  {r.created_at
                    ? new Date(r.created_at).toLocaleDateString()
                    : ""}
                </small>
                <p className="mb-0">{r.comment ?? r.commentaire}</p>
              </li>
            ))}
            {reviews.length === 0 && (
              <li className="text-muted">Aucun avis pour l’instant.</li>
            )}
          </ul>

          {/* Formulaire d'avis */}
          <div className="mt-3">
            <h6>Donner mon avis</h6>

            {!auth.ok && (
              <div className="alert alert-info">Authentification requise.</div>
            )}

            {alreadyReviewed && auth.ok && (
              <div className="alert alert-secondary">
                Vous avez déjà laissé un avis pour ce produit.
              </div>
            )}

            {!alreadyReviewed && canReview && (
              <form onSubmit={handleSubmitReview}>
                <div className="mb-2">
                  <label className="form-label">Note</label>
                  <br />
                  {Array.from({ length: 5 }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      className="btn btn-link p-0 me-1 border-0"
                      onClick={() => setRating(i + 1)}
                      aria-label={`Donner ${i + 1} étoiles`}
                    >
                      <i
                        className={`bi ${
                          i < rating ? "bi-star-fill" : "bi-star"
                        } text-warning fs-5`}
                      />
                    </button>
                  ))}
                  <span className="ms-2">{rating || 0}/5</span>
                </div>

                <div className="mb-2">
                  <label className="form-label">Commentaire</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                    minLength={10}
                    placeholder="Votre avis ici ......"
                  />
                </div>

                {message && (
                  <div className="alert alert-info py-2">{message}</div>
                )}

                <button
                  type="submit"
                  className="btn btn-warning rounded-pill"
                  disabled={submitting}
                >
                  {submitting ? "Envoi..." : "Envoyer mon avis"}
                </button>
              </form>
            )}
            {auth.ok && auth.role === "admin" && (
              <div className="alert alert-info">
                Les comptes administrateur ne peuvent pas déposer d'avis.
              </div>
            )}
          </div>
        </Modal.Body>
      </Modal>

      {/* --------- Modal Guide des tailles --------- */}
      <Modal
        show={showSizeChart}
        onHide={() => setShowSizeChart(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Guide des tailles</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {scLoading && <div>Chargement…</div>}

          {!scLoading && scError && (
            <div className="alert alert-warning mb-0">
              Aucune charte des tailles disponible pour ce produit.
            </div>
          )}

          {!scLoading && !scError && sizeChart && (
            <>
              {/* --- FORMAT BACKEND: rows = [{ size, ...mesures }] --- */}
              {Array.isArray(sizeChart.rows) &&
                sizeChart.rows[0]?.size !== undefined && (
                  <div className="table-responsive">
                    <table className="table table-sm align-middle">
                      <thead>
                        <tr>
                          <th>Taille</th>
                          {Object.keys(sizeChart.rows[0])
                            .filter((k) => k !== "size")
                            .map((k) => (
                              <th key={k}>{k}</th>
                            ))}
                          <th>Unité</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sizeChart.rows.map((row, idx) => (
                          <tr key={idx}>
                            <td>
                              <strong>{row.size}</strong>
                            </td>
                            {Object.keys(row)
                              .filter((k) => k !== "size")
                              .map((k) => (
                                <td key={k}>{row[k]}</td>
                              ))}
                            <td>{sizeChart.unit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

              {/* --- FORMAT LOCAL: rows = [{ label, sizes:{XS:..} }] --- */}
              {Array.isArray(sizeChart.rows) && sizeChart.rows[0]?.label && (
                <div className="table-responsive">
                  <table className="table table-sm align-middle">
                    <thead>
                      <tr>
                        <th>Mesure</th>
                        {Object.keys(sizeChart.rows[0].sizes || {}).map(
                          (sz) => (
                            <th key={sz}>{sz}</th>
                          )
                        )}
                        <th>Unité</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sizeChart.rows.map((row, i) => (
                        <tr key={i}>
                          <td>
                            <strong>{row.label}</strong>
                          </td>
                          {Object.keys(sizeChart.rows[0].sizes || {}).map(
                            (sz) => (
                              <td key={sz}>{row.sizes?.[sz] ?? "—"}</td>
                            )
                          )}
                          <td>{sizeChart.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}
