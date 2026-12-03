const categoryLabels: Record<string, string> = {
  pyramids: "Pyramids",
  yantras: "Yantras",
  figurines: "Figurines",
  kits: "Kits",
};

export const shopContent = {
  title: "Vastu Products",
  description: "Browse our Vastu products, delivered across India.",
  featured: {
    title: "Popular products",
    description: "A few favourites from our shop.",
  },
  emptyState: "No products found in this category.",
  priceNote: {
    inclusive: "Inclusive of all taxes",
    exclusive: "Plus GST as applicable",
  },
  categoryLabels,
} as const;
