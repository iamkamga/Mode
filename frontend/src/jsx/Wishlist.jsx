import { Link } from "react-router-dom";
import "../css/style.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "../css/wishlist.css";
import ProductsGridWishlist from "./ProductsGridWishlist.jsx";
import ProductModal from "./ProductModal.jsx";
import { useUserName } from "../hooks/useUserName.js";
import { useProductsGrid } from "../hooks/useProductsGrid.js";
import Header from "../Layouts/Header.js";
import Footer from "../Layouts/Footer.js";

export default function Wishlist() {
  const { prenom, loading } = useUserName();
  const { show, handleClose, selectedProduct } = useProductsGrid();

  if (loading) {
    return <p className="text-center">Chargement...</p>;
  }

  return (
    <div>
      {/* ========= HEADER ========= */}
      <Header />

      {/* ========= Banderole ========= */}
      <div className="wishlist-banner">
        <h1>Wishlist - Visualisez vos futurs achats</h1>
      </div>

      {/* Condition pour afficher la wishlist */}
      {prenom != null ? (
        <>
          <ProductsGridWishlist />

          <ProductModal
            show={show}
            handleClose={handleClose}
            product={selectedProduct}
          />
        </>
      ) : (
        <>
          <h2 className="d-flex justify-content-center mb-5">
            Vous devez être connecté pour avoir accès à votre wishlist!
          </h2>
          <div className="text-center d-flex flex-column gap-4 w-25 mx-auto">
            <Link to="/login" className="btn buttonLogin">
              Me connecter
            </Link>

            <Link to="/signup" className="btn btn-primary buttonSignup">
              M'inscrire
            </Link>
          </div>
        </>
      )}
      {/* ========= FOOTER ============ */}
      <Footer />
    </div>
  );
}
