import { Link } from "react-router-dom";
import { useContext, useState } from "react";
import "../css/style.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "../css/wishlist.css";
import ProductsGrid from "./ProductsGrid.jsx";
import ProductModal from "./ProductModal.jsx";
import { useUserName } from "../hooks/useUserName.js";
import { useProductsGrid } from "../hooks/useProductsGrid.js";
import { products } from "../data/productsData";
import Header from "../Header.js";
import Footer from "../Footer.js";
import ProductWishlistContext from "../contexts/ProductWishlistContext.jsx";

export default function Wishlist() {
  const [showGrid, setShowGrid] = useState(false);
  const { prenom } = useUserName();
  const { show, handleClose, selectedProduct } = useProductsGrid(products);
  const productWishlistContext = useContext(ProductWishlistContext);
  // Tous les produits favoris se retrouventr dans productWishlistContext.data

  function onHandleAddWishlist() {
    console.log("cliqué");
    if (prenom == null) {
      alert(
        "Vous devez etre connecté pour ajouter cet article à votre wishlist!"
      );
      return;
    } else {
      alert("Produit ajouté a la wishlist");
      setShowGrid(true);
    }
  }

  return (
    <div>
      {/* ========= HEADER ========= */}
      <Header />

      {/* ========= Banderole ========= */}
      <div className="wishlist-banner">
        <h1>Wishlist - Visualisez vos futurs achats</h1>
      </div>
      {showGrid && <ProductsGrid />}
      <ProductModal
        show={show}
        handleClose={handleClose}
        product={selectedProduct}
        onHandleAddWishlist={onHandleAddWishlist}
      />
      {/* ========= FOOTER ============ */}
      <Footer />
    </div>
  );
}
