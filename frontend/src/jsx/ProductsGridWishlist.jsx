import { useProductsGrid } from "../hooks/useProductsGrid.js";
import { products } from "../data/productsData.js";
import { ProductModal } from "./ProductModal.jsx";
import ProductWishlistContext from "../contexts/ProductWishlistContext.jsx";
import { useContext } from "react";

export default function ProductsGrid() {
  const { data, setData } = useContext(ProductWishlistContext);
  const {
    toggleSizes,
    openSizesId,
    pickedSize,
    setPickedSize,
    handleShow,
    show,
    selectedProduct,
    handleClose,
  } = useProductsGrid(products);

  {
    /* Grille produits */
  }
  return (
    <section className="col-12 col-lg-12 px-4">
      {data.length === 0 ? (
        <p className="text-center text-muted">Votre wishlist est vide.</p>
      ) : (
        <>
          <div className="row g-4">
            {data.map((p) => (
              <div key={p.id} className="col-12 col-md-6 col-xl-3">
                <article className="product-card h-100">
                  <div className="img-wrap">
                    <img src={p.img} alt={p.title} />
                  </div>
                  <div className="meta">
                    <div className="tag">{p.tag}</div>
                    <div className="title">{p.title}</div>

                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <div className="price">{p.price}$</div>
                      <button
                        className="btn btn-sm btn-warning rounded-pill px-3"
                        onClick={() => toggleSizes(p.id)}
                      >
                        {openSizesId === p.id ? "Masquer" : "Voir"}
                      </button>
                    </div>

                    {/* Tailles dans la carte */}
                    {openSizesId === p.id && (
                      <div className="mt-3 pt-2 border-top">
                        <div className="filter-label mb-2">
                          TAILLES DISPONIBLES{" "}
                        </div>

                        <div className="d-flex gap-2 flex-wrap">
                          {(p.sizes ?? []).map((s) => {
                            const active = pickedSize[p.id] === s;
                            return (
                              <button
                                key={`${p.id}-${s}`}
                                type="button"
                                className={
                                  "size-chip " + (active ? "active" : "")
                                }
                                onClick={() =>
                                  setPickedSize((m) => ({ ...m, [p.id]: s }))
                                }
                              >
                                {s}
                              </button>
                            );
                          })}
                        </div>

                        <div className="d-flex justify-content-end mt-2">
                          <button
                            className="btn btn-outline-dark btn-sm rounded-pill"
                            onClick={() => handleShow(p)}
                          >
                            Détails
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              </div>
            ))}
          </div>

          {/* Modale produit complète */}
          <ProductModal
            show={show}
            handleClose={handleClose}
            product={selectedProduct}
          />
        </>
      )}
    </section>
  );
}
