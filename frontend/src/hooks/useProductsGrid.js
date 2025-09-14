import { useState, useEffect, useMemo } from "react";

export function useProductsGrid() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/wishlist")
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json.wishlist)) {
          setProducts(json.wishlist);
        } else {
          console.warn("Format inattendu :", json);
          setProducts([]);
        }
      })
      .catch((err) =>
        console.error("Erreur lors du chargement de la wishlist", err)
      );
  }, []);

  // ================== Recherche & Genre ==================
  const [search, setSearch] = useState("");
  const [searchTriggered, setSearchTriggered] = useState(false);
  const [gender, setGender] = useState("");

  // ================== Modale produit ==================
  const [show, setShow] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const handleShow = (product) => {
    setSelectedProduct(product);
    setShow(true);
  };
  const handleClose = () => {
    setSelectedProduct(null);
    setShow(false);
  };

  // ================== UI tailles ==================
  const [openSizesId, setOpenSizesId] = useState(null);
  const [pickedSize, setPickedSize] = useState({});
  const toggleSizes = (id) =>
    setOpenSizesId((prev) => (prev === id ? null : id));

  // ================== Filtres ==================
  const [selectedSizes, setSelectedSizes] = useState(new Set());
  const [selectedCategories, setSelectedCategories] = useState(new Set());
  const [selectedColors, setSelectedColors] = useState(new Set());

  const toggleInSet = (setter) => (value) => {
    setter((prev) => {
      const next = new Set(prev);
      next.has(value) ? next.delete(value) : next.add(value);
      return next;
    });
  };

  const toggleSize = toggleInSet(setSelectedSizes);
  const toggleCategory = toggleInSet(setSelectedCategories);
  const toggleColor = toggleInSet(setSelectedColors);

  // ================== Prix dynamique ==================
  const minPrice = useMemo(
    () => Math.min(...products.map((p) => p.price)),
    [products]
  );
  const maxPrice = useMemo(
    () => Math.max(...products.map((p) => p.price)),
    [products]
  );
  const [priceMin, setPriceMin] = useState(minPrice);
  const [priceMax, setPriceMax] = useState(maxPrice);

  useEffect(() => {
    setPriceMin(minPrice);
    setPriceMax(maxPrice);
  }, [minPrice, maxPrice]);

  // ================== Reset filtres ==================
  const resetFilters = () => {
    setSelectedSizes(new Set());
    setSelectedCategories(new Set());
    setSelectedColors(new Set());
    setGender("");
    setPriceMin(minPrice);
    setPriceMax(maxPrice);
    setSearch("");
    setSearchTriggered(false);
    setCurrentPage(1);
  };

  // ================== Filtrage ==================
  const filtered = useMemo(() => {
    let res = products.filter((p) => {
      if (gender && p.gender !== gender) return false;
      if (selectedSizes.size && !p.sizes?.some((s) => selectedSizes.has(s)))
        return false;
      if (selectedCategories.size && !selectedCategories.has(p.category))
        return false;
      if (selectedColors.size && !selectedColors.has(p.color)) return false;
      if (typeof priceMin === "number" && p.price < priceMin) return false;
      if (typeof priceMax === "number" && p.price > priceMax) return false;
      return true;
    });

    if (searchTriggered && search.trim() !== "") {
      const q = search.trim().toLowerCase();
      res = res.filter(
        (p) =>
          p.title.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q)
      );
    }

    return res;
  }, [
    products,
    gender,
    selectedSizes,
    selectedCategories,
    selectedColors,
    priceMin,
    priceMax,
    search,
    searchTriggered,
  ]);

  // ================== Pagination ==================
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    gender,
    selectedSizes,
    selectedCategories,
    selectedColors,
    priceMin,
    priceMax,
    searchTriggered,
  ]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") goToPage(currentPage + 1);
      if (e.key === "ArrowLeft") goToPage(currentPage - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentPage, totalPages]);

  return {
    currentItems,
    toggleSizes,
    openSizesId,
    pickedSize,
    setPickedSize,
    handleShow,
    show,
    selectedProduct,
    handleClose,
    search,
    setSearch,
    searchTriggered,
    setSearchTriggered,
    gender,
    setGender,
    selectedSizes,
    selectedCategories,
    selectedColors,
    toggleSize,
    toggleCategory,
    toggleColor,
    priceMin,
    priceMax,
    setPriceMin,
    setPriceMax,
    resetFilters,
    currentPage,
    totalPages,
    goToPage,
  };
}
