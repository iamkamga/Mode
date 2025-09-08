export const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);
export const filtered = useMemo(() => {
  let res = products.filter((p) => {
    if (gender && p.gender !== gender) return false;

    if (selectedSizes.size) {
      const hasOverlap = p.sizes?.some((s) => selectedSizes.has(s));
      if (!hasOverlap) return false;
    }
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
export const indexOfLastItem = currentPage * itemsPerPage;
export const indexOfFirstItem = indexOfLastItem - itemsPerPage;
export const [openSizesId, setOpenSizesId] = useState(null);
export const [pickedSize, setPickedSize] = useState({});
export const toggleSizes = (id) =>
  setOpenSizesId((prev) => (prev === id ? null : id));

export const handleShow = (product) => {
  setSelectedProduct(product);
  setShow(true);
};
export const [show, setShow] = useState(false);
export const [selectedProduct, setSelectedProduct] = useState(null);
export const handleClose = () => {
  setSelectedProduct(null);
  setShow(false);
};
