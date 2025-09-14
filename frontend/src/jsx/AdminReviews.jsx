// frontend/src/pages/AdminReviews.jsx
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

function fmtDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return iso;
  }
}
function stars(n) {
  const s = Math.max(0, Math.min(5, Number(n) || 0));
  return "★".repeat(s) + "☆".repeat(5 - s);
}

export default function AdminReviews() {
  // Données & UI
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  // Filtres
  const [q, setQ] = useState("");
  const [ratingMin, setRatingMin] = useState("");
  const [productId, setProductId] = useState("");

  // Tri
  const [sortBy, setSortBy] = useState("date"); // "date" | "rating"
  const [dir, setDir] = useState("desc"); // "asc" | "desc"

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Produits pour le filtre
  const [products, setProducts] = useState([]);

  // Réseau
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Charger quelques produits pour le filtre
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API}/admin/products`, {
          params: { page: 1, pageSize: 200, active: true },
          withCredentials: true,
        });
        setProducts(res.data.items || []);
      } catch {
        // silencieux : le filtre produit restera vide si route indisponible
      }
    })();
  }, []);

  // Params mémoïsés
  const params = useMemo(() => {
    const p = { page, pageSize, sort: sortBy, dir };
    if (q) p.q = q;
    if (ratingMin) p.rating_min = ratingMin;
    if (productId) p.product_id = productId;
    return p;
  }, [page, pageSize, q, ratingMin, productId, sortBy, dir]);

  // Charger les avis
  useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      setErr("");
      try {
        const res = await axios.get(`${API}/api/admin/reviews`, {
          params,
          withCredentials: true,
        });
        if (!cancelled) {
          setItems(res.data.items || []);
          setTotal(res.data.total ?? 0);
        }
      } catch (e) {
        if (!cancelled) {
          const msg =
            e.response?.data?.error ||
            (e.response?.status === 403
              ? "Accès refusé (admin requis)."
              : "Erreur de chargement");
          setErr(msg);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [params]);

  const pages = Math.max(Math.ceil(total / pageSize), 1);

  // Suppression (#7)
  async function handleDelete(id) {
    if (!window.confirm("Supprimer cet avis ?")) return;
    try {
      setDeletingId(id);
      await axios.delete(`${API}/api/admin/reviews/${id}`, {
        withCredentials: true,
      });
      setItems((prev) => prev.filter((r) => r.id !== id));
      setTotal((t) => Math.max(0, t - 1));
    } catch (e) {
      alert(e.response?.data?.error || "Échec de suppression");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="container py-4">
      <div className="adm-header card-soft">
        <div>
          {/* <h1>Messages de contact <span className="brand-dot">admin</span></h1> */}
          <div className="header-title">
            {/* <img src={logo} alt="CasaMode Logo" className="page-logo" /> */}
            <h5 className="mb-0">👤 </h5>
            <h1>
              <span className="brand-dot"> Administrateur</span> <br /> Avis
              Cients
            </h1>
          </div>

          <p className="muted">Avis de notre clients, réponses en un clic.</p>
        </div>
        <div className="hdr-actions">
          <Link className="btn btn-outline-primary" to="/admin/dashboard">
            ← Retour Tableau de bord
          </Link>
        </div>
      </div>

      {/* Filtres & Tri */}
      <div className="row g-2 mb-3">
        <div className="col-12 col-lg-4">
          <input
            className="form-control"
            placeholder="Rechercher (commentaire, produit, nom)"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
          />
        </div>
        <div className="col-6 col-md-3 col-lg-2">
          <select
            className="form-select"
            value={ratingMin}
            onChange={(e) => {
              setPage(1);
              setRatingMin(e.target.value);
            }}
          >
            <option value="">Note minimale</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}+
              </option>
            ))}
          </select>
        </div>
        <div className="col-6 col-md-5 col-lg-3">
          <select
            className="form-select"
            value={productId}
            onChange={(e) => {
              setPage(1);
              setProductId(e.target.value);
            }}
          >
            <option value="">Tous les produits</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-6 col-md-2 col-lg-1">
          <select
            className="form-select"
            value={sortBy}
            onChange={(e) => {
              setPage(1);
              setSortBy(e.target.value);
            }}
          >
            <option value="date">Date</option>
            <option value="rating">Note</option>
          </select>
        </div>
        <div className="col-6 col-md-2 col-lg-2">
          <select
            className="form-select"
            value={dir}
            onChange={(e) => {
              setPage(1);
              setDir(e.target.value);
            }}
          >
            <option value="desc">Descendant</option>
            <option value="asc">Ascendant</option>
          </select>
        </div>
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={pageSize}
            onChange={(e) => {
              setPage(1);
              setPageSize(Number(e.target.value));
            }}
          >
            {[10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}/page
              </option>
            ))}
          </select>
        </div>
      </div>

      {err && <div className="alert alert-danger">{err}</div>}
      {loading && <div className="alert alert-info">Chargement…</div>}

      {/* Tableau */}
      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>Date</th>
              <th>Produit</th>
              <th>Client</th>
              <th>Note</th>
              <th>Commentaire</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id}>
                <td style={{ whiteSpace: "nowrap" }}>
                  {fmtDate(r.created_at)}
                </td>
                <td>{r.product?.name || `#${r.product?.id || "?"}`}</td>
                <td>
                  {r.user?.name || "Anonyme"}
                  {r.user?.email && (
                    <>
                      <br />
                      <small className="text-muted">{r.user.email}</small>
                    </>
                  )}
                </td>
                <td>
                  {stars(r.rating)} <small>({r.rating}/5)</small>
                </td>
                <td style={{ maxWidth: 480 }}>{r.comment}</td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(r.id)}
                    disabled={deletingId === r.id}
                    title="Supprimer l'avis"
                  >
                    {deletingId === r.id ? "Suppression…" : "Supprimer"}
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && !loading && (
              <tr>
                <td colSpan="6" className="text-center text-muted">
                  Aucun avis
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="d-flex justify-content-between align-items-center">
        <span>Total : {total}</span>
        <div className="btn-group">
          <button
            className="btn btn-outline-secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Précédent
          </button>
          <span className="btn btn-outline-secondary disabled">
            Page {page}
          </span>
          <button
            className="btn btn-outline-secondary"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Suivant
          </button>
        </div>
      </div>
    </div>
  );
}
