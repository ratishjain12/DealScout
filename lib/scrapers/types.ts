export interface ProductDetails {
  title: string | null;
  price: number;
  currency: string;
  originalPrice?: number;
  imageUrl: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  url: string;
  availability?: boolean | null;
}

export interface SearchResult {
  title: string;
  price: number;
  url: string;
  imageUrl: string;
  marketplace: string;
}

export interface MarketplaceScraper {
  extractProduct(url: string): Promise<ProductDetails | null>;
}
