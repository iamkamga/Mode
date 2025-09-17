
export const SIZE_CHARTS = {
  // T-Shirt Homme, mesures en cm
  "T-Shirt:Homme": {
    unit: "cm",
    rows: [
      { label: "Tour de poitrine", sizes: { XS: 84,  S: 90,  M: 96,  L: 102, XL: 108 } },
      { label: "Tour de taille",   sizes: { XS: 72,  S: 78,  M: 84,  L: 90,  XL: 96  } },
      { label: "Tour de hanches",  sizes: { XS: 88,  S: 94,  M: 100, L: 106, XL: 112 } },
    ],
  },

  // T-Shirt Femme
  "T-Shirt:Femme": {
    unit: "cm",
    rows: [
      { label: "Poitrine", sizes: { XS: 78,  S: 84,  M: 90,  L: 96,  XL: 102 } },
      { label: "Taille",   sizes: { XS: 62,  S: 68,  M: 74,  L: 80,  XL: 86  } },
      { label: "Hanches",  sizes: { XS: 86,  S: 92,  M: 98,  L: 104, XL: 110 } },
    ],
  },

  // Pantalon Homme
  "Pantalon:Homme": {
    unit: "cm",
    rows: [
      { label: "Taille",   sizes: { 28: 71, 30: 76, 32: 81, 34: 86, 36: 91 } },
      { label: "Hanches",  sizes: { 28: 90, 30: 95, 32: 100,34: 105,36: 110 } },
      { label: "Entrejambe", sizes: { Court: 76, Standard: 81, Long: 86 } },
    ],
  },

  // Chaussures Femme (conversion EU → US indicatif)
  "Souliers:Femme": {
    unit: "EU/US",
    rows: [
      { label: "EU → US", sizes: { 36: "5.5", 37: "6.5", 38: "7.5", 39: "8.5", 40: "9" } },
    ],
  },
// Robe Femme (cm)
  "Robe:Femme": {
    unit: "cm",
    rows: [
      { label: "Poitrine", sizes: { XS: 80, S: 86, M: 92, L: 98,  XL: 104 } },
      { label: "Taille",   sizes: { XS: 62, S: 68, M: 74, L: 80,  XL: 86  } },
      { label: "Hanches",  sizes: { XS: 86, S: 92, M: 98, L: 104, XL: 110 } },
    ],
  },

  // Souliers Homme (conversion EU → US)
  "Souliers:Homme": {
    unit: "EU/US",
    rows: [
      { label: "EU → US", sizes: { 40: "7.5", 41: "8", 42: "9", 43: "10", 44: "11" } },
    ],
  },

  // Pantalon Femme (cm)
  "Pantalon:Femme": {
    unit: "cm",
    rows: [
      { label: "Taille",   sizes: { 34: 66, 36: 70, 38: 74, 40: 78, 42: 82 } },
      { label: "Hanches",  sizes: { 34: 92, 36: 96, 38: 100,40: 104,42: 108 } },
      { label: "Entrejambe", sizes: { 34: 78, 36: 80, 38: 82, 40: 82, 42: 84 } },
    ],
  },

};
