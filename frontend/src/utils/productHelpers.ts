import type { ProductResult } from '../types/product';

export function getRetailerStyle(source: string) {
  const s = source.toLowerCase();
  if (s.includes('amazon')) {
    return { label: 'Amazon', color: 'text-orange-400', bg: 'bg-orange-950/50', border: 'border-orange-800' };
  }
  if (s.includes('flipkart')) {
    return { label: 'Flipkart', color: 'text-blue-400', bg: 'bg-blue-950/50', border: 'border-blue-800' };
  }
  return { label: source, color: 'text-gray-300', bg: 'bg-gray-800', border: 'border-gray-700' };
}

/** Build a direct product page URL on Amazon or Flipkart. */
export function getRetailerProductUrl(
  source: string,
  url: string,
  sourceId?: string | null,
): string {
  const s = source.toLowerCase();
  if (s.includes('amazon')) {
    if (sourceId && /^[A-Z0-9]{10}$/i.test(sourceId)) {
      return `https://www.amazon.in/dp/${sourceId}`;
    }
    const match = url?.match(/amazon\.in\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
    if (match) return `https://www.amazon.in/dp/${match[1]}`;
    if (url?.startsWith('/')) return `https://www.amazon.in${url.split('?')[0]}`;
  }
  if (s.includes('flipkart')) {
    if (url?.startsWith('http')) return url;
    if (url?.startsWith('/')) return `https://www.flipkart.com${url}`;
  }
  if (url?.startsWith('http')) return url;
  return '';
}

export function getBestDealUrl(product: ProductResult): string {
  const best =
    product.all_prices.find((p) => p.source === product.best_source) || product.all_prices[0];
  if (!best) return '';
  return getRetailerProductUrl(best.source, best.url, best.source_id);
}

export function getRetailerButtonLabel(source: string): string {
  const s = source.toLowerCase();
  if (s.includes('amazon')) return 'View on Amazon';
  if (s.includes('flipkart')) return 'View on Flipkart';
  return 'View Deal';
}

/** Deterministic pseudo-rating from product id (UI placeholder until API provides ratings). */
export function enrichProduct(product: ProductResult): ProductResult {
  const hash = product.product_id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const rating = 3.5 + (hash % 15) / 10;
  const reviewCount = 50 + (hash % 5000);
  const hoursUntilExpiry = 2 + (hash % 36);
  const expiresAt = new Date(Date.now() + hoursUntilExpiry * 3600000).toISOString();

  return {
    ...product,
    rating: Math.round(rating * 10) / 10,
    review_count: reviewCount,
    in_stock: true,
    expires_at: product.savings_percent > 5 ? expiresAt : undefined,
  };
}

export function generateDealSummary(product: ProductResult): string {
  const savings = product.savings_amount;
  const pct = Math.round(product.savings_percent);
  if (savings > 0) {
    return `Save ₹${savings.toLocaleString('en-IN')} (${pct}%) — best price on ${product.best_source}. Compare ${product.all_prices.length} retailer${product.all_prices.length > 1 ? 's' : ''} before you buy.`;
  }
  return `Best available price on ${product.best_source}. Check all ${product.all_prices.length} sources for the latest offers.`;
}

export function getDealBadges(product: ProductResult): Array<{ label: string; className: string }> {
  const badges: Array<{ label: string; className: string }> = [];
  if (product.savings_percent > 20) {
    badges.push({ label: 'HOT DEAL', className: 'bg-gradient-to-r from-red-500 to-orange-500 text-white' });
  }
  if (product.expires_at) {
    const hoursLeft = (new Date(product.expires_at).getTime() - Date.now()) / 3600000;
    if (hoursLeft <= 12 && hoursLeft > 0) {
      badges.push({ label: 'ENDING SOON', className: 'bg-amber-500 text-white' });
    }
  }
  if ((product.review_count ?? 0) > 1000) {
    badges.push({ label: 'TRENDING', className: 'bg-emerald-500 text-white' });
  }
  return badges;
}
