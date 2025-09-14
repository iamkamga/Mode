import React, { useEffect, useState, useCallback } from "react";
import AdminHeader from "./Layouts/AdminHeader";
import { jfetch } from "./api";

//const API = process.env.REACT_APP_API_URL;

async function logout() {
  //await fetch(`${API}/logout`, { method: "POST", credentials: "include" });
  await jfetch("/logout", { method: "POST" });
  window.location.href = "/admin/login";
}

/* ---------------------- Cartes KPI ---------------------- */
function StatCard({ title, value, subtitle }) {
  return (
    <div className="col-6 col-lg-3">
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="fs-6 text-muted">{title}</div>
          { /* <div className="fs-3 fw-semibold">{value}</div> */}
          <div className="fs-3 fw-semibold">{value ?? "—"}</div>
          {subtitle && <div className="text-muted small">{subtitle}</div>}
        </div>
      </div>
    </div>
  );
}

/* ---------------------- Tableau Produits ---------------------- */
function ProductsTable({ query, setQuery, data, loading, onPage, onDelete }) {
  return (
    <div className="card shadow-sm">
      <div className="card-body">
        {/* Barre d’outils */}
        <div className="d-flex gap-2 flex-wrap align-items-center mb-3">
          <input
            className="form-control"
            style={{ maxWidth: 320 }}
            placeholder="Rechercher (nom, catégorie, couleur…)"
            value={query.search}
            onChange={(e) => setQuery((q) => ({ ...q, search: e.target.value, page: 1 }))}
          />
          <select
            className="form-select"
            style={{ maxWidth: 180 }}
            value={query.category}
            onChange={(e) => setQuery((q) => ({ ...q, category: e.target.value, page: 1 }))}
          >
            <option value="">Toutes catégories</option>
            <option>T-Shirt</option>
            <option>Chemise</option>
            <option>Pantalon</option>
            <option>Short</option>
            <option>Robe</option>
            <option>Souliers</option>
          </select>
          <select
            className="form-select"
            style={{ maxWidth: 180 }}
            value={query.gender}
            onChange={(e) => setQuery((q) => ({ ...q, gender: e.target.value, page: 1 }))}
          >
            <option value="">Tous genres</option>
            <option>Homme</option>
            <option>Femme</option>
            <option>Unisexe</option>
          </select>
          <select
            className="form-select"
            style={{ maxWidth: 160 }}
            value={query.active}
            onChange={(e) => setQuery((q) => ({ ...q, active: e.target.value, page: 1 }))}
          >
            <option value="">Actif/Inactif</option>
            <option value="true">Actifs</option>
            <option value="false">Inactifs</option>
          </select>
          <select
            className="form-select"
            style={{ maxWidth: 150 }}
            value={query.promo}
            onChange={(e) => setQuery((q) => ({ ...q, promo: e.target.value, page: 1 }))}
          >
            <option value="">Promo ?</option>
            <option value="true">En promo</option>
            <option value="false">Sans promo</option>
          </select>

          <a href="/admin/products/add" className="btn btn-primary ms-auto">
            Ajouter un produit
          </a>
        </div>

        {/* Tableau */}
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Image</th>
                <th>Nom</th>
                <th>Catégorie</th>
                <th>Prix</th>
                <th>Stock</th>
                <th>Genre</th>
                <th>État</th>
                <th style={{ width: 170 }}></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8">Chargement…</td>
                </tr>
              ) : data.items?.length ? (
                data.items.map((p) => (
                  <tr key={p.id}>
                    <td style={{ width: 64 }}>
                      {p.image_url ? (
                        <img
                          src={p.image_url}
                          alt={p.name}
                          style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 6 }}
                        />
                      ) : (
                        <div className="text-muted small">—</div>
                      )}
                    </td>
                    <td>
                      <div className="fw-semibold">{p.name}</div>
                      <div className="text-muted small">
                        {p.color} • {p.size}
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>
                      {p.price != null && !Number.isNaN(Number(p.price))
                        ? `$ ${Number(p.price).toFixed(2)}`
                        : "—"}
                    </td>
                    <td className={p.stock <= 5 ? "text-danger" : ""}>{p.stock}</td>
                    <td>{p.gender}</td>
                    <td>
                      {p.active ? (
                        <span className="badge bg-success">Actif</span>
                      ) : (
                        <span className="badge bg-secondary">Inactif</span>
                      )}{" "}
                      {p.promo ? <span className="badge bg-warning text-dark ms-1">Promo</span> : null}
                    </td>
                    <td className="text-end">
                      <div className="actions-cell">
                        <a
                          href={`/admin/products/${p.id}/edit`}
                          className="btn btn-sm btn-outline-primary"
                        >
                          Modifier
                        </a>
                        <span className="vr divider" aria-hidden="true"></span>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => {
                            if (window.confirm(`Supprimer définitivement « ${p.name} » ?`)) {
                              onDelete?.(p.id);
                            }
                          }}
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-muted">
                    Aucun produit
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="d-flex justify-content-between align-items-center">
          <div className="text-muted small">
            Page {data.page ?? 1} / {data.pages ?? 1} • {data.total ?? 0} items
          </div>
          <div className="btn-group">
            <button
              className="btn btn-outline-secondary btn-sm"
              disabled={(data.page ?? 1) <= 1}
              onClick={() => onPage((data.page ?? 1) - 1)}
            >
              ← Précédent
            </button>
            <button
              className="btn btn-outline-secondary btn-sm"
              disabled={(data.page ?? 1) >= (data.pages ?? 1)}
              onClick={() => onPage((data.page ?? 1) + 1)}
            >
              Suivant →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------- Page Dashboard ---------------------- */
export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [query, setQuery] = useState({
    search: "",
    category: "",
    gender: "",
    active: "",
    promo: "",
    page: 1,
    limit: 10,
  });
  const [list, setList] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(false);

  // ------ NEW: prénom pour le header ------
  const [prenom, setPrenom] = useState("Admin");
  useEffect(() => {
    //fetch(`${API}/auth/me`, { credentials: "include" })
    //jfetch("/auth/me")
      //.then((r) => r.json())
      //.then((d) => {
        //if (d.ok && d.role === "admin" && d.prenom) setPrenom(d.prenom);
      //})
      //.catch(() => {});

      jfetch("/auth/me")
        .then((d) => {
          if (d.ok && d.role === "admin" && d.prenom) setPrenom(d.prenom);
      })
      .catch(() => {});
  }, []);
  // ---------------------------------------

  // Charge les stats (réutilisable après suppression)
  const loadStats = useCallback(() => {
    //fetch(`${API}/admin/stats`, { credentials: "include" })
    //jfetch("/admin/stats")
      //.then((r) => (r.ok ? r.json() : Promise.reject()))
      //.then(setStats)
      //.catch(() => setStats(null));

    jfetch("/admin/stats")
    .then(setStats)
    .catch(() => setStats(null));
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Charge les produits à chaque changement de query
  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v !== "" && v != null) params.set(k, v);
    });

    setLoading(true);
    //fetch(`${API}/admin/products?${params.toString()}`, { credentials: "include" })
          //.then((r) => (r.ok ? r.json() : Promise.reject(r)))
    jfetch(`/admin/products?${params.toString()}`)
      .then((data) =>
        setList({
          items: data.items ?? data,
          page: data.page ?? 1,
          pages: data.pages ?? 1,
          total: data.total ?? (data.items ? data.items.length : data.length),
        })
      )
      .catch(() =>
        setList({
          items: [],
          page: 1,
          pages: 1,
          total: 0,
        })
      )
      .finally(() => setLoading(false));
  }, [query]);

  // Suppression avec confirmation + refresh liste & stats
  const handleDelete = async (id) => {
    try {
      //const res = await fetch(`${API}/admin/products/${id}`, {
        //method: "DELETE",
        //credentials: "include",
      //});
      //if (!res.ok) {
        //const err = await res.json().catch(() => ({}));
        //throw new Error(err.error || "Erreur de suppression");
      //}

      await jfetch(`/admin/products/${id}`, { method: "DELETE" });
      alert("Produit supprimé ✅");
      // recharge la page courante de la liste
      setQuery((q) => ({ ...q }));
      // recharge les stats
      loadStats();
    } catch (err) {
      console.error(err);
      alert("Impossible de supprimer le produit.");
    }
  };

  return (
    <>
      {/* NEW: Header admin avec bouton orange */}
      <AdminHeader prenom={prenom} onLogout={logout} />

      <div className="container py-4">
        {/* En-tête */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="mb-0">Tableau de bord</h3>
          <a href="/admin/messages" className="btn btn-primary">
            Afficher les messages
          </a>
        </div>

        {/* Cartes KPI */}
        <div className="row">
          {/* <StatCard title="Produits en stock" value={stats?.total_products ?? "—"} /> */}
          <StatCard title="Produits en stock" value={stats?.in_stock ?? "—"} />
          <StatCard title="Ruptures (≤5)" value={stats?.low_stock ?? "—"} />
          <StatCard title="Actifs" value={stats?.active_products ?? "—"} />
          <StatCard title="Promotions" value={stats?.promo_products ?? "—"} />
        </div>

        {/* Tableau */}
        <ProductsTable
          query={query}
          setQuery={setQuery}
          data={list}
          loading={loading}
          onPage={(p) => setQuery((q) => ({ ...q, page: p }))}
          onDelete={handleDelete}
        />
      </div>
    </>
  );
}
