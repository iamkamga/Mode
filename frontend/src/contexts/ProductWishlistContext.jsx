import { createContext, useState } from "react";

const ProductWishlistContext = createContext();

export function WishListProvider({ children }) {
  const [produitsFavoris, setProduitsFavoris] = useState([]);
  console.log("Provider produits favoris:", produitsFavoris);

  const handleAjusterProduitFavoris = (item) => {
    const existe = produitsFavoris.some((t) => t.id === item.id);

    if (existe) {
      setProduitsFavoris(produitsFavoris.filter((t) => t.id !== item.id));
    } else {
      setProduitsFavoris([...produitsFavoris, item]);
    }
  };

  return (
    <ProductWishlistContext.Provider
      value={{ data: produitsFavoris, setData: handleAjusterProduitFavoris }}
    >
      {children}
    </ProductWishlistContext.Provider>
  );
}

export default ProductWishlistContext;
