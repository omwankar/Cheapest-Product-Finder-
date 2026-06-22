export interface PriceInfo {
  source: string;
  price: number;
  currency: string;
  url: string;
  source_id?: string | null;
}

export interface ProductResult {
  product_id: string;
  name: string;
  category?: string;
  image_url?: string;
  best_price: number;
  original_price: number;
  savings_amount: number;
  savings_percent: number;
  best_source: string;
  all_prices: PriceInfo[];
  ranking_score: number;
  expires_at?: string;
  rating?: number;
  review_count?: number;
  in_stock?: boolean;
}
