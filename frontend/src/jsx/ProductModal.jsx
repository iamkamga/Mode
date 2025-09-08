import React, { useState, useEffect, useContext } from "react";
import { Modal, Carousel } from "react-bootstrap";
import "../css/products.css";
import ProductWishlistContext from "../contexts/ProductWishlistContext";
import { useUserName } from "../hooks/useUserName.js";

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
        <div className="mb-3">
          <h2 className="me-2">4.0</h2>
          <i className="bi bi-star-fill text-warning"></i>
          <i className="bi bi-star-fill text-warning"></i>
          <i className="bi bi-star-fill text-warning"></i>
          <i className="bi bi-star-fill text-warning"></i>
          <i className="bi bi-star text-warning"></i>
        </div>

        <div>
          <div className="d-flex">
            <p className="user-comment mb-0 me-2">Lilia</p>
            <p className="date-comment mb-0">15/07/2025</p>
          </div>
          <div className="mb-0">
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
          </div>
          <p>
            Super franchement très confortable, peut se porter avec plusieurs de
            mes pantalons. À recommander!
          </p>
        </div>
        <div>
          <div className="d-flex">
            <p className="user-comment mb-0 me-2">Yulena</p>
            <p className="date-comment mb-0">08/07/2025</p>
          </div>
          <div className="mb-0">
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
          </div>
          <p>J'ai beaucoup aimé ce produit il me va comme un gant!</p>
        </div>
        <div>
          <div className="d-flex">
            <p className="user-comment mb-0 me-2">Lucy</p>
            <p className="date-comment mb-0">11/06/2025</p>
          </div>
          <div className="mb-0">
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star-fill text-warning"></i>
            <i className="bi bi-star text-warning"></i>
          </div>
          <p>Assez bien dans l'ensemble mais aurait pu etre plus élastique.</p>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default ProductModal;
