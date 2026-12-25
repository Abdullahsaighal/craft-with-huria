export interface ProductImage {
  url: string;
  alt: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  price: number;
  compareAtPrice: number | null;
  shortDescription: string;
  description: string;
  images: ProductImage[];
  colors: ProductColor[];
  sizes: string[];
  stock: number;
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}
