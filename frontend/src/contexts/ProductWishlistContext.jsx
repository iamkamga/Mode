import { createContext, useState, useEffect } from "react";

const ProductWishlistContext = createContext();

export function WishListProvider({ children }) {
  {
    /*Liste des produits dans la wishlist sauvegardeée dans le local storage.*/
  }
  const [produitsFavoris, setProduitsFavoris] = useState(() => {
    const saved = localStorage.getItem("wishlist");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(produitsFavoris));
  }, [produitsFavoris]);

  console.log("Provider produits favoris:", produitsFavoris);

  const handleAjusterProduitFavoris = (item) => {
    const existe = produitsFavoris.some((t) => t.id === item.id);

    if (existe) {
      setProduitsFavoris(produitsFavoris.filter((t) => t.id !== item.id));
      alert("Porduit retiré de la wishlist avec succès!");
      {
        /*Retire un produit s'il existe dans la wishlist*/
      }
    } else {
      setProduitsFavoris([...produitsFavoris, item]);
      alert("Porduit ajouté dans la wishlist avec succès!");
      {
        /*Ajoute un produit s'il n'existe pas dans la wishlist*/
      }
    }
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
