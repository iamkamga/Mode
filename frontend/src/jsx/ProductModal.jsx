// src/jsx/ProductModal.jsx
import React, { useState, useEffect, useContext } from "react";
import { Modal, Carousel } from "react-bootstrap";
import "../css/products.css";
import ProductWishlistContext from "../contexts/ProductWishlistContext";
import { useUserName } from "../hooks/useUserName.js";

export default function ProductModal({ show, handleClose, product }) {
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const productWishlistContext = useContext(ProductWishlistContext);
  const { prenom } = useUserName();
  const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  const isInWishlist = !!product && wishlist.some((item) => item.id === product.id);

  // reset sélection quand on change de produit
  useEffect(() => {
    setSelectedColor(null);
    setSelectedSize(null);
  }, [product]);

  if (!show || !product) return null;

  // ✅ Toujours fournir des tableaux aux .map()
  const images = Array.isArray(product.images)
    ? product.images
    : product.img
    ? [product.img]
    : [];

  const colors = [
    { name: "primary", class: "bg-primary" },
    { name: "warning", class: "bg-warning" },
    { name: "dark", class: "bg-dark" },
    { name: "light", class: "bg-light border" },
    { name: "info", class: "bg-info" },
  ];

  const handleClickSaved = (item) => {
    if (prenom == null) {
      alert("Vous devez être connecté pour ajouter cet article à votre wishlist!");
      return;
    }
    productWishlistContext?.setData?.(item);
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>{product.title}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {images.length > 0 && (
          <Carousel controls indicators={false} interval={null}>
            {images.map((src, idx) => (
              <Carousel.Item key={idx}>
                <img
                  src={src}
                  alt={`Image ${idx + 1}`}
                  className="d-block w-100"
                  style={{ maxHeight: "400px", objectFit: "cover" }}
                />
              </Carousel.Item>
            ))}
          </Carousel>
        )}

        <p>{product.tag}</p>
        <p><strong>{product.price}$</strong></p>

        {/* Couleur */}
        <div className="mb-4">
          <div className="filter-label">COULEUR</div>
          <div className="mt-2 d-flex align-items-center gap-3">
            {colors.map((color) => (
              <span
                key={color.name}
                className={`color-dot ${color.class} ${selectedColor === color.name ? "active" : ""}`}
                onClick={() => setSelectedColor(color.name)}
              />
            ))}
          </div>
        </div>

        {/* Taille (si tu veux utiliser les tailles du produit, remplace le tableau fixe) */}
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

        {product.description && <p>{product.description}</p>}

        <div className="d-flex">
          <a href="#" className="nav-link text-dark">
            <i className="bi bi-cart2 cart-icon"></i>
          </a>
          <button type="button" className="btn-heart" onClick={() => handleClickSaved(product)}>
            <i className={`bi bi-heart-fill ms-3 heart-icon ${isInWishlist && prenom != null ? "active" : ""}`} />
          </button>
        </div>

        {/* Avis clients (statique) */}
        {/* ... inchangé ... */}
      </Modal.Body>
    </Modal>
  );
}
