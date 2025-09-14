import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import AdminHeader from "./Layouts/AdminHeader";

// URL relatives => proxy CRA en dev
async function logout() {
  await fetch("/logout", { method: "POST", credentials: "include" });
  window.location.href = "/admin/login";
}

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  // AJOUT: ref pour l’input des images multiples
  const imagesRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    cost: "",
    stock: "",
    size: "M",
    color: "",
    category: "T-Shirt",
    gender: "Homme",
    promo: false,
    active: true,
    image: null, // fichier choisi (optionnel)
    // AJOUT: nouveaux fichiers pour le carrousel
    images: [], // <--
  });

  const [preview, setPreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  // AJOUT: images déjà enregistrées côté serveur (mini-galerie existante)
  const [existingImages, setExistingImages] = useState([]); // URLs déjà en base
  // AJOUT: previews locales des nouveaux fichiers multiples
  const [imagesPreview, setImagesPreview] = useState([]);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [prenom, setPrenom] = useState("Admin");

  // Header: prénom
  useEffect(() => {
    fetch("/auth/me", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.role === "admin" && d.prenom) setPrenom(d.prenom);
      })
      .catch(() => {});
  }, []);

  // Charger le produit existant
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`/admin/products/${id}`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error(`Erreur ${res.status}`);
        const p = await res.json();
        if (!alive) return;

        setForm({
          name: p.name ?? "",
          description: p.description ?? "",
          price: p.price != null ? String(p.price) : "",
          cost: p.cost != null ? String(p.cost) : "",
          stock: p.stock != null ? String(p.stock) : "",
          size: p.size ?? "M",
          color: p.color ?? "",
          category: p.category ?? "T-Shirt",
          gender: p.gender ?? "Homme",
          promo: !!p.promo,
          active: !!p.active,
          image: null,
          // AJOUT: à l’ouverture on ne met pas de nouveaux fichiers
          images: [],
        });

        setExistingImage(p.image_url || null);
        // AJOUT: essaie d’utiliser p.images (ou p.gallery) si ton backend les renvoie
        setExistingImages(
          Array.isArray(p.images)
            ? p.images
            : Array.isArray(p.gallery)
            ? p.gallery
            : []
        );

        setLoading(false);
      } catch (e) {
        console.error(e);
        alert("Impossible de charger le produit.");
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  // nettoyage URL preview
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
      // AJOUT: libère aussi les previews multiples
      imagesPreview.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [preview, imagesPreview]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === "checkbox") {
      setForm((f) => ({ ...f, [name]: checked }));
      return;
    }

    if (type === "file") {
      // ===== ANCIEN (un seul fichier): =====
      // const file = files?.[0] ?? null;
      // setForm((f) => ({ ...f, image: file }));
      // if (preview) URL.revokeObjectURL(preview);
      // setPreview(file ? URL.createObjectURL(file) : null);
      // return;

      // ===== NOUVEAU: distinguer "image" (couverture) et "images" (carrousel) =====
      if (name === "image") {
        const file = files?.[0] ?? null;
        setForm((f) => ({ ...f, image: file }));
        if (preview) URL.revokeObjectURL(preview);
        setPreview(file ? URL.createObjectURL(file) : null);
        return;
      }
      if (name === "images") {
        const list = Array.from(files || []);
        setForm((f) => ({ ...f, images: list }));

        // (re)génère les mini-previews locales
        imagesPreview.forEach((u) => URL.revokeObjectURL(u));
        setImagesPreview(list.map((f) => URL.createObjectURL(f)));
        return;
      }
    }

    setForm((f) => ({ ...f, [name]: value }));
  };

  const validate = () => {
    const e = {};
    const price = Number(form.price);
    const cost = form.cost === "" ? "" : Number(form.cost);
    const stock = form.stock === "" ? "" : Number(form.stock);

    if (!form.name.trim()) e.name = "Le nom est requis.";
    if (form.price === "" || Number.isNaN(price))
      e.price = "Le prix est requis.";
    else if (price < 0) e.price = "Le prix doit être positif.";

    if (form.cost !== "" && (Number.isNaN(cost) || cost < 0)) {
      e.cost = "Le coût doit être positif.";
    }

    if (form.stock === "" || Number.isNaN(stock))
      e.stock = "Le stock est requis.";
    else if (!Number.isInteger(stock) || stock < 0)
      e.stock = "Le stock doit être un entier ≥ 0.";

    if (!form.category) e.category = "La catégorie est requise.";
    if (!form.gender) e.gender = "Le genre est requis.";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("description", form.description ?? "");
      fd.append("price", form.price === "" ? "" : String(Number(form.price)));
      fd.append("cost", form.cost === "" ? "" : String(Number(form.cost)));
      fd.append("stock", form.stock === "" ? "" : String(Number(form.stock)));
      fd.append("size", form.size);
      fd.append("color", form.color ?? "");
      fd.append("category", form.category);
      fd.append("gender", form.gender);
      fd.append("promo", form.promo ? "true" : "false");
      fd.append("active", form.active ? "true" : "false");

      if (form.image) {
        fd.append("image", form.image, form.image.name);
      }

      // ===== AJOUT: envoyer les nouveaux fichiers du carrousel =====
      for (const f of form.images || []) {
        fd.append("images", f, f.name); // côté backend: request.files.getlist("images")
      }

      const res = await fetch(`/admin/products/${id}`, {
        method: "PUT",
        body: fd,
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Erreur ${res.status}`);
      }

      alert("Produit mis à jour !");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error(err);
      alert(`Échec de la mise à jour : ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container py-4">Chargement…</div>;

  return (
    <>
      <AdminHeader prenom={prenom} onLogout={logout} />

      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h3 className="mb-1">Modifier le produit</h3>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item">
                  <Link to="/admin/dashboard">Tableau de bord</Link>
                </li>
                <li className="breadcrumb-item">
                  <Link to="/products">Nos articles</Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">
                  Modifier
                </li>
              </ol>
            </nav>
          </div>
          <div>
            <Link to="/admin/dashboard" className="btn btn-outline-secondary">
              Annuler
            </Link>
          </div>
        </div>

        <div className="card shadow-sm">
          <div className="card-body">
            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-3">
                {/* Colonne images */}
                <div className="col-12 col-md-4">
                  <label className="form-label">Image de couverture</label>

                  {!preview && existingImage && (
                    <div className="mb-2 border rounded p-2 text-center bg-light">
                      <img
                        src={existingImage}
                        alt="Image actuelle"
                        style={{
                          maxWidth: "100%",
                          maxHeight: 240,
                          objectFit: "contain",
                        }}
                      />
                    </div>
                  )}

                  {preview && (
                    <div className="mb-2 border rounded p-2 text-center bg-light">
                      <img
                        src={preview}
                        alt="Aperçu"
                        style={{
                          maxWidth: "100%",
                          maxHeight: 240,
                          objectFit: "contain",
                        }}
                      />
                    </div>
                  )}

                  <input
                    ref={fileRef}
                    type="file"
                    className="form-control"
                    accept="image/*"
                    name="image"
                    onChange={handleChange}
                  />
                  {preview && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary mt-2"
                      onClick={() => {
                        setForm((f) => ({ ...f, image: null }));
                        if (preview) URL.revokeObjectURL(preview);
                        setPreview(null);
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                    >
                      Supprimer l’image choisie
                    </button>
                  )}

                  {/* AJOUT: gestion du carrousel */}
                  <label className="form-label mt-3">Images (carrousel)</label>
                  <input
                    ref={imagesRef}
                    type="file"
                    className="form-control"
                    accept="image/*"
                    name="images"
                    multiple
                    onChange={handleChange}
                  />

                  {/* Miniatures des images existantes (en base) */}
                  {existingImages.length > 0 && (
                    <div className="mt-2">
                      <div className="text-muted small mb-1">
                        Déjà enregistrées :
                      </div>
                      <div className="d-flex gap-2 flex-wrap">
                        {existingImages.map((src, i) => (
                          <img
                            key={`exist-${i}`}
                            src={src}
                            alt={`exist-${i}`}
                            style={{
                              width: 72,
                              height: 72,
                              objectFit: "cover",
                              borderRadius: 6,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Miniatures des nouvelles images choisies (non encore enregistrées) */}
                  {imagesPreview.length > 0 && (
                    <div className="mt-2">
                      <div className="text-muted small mb-1">
                        Nouvelles images sélectionnées :
                      </div>
                      <div className="d-flex gap-2 flex-wrap">
                        {imagesPreview.map((src, i) => (
                          <img
                            key={`new-${i}`}
                            src={src}
                            alt={`new-${i}`}
                            style={{
                              width: 72,
                              height: 72,
                              objectFit: "cover",
                              borderRadius: 6,
                            }}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary mt-2"
                        onClick={() => {
                          // vider la sélection multiple
                          imagesPreview.forEach((u) => URL.revokeObjectURL(u));
                          setImagesPreview([]);
                          setForm((f) => ({ ...f, images: [] }));
                          if (imagesRef.current) imagesRef.current.value = "";
                        }}
                      >
                        Effacer la sélection d’images
                      </button>
                    </div>
                  )}
                </div>

                {/* Champs principaux */}
                <div className="col-12 col-md-8">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Nom</label>
                      <input
                        type="text"
                        className={`form-control ${
                          errors.name ? "is-invalid" : ""
                        }`}
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                      />
                      {errors.name && (
                        <div className="invalid-feedback">{errors.name}</div>
                      )}
                    </div>

                    <div className="col-12">
                      <label className="form-label">Description</label>
                      <textarea
                        className="form-control"
                        rows={4}
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-6 col-lg-4">
                      <label className="form-label">Prix ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        className={`form-control ${
                          errors.price ? "is-invalid" : ""
                        }`}
                        name="price"
                        value={form.price}
                        onChange={handleChange}
                        min="0"
                      />
                      {errors.price && (
                        <div className="invalid-feedback">{errors.price}</div>
                      )}
                    </div>

                    <div className="col-6 col-lg-4">
                      <label className="form-label">Coût d'achat ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        className={`form-control ${
                          errors.cost ? "is-invalid" : ""
                        }`}
                        name="cost"
                        value={form.cost}
                        onChange={handleChange}
                        min="0"
                      />
                      {errors.cost && (
                        <div className="invalid-feedback">{errors.cost}</div>
                      )}
                    </div>

                    <div className="col-6 col-lg-4">
                      <label className="form-label">Stock</label>
                      <input
                        type="number"
                        className={`form-control ${
                          errors.stock ? "is-invalid" : ""
                        }`}
                        name="stock"
                        value={form.stock}
                        onChange={handleChange}
                        min="0"
                      />
                      {errors.stock && (
                        <div className="invalid-feedback">{errors.stock}</div>
                      )}
                    </div>

                    <div className="col-6 col-lg-4">
                      <label className="form-label">Taille</label>
                      <select
                        className="form-select"
                        name="size"
                        value={form.size}
                        onChange={handleChange}
                      >
                        <option value="XS">XS</option>
                        <option value="S">S</option>
                        <option value="M">M</option>
                        <option value="L">L</option>
                        <option value="XL">XL</option>
                        <option value="2XL">2XL</option>
                      </select>
                    </div>

                    <div className="col-6 col-lg-4">
                      <label className="form-label">Couleur</label>
                      <input
                        type="text"
                        className="form-control"
                        name="color"
                        value={form.color}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-6 col-lg-4">
                      <label className="form-label">Catégorie</label>
                      <select
                        className={`form-select ${
                          errors.category ? "is-invalid" : ""
                        }`}
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                      >
                        <option>T-Shirt</option>
                        <option>Chemise</option>
                        <option>Pantalon</option>
                        <option>Short</option>
                        <option>Robe</option>
                        <option>Souliers</option>
                      </select>
                      {errors.category && (
                        <div className="invalid-feedback">
                          {errors.category}
                        </div>
                      )}
                    </div>

                    <div className="col-6 col-lg-4">
                      <label className="form-label">Genre</label>
                      <select
                        className={`form-select ${
                          errors.gender ? "is-invalid" : ""
                        }`}
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                      >
                        <option>Homme</option>
                        <option>Femme</option>
                        <option>Unisexe</option>
                      </select>
                      {errors.gender && (
                        <div className="invalid-feedback">{errors.gender}</div>
                      )}
                    </div>

                    <div className="col-6 col-lg-4 d-flex align-items-end">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="promo"
                          name="promo"
                          checked={form.promo}
                          onChange={handleChange}
                        />
                        <label className="form-check-label" htmlFor="promo">
                          En promotion
                        </label>
                      </div>
                    </div>

                    <div className="col-6 col-lg-4 d-flex align-items-end">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="active"
                          name="active"
                          checked={form.active}
                          onChange={handleChange}
                        />
                        <label className="form-check-label" htmlFor="active">
                          Actif (visible)
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2 mt-4">
                <Link
                  to="/admin/dashboard"
                  className="btn btn-outline-secondary"
                >
                  Annuler
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? "Enregistrement…" : "Confirmer la modification"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
