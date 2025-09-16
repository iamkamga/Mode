import React, { useEffect, useMemo, useState } from "react";
import AdminHeader from "../Layouts/AdminHeader";
import { jfetch } from "../api";
import "../css/adminReviews.css";
import { Link } from "react-router-dom";

/* Déconnexion admin */
async function logout() {
  await jfetch("/logout-admin", { method: "POST" });
  window.location.href = "/admin/login";
}

/* Composant étoiles (CSS) */
const Stars = ({ value = 0 }) => {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  return (
    <span
      className="rating"
      style={{ "--rating": v }} // valeur 0..5 passée au CSS
      aria-label={`${v} sur 5`}
    />
  );
};
export default function AdminReviews() {
  // Auth + en-tête
  const [prenom, setPrenom] = useState("Administrateur");
  useEffect(() => {
    let alive = true;
    jfetch("/admin/auth/me")
      .then((d) => {
        if (!alive) return;
        if (!d?.ok) {
          window.location.replace("/admin/login");
          return;
        }
        if (d.prenom) setPrenom(d.prenom);
      })
      .catch(() => {
        if (!alive) return;
        window.location.replace("/admin/login");
      });
    return () => {
      alive = false;
    };
  }, []);

  // Filtres / états
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [sort, setSort] = useState("date"); // 'date' | 'rating'
  const [order, setOrder] = useState("desc"); // 'asc'  | 'desc'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviews, setReviews] = useState([]); // tableau d'items

  // Charger produits pour le filtre
  useEffect(() => {
    jfetch("/products")
      .then((d) => setProducts(d || []))
      .catch(() => setProducts([]));
  }, []);

  // Charger avis (avec filtres)
  const loadReviews = () => {
    setLoading(true);
    setError("");

    const p = new URLSearchParams();
    p.set("sort", sort);
    p.set("dir", order); // backend attend 'dir'
    if (productId) p.set("product_id", productId);

    jfetch(`/api/admin/reviews?${p.toString()}`)
      .then((d) => {
        const items = Array.isArray(d) ? d : d?.items ?? [];
        setReviews(items);
      })
      .catch((e) => setError(e?.message || "Erreur de chargement des avis"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, sort, order]);

  // Suppression d'un avis
  const handleDelete = async (id) => {
    const ok = window.confirm("Confirmer la suppression de cet avis ?");
    if (!ok) return;
    try {
      await jfetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      alert(e?.message || "Impossible de supprimer l'avis.");
    }
  };

  // Lignes formatées
  const rows = useMemo(() => {
    const list = Array.isArray(reviews) ? reviews : reviews?.items ?? [];
    return list.map((r) => ({
      ...r,
      userName: r.user?.name || r.user_name || "Anonyme",
      productName: r.product?.name || r.product?.title || r.product_name || "-",
      dateStr: r.date
        ? new Date(r.date).toLocaleString()
        : r.created_at
        ? new Date(r.created_at).toLocaleString()
        : "",
    }));
  }, [reviews]);

  return (
    <>
      <AdminHeader prenom={prenom} onLogout={logout} />

      <div className="admin-reviews container py-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="mb-0">Clients Avis</h3>
          <div className="d-flex gap-2">
            <a href="/admin/messages" className="btn btn-outline-primary">
              Afficher les messages
            </a>
            <Link className="btn btn-outline-secondary" to="/admin/dashboard">
              ← Retour Tableau de bord
            </Link>{" "}
          </div>
        </div>

        {/* Filtres */}
        <div className="card shadow-sm mb-3">
          <div className="card-body d-flex flex-wrap gap-2 align-items-end">
            <div>
              <label className="form-label">Produit</label>
              <select
                className="form-select"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              >
                <option value="">Tous les produits</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name ?? p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Tri</label>
              <select
                className="form-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="date">Date</option>
                <option value="rating">Note</option>
              </select>
            </div>

            <div>
              <label className="form-label">Ordre</label>
              <select
                className="form-select"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
              >
                <option value="desc">Décroissant</option>
                <option value="asc">Croissant</option>
              </select>
            </div>

            <button
              className="btn btn-outline-secondary ms-auto"
              onClick={loadReviews}
            >
              Actualiser
            </button>
          </div>
        </div>

        {/* Erreur éventuelle */}
        {error && <div className="alert alert-danger">{error}</div>}

        {/* Tableau */}
        {loading ? (
          <p>Chargement…</p>
        ) : (
          <div className="card shadow-sm">
            <div className="table-responsive">
              <table className="table align-middle table-hover mb-0">
                <thead>
                  <tr>
                    <th className="product-col">Produit</th>
                    <th className="client-col">Client</th>
                    <th>Note</th>
                    <th>Commentaire</th>
                    <th className="date-col">Date</th>
                    <th style={{ width: 120 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="product-col">{r.productName}</td>
                      <td className="client-col">{r.userName}</td>
                      <td>
                        <Stars value={r.rating} />
                      </td>
                      <td className="comment-cell">{r.comment}</td>
                      <td className="date-col">{r.dateStr}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-danger btn-pill"
                          onClick={() => handleDelete(r.id)}
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!rows.length && (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-4">
                        Aucun avis
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
