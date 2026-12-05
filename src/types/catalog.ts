export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  highlights: readonly string[];
  category: string;
  type: "PHYSICAL" | "DIGITAL";
  pricePaise: number;
  mrpPaise: number | null;
  gstRatePercent: number;
  hsnCode: string;
  weightGrams: number | null;
  images: readonly string[];
  image: string;
  inStock: boolean;
  featured: boolean;
  sortOrder: number;
}

export interface ProductCategory {
  slug: string;
  label: string;
  count: number;
}

export interface ProductListOptions {
  category?: string;
  featuredOnly?: boolean;
  limit?: number;
}

export interface Consultation {
  id: string;
  slug: string;
  name: string;
  kind: "ASTROLOGY" | "VASTU";
  shortDescription: string;
  description: string;
  includes: readonly string[];
  pricePaise: number;
  gstRatePercent: number;
  sacCode: string;
  durationMinutes: number;
  mode: "PHONE" | "VIDEO";
  deliverables: { recording: boolean; pdfReport: boolean };
  sortOrder: number;
}
