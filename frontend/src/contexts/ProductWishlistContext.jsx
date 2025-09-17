import { createContext, useState, useEffect } from "react";

const ProductWishlistContext = createContext();

export function WishListProvider({ children }) {
  const [produitsFavoris, setProduitsFavoris] = useState([]);

  const refreshWishlist = async () => {
    const res = await fetch("/wishlist", { credentials: "include" });
    const data = await res.json();
    setProduitsFavoris(data.wishlist);
  };
  console.log(produitsFavoris);

  useEffect(() => {
    refreshWishlist();
  }, []);

  const handleAjusterProduitFavoris = async (item) => {
    const existe = produitsFavoris.some((t) => t.id === item.id);

    if (existe) {
      await fetch("/wishlist/remove", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ product_id: item.id }),
      });
      alert("Produit retiré de la wishlist avec succès!");
    } else {
      await fetch("/wishlist/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ product_id: item.id }),
      });
      alert("Produit ajouté dans la wishlist avec succès!");
    }

    await refreshWishlist(); // ← recharge la liste depuis le backend
  };

  // Donne acces a App.js d'utiliser ProductWishlistContext
  return (
    <ProductWishlistContext.Provider
      value={{ data: produitsFavoris, setData: handleAjusterProduitFavoris }}
    >
      {children}
    </ProductWishlistContext.Provider>
  );
}

export default ProductWishlistContext;
