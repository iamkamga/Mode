import React, { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminHeader from "./Layouts/AdminHeader";

const API = process.env.REACT_APP_API_URL;

async function logout() {
  await fetch(`${API}/logout`, { method: "POST", credentials: "include" });
  window.location.href = "/admin/login";
}

export default function AddProduct() {
  const fileRef = useRef(null); // couverture
  const imagesRef = useRef(null); // carrousel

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

    image: null, // couverture
    images: [], // carrousel
  });

  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(null); // aperçu couverture
  const [imagesPreview, setImagesPreview] = useState([]); // aperçus carrousel

  const [submitting, setSubmitting] = useState(false);
  const [prenom, setPrenom] = useState("Admin");
  const navigate = useNavigate();

  // Récupère le prénom de session pour le header
  useEffect(() => {
    fetch(`${API}/auth/me`, { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.role === "admin" && d.prenom) setPrenom(d.prenom);
      })
      .catch(() => {});
  }, []);

  // Libère les URLs d’aperçu quand elles changent / démontage
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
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
      // --- distinguer "image" vs "images" ---
      if (name === "image") {
        const file = files?.[0] || null;
        setForm((f) => ({ ...f, image: file }));
        if (preview) URL.revokeObjectURL(preview);
        setPreview(file ? URL.createObjectURL(file) : null);
        return;
      }

      if (name === "images") {
        // const list = Array.from(files || []);
        // const filesArr = Array.from(files || []);
        // setForm((f) => ({ ...f, images: list }));
        // setImagesPreview((old) => {
        //   old.forEach((u) => URL.revokeObjectURL(u));
        //   return filesArr.map((f) => URL.createObjectURL(f));
        // });

        // on ACCUMULE les fichiers sélectionnés
        const newlyPicked = Array.from(files || []);
        setForm((f) => ({
          ...f,
          images: [...(f.images || []), ...newlyPicked],
        }));
        setImagesPreview((old) => [
          ...old,
          ...newlyPicked.map((f) => URL.createObjectURL(f)),
        ]);

        // reset la value de l'input pour permettre de re-sélectionner les mêmes fichiers
        if (imagesRef.current) imagesRef.current.value = "";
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

  // Retirer une image du carrousel
  const removeCarouselImage = (index) => {
    setForm((f) => {
      const next = [...f.images];
      next.splice(index, 1);
      return { ...f, images: next };
    });
    setImagesPreview((prev) => {
      const next = [...prev];
      const [removed] = next.splice(index, 1);
      if (removed) URL.revokeObjectURL(removed);
      return next;
    });
  };

  // Utilisée dans handleSubmit
  const buildFormData = () => {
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

    // fichiers du carrousel (même clé "images")
    for (const f of form.images || []) {
      fd.append("images", f, f.name);
    }
    return fd;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (!API) {
      alert(
        "REACT_APP_API_URL n'est pas défini dans .env (ex: http://127.0.0.1:5000)"
      );
      return;
    }

    const fd = buildFormData();

    try {
      setSubmitting(true);
      const res = await fetch(`${API}/admin/products`, {
        method: "POST",
        body: fd, // ne pas définir Content-Type
        credentials: "include", // pour la session
      });

      const data = await res.json().catch(() => ({})); // lecture unique

      if (!res.ok) {
        throw new Error(data.error || `Erreur ${res.status}`);
      }

      alert("Produit ajouté avec succès !");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error(err);
      alert(`Impossible d’ajouter le produit: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({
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
      image: null,
      images: [], // reset aussi le carrousel
    });
    setErrors({});

    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);

    imagesPreview.forEach((u) => URL.revokeObjectURL(u));
    setImagesPreview([]);

    if (fileRef.current) fileRef.current.value = "";
    if (imagesRef.current) imagesRef.current.value = "";
  };

  return (
    <>
      <AdminHeader prenom={prenom} onLogout={logout} />

      <div className="container py-4">
        {/* En-tête / Breadcrumb */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h3 className="mb-1">Ajouter un produit</h3>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item">
                  <a href="/admin/dashboard">Tableau de bord</a>
                </li>
                <li className="breadcrumb-item">
                  <a href="/products">Nos articles</a>
                </li>
                <li className="breadcrumb-item active" aria-current="page">
                  Ajouter
                </li>
              </ol>
            </nav>
          </div>
          <div>
            <a href="/admin/dashboard" className="btn btn-outline-secondary">
              Annuler
            </a>
            <Link className="btn btn-outline-primary" to="/admin/dashboard">
              ← Retour Tableau de bord
            </Link>
          </div>
        </div>

        {/* Carte formulaire */}
        <div className="card shadow-sm">
          <div className="card-body">
            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-3">
                {/* Image + aperçu */}
                <div className="col-12 col-md-4">
                  <label className="form-label">Image du produit</label>
                  <input
                    ref={fileRef}
                    type="file"
                    className="form-control"
                    accept="image/*"
                    name="image"
                    onChange={handleChange}
                  />
                  <div className="mt-3 border rounded p-2 text-center bg-light">
                    {preview ? (
                      <img
                        src={preview}
                        alt="Aperçu"
                        style={{
                          maxWidth: "100%",
                          maxHeight: 240,
                          objectFit: "contain",
                        }}
                      />
                    ) : (
                      <div
                        className="text-muted"
                        style={{
                          height: 240,
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        Aucun aperçu
                      </div>
                    )}
                  </div>

                  {/* Carrousel: sélection + miniatures */}
                  <div className="mt-4">
                    <label className="form-label">
                      Images (carrousel) — 3 à 4 conseillées
                    </label>
                    {/* //ref={imagesRef}  */}
                    <input
                      ref={imagesRef}
                      type="file"
                      className="form-control"
                      accept="image/*"
                      name="images"
                      multiple
                      onChange={handleChange}
                    />

                    {imagesPreview.length > 0 && (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {imagesPreview.map((imgUrl, i) => (
                          <div
                            key={i}
                            style={{
                              position: "relative",
                              width: 90,
                              height: 90,
                              borderRadius: 6,
                              overflow: "hidden",
                            }}
                          >
                            <img
                              src={imgUrl}
                              alt={`preview-${i}`}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => removeCarouselImage(i)}
                              title="Supprimer"
                              aria-label="Supprimer"
                              style={{
                                position: "absolute",
                                top: 2,
                                right: 2,
                                width: 22,
                                height: 22,
                                lineHeight: "18px",
                                borderRadius: "50%",
                                border: "none",
                                cursor: "pointer",
                                background: "rgba(0,0,0,0.6)",
                                color: "#fff",
                                fontWeight: 700,
                              }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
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
                        placeholder="Ex : T-Shirt coton col rond"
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
                        placeholder="Description courte du produit…"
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
                        placeholder="Ex : 59.99"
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
                        placeholder="Ex : 22.50"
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
                        placeholder="Ex : 25"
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
                        placeholder="Ex : Noir, Blanc…"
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
                          Actif (visible en boutique)
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="d-flex gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetForm}
                  disabled={submitting}
                >
                  Réinitialiser
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Ajout en cours…" : "Ajouter le produit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
