import React, { useState, useEffect, useContext } from "react";
import { Modal, Carousel } from "react-bootstrap";
import "../css/products.css";
import ProductWishlistContext from "../contexts/ProductWishlistContext";
import { useUserName } from "../hooks/useUserName.js";
import axios from "axios";

/* === BASE API UNIQUEMENT EN LOCALHOST === */
const API =
  (process.env.REACT_APP_API && process.env.REACT_APP_API.trim()) ||
  "http://localhost:5000";

export function ProductModal({ show, handleClose, product }) {
  const [selectedColor, setSelectedColor] = useState(null);
  const productWishlistContext = useContext(ProductWishlistContext);
  const { prenom } = useUserName();
  const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  const isInWishlist =
    product && wishlist.some((item) => item.id === product.id);

  {
    /* Fonction liée au bouton pour ajouter ou retirer un produit de la wishlist */
  }
  const handleClickSaved = (item) => {
    if (prenom == null) {
      alert(
        "Vous devez être connecté pour ajouter cet article à votre wishlist!"
      );
      return;
    }
    console.log("Ajouté à la wishlist:", item, productWishlistContext.data);
    productWishlistContext.setData(item);
  };

  const colors = [
    { name: "primary", class: "bg-primary" },
    { name: "warning", class: "bg-warning" },
    { name: "dark", class: "bg-dark" },
    { name: "light", class: "bg-light border" },
    { name: "info", class: "bg-info" },
  ];

  const [selectedSize, setSelectedSize] = useState(null);

  useEffect(() => {
    setSelectedColor(null);
  }, [product]);

  useEffect(() => {
    setSelectedColor(null);
    setSelectedSize(null);
  }, [product]);

  // ---------- Reviews state ----------
  const [reviews, setReviews] = useState([]);
  const [avg, setAvg] = useState(0);
  const [count, setCount] = useState(0);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  // Calculer la moyenne des notes
  const computeAvg = (list) => {
    if (!Array.isArray(list) || list.length === 0) return 0;
    const sum = list.reduce((s, r) => s + (Number(r.rating ?? r.note) || 0), 0);
    return sum / list.length;
  };

  // Charger les avis quand la modal s'ouvre
  useEffect(() => {
    if (!product || !show) return;

    (async () => {
      try {
        const { data } = await axios.get(
          `${API}/api/products/${product.id}/reviews`,
          { withCredentials: true }
        );

        // Supporte à la fois l’API actuelle {reviews, avg_rating, count}
        // et un éventuel tableau brut.
        const list = Array.isArray(data.reviews)
          ? data.reviews
          : Array.isArray(data)
          ? data
          : [];

        const apiAvg =
          typeof data.avg_rating === "number" ? data.avg_rating : null;
        const apiCount = Number.isFinite(data?.count)
          ? data.count
          : Number.isFinite(data?.total)
          ? data.total
          : list.length;
        // Mettre à jour les états
        setReviews(list);
        setAvg(apiAvg !== null ? apiAvg : computeAvg(list));
        setCount(apiCount);

        const prenom = localStorage.getItem("prenom");
        setAlreadyReviewed(
          !!prenom && list.some((r) => r.auteur && r.auteur.prenom === prenom)
        );
      } catch (e) {
        console.error(e);
        setReviews([]);
        setAvg(0);
        setCount(0);
        setAlreadyReviewed(false);
      }
    })();
  }, [product, show]);
  // Soumettre un nouvel avis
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
      const res = await axios.post(
        `${API}/api/products/${product.id}/reviews`,
        { rating, comment },
        { withCredentials: true }
      );
      setMessage(res.data?.message || "Avis enregistré.");
      setAlreadyReviewed(true);

      // Recharger proprement les agrégats
      const { data } = await axios.get(
        `${API}/api/products/${product.id}/reviews`,
        { withCredentials: true }
      );
      const list = Array.isArray(data.reviews) ? data.reviews : [];
      setReviews(list);
      setAvg(
        typeof data.avg_rating === "number" ? data.avg_rating : computeAvg(list)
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
  if (!product) return null;
  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>{product.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Carousel controls={true} indicators={false} interval={null}>
          {product.images.map((img, idx) => (
            <Carousel.Item key={idx}>
              <img
                src={img}
                alt={`Image ${idx + 1}`}
                className="d-block w-100"
                style={{ maxHeight: "400px", objectFit: "cover" }}
              />
            </Carousel.Item>
          ))}
        </Carousel>
        <p>{product.tag}</p>
        <p>
          <strong>{product.price}$</strong>
        </p>
        {/* Couleur */}
        <div className="mb-4">
          <div className="filter-label">COULEUR</div>
          <div className="mt-2 d-flex align-items-center gap-3">
            {colors.map((color) => (
              <span
                key={color.name}
                className={`color-dot ${color.class} ${
                  selectedColor === color.name ? "active" : ""
                }`}
                onClick={() => setSelectedColor(color.name)}
              ></span>
            ))}
          </div>
        </div>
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
        </div>
        {/* Description */}
        <p>{product.description}</p>
        <div className="d-flex">
          <a href="#" className="nav-link text-dark">
            <i className="bi bi-cart2 cart-icon"></i>
          </a>
          <button
            type="button"
            className="btn-heart"
            onClick={() => handleClickSaved(product)}
          >
            <i
              className={`bi bi-heart-fill ms-3 heart-icon ${
                isInWishlist && prenom != null ? "active" : ""
              }`}
            ></i>
          </button>
        </div>
        {/* Avis des clients  */}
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
            <li key={r.id} className="mb-2 border-bottom pb-2">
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

        {/* Formulaire d'ajout d'avis */}
        <div className="mt-3">
          <h6>Donner mon avis</h6>

          {!localStorage.getItem("prenom") && (
            <div className="alert alert-info">Authentification requise.</div>
          )}
          {alreadyReviewed && (
            <div className="alert alert-secondary">
              Vous avez déjà laissé un avis pour ce produit.
            </div>
          )}

          {!alreadyReviewed && !!localStorage.getItem("prenom") && (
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
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default ProductModal;
