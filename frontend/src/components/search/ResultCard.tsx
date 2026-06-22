import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  GitCompare,
  Heart,
  ShoppingCart,
  Sparkles,
  Star,
  Check,
} from 'lucide-react';
import { useState } from 'react';
import type { ProductResult } from '../../types/product';
import {
  enrichProduct,
  generateDealSummary,
  getDealBadges,
  getRetailerStyle,
  getBestDealUrl,
  getRetailerButtonLabel,
  getRetailerProductUrl,
} from '../../utils/productHelpers';
import CountdownTimer from '../common/CountdownTimer';
import { MAX_COMPARE_ITEMS, useComparisonStore } from '../../store/comparisonStore';
import { useToastStore } from '../../store/toastStore';

interface ResultCardProps {
  product: ProductResult;
}

export default function ResultCard({ product: rawProduct }: ResultCardProps) {
  const product = enrichProduct(rawProduct);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [pricesExpanded, setPricesExpanded] = useState(false);
  const [detailsExpanded, setDetailsExpanded] = useState(false);

  const { addToCompare, removeFromCompare, isInCompare } = useComparisonStore();
  const addToast = useToastStore((s) => s.addToast);
  const inCompare = isInCompare(product.product_id);

  const savingsPercent = Math.round(product.savings_percent);
  const badges = getDealBadges(product);
  const aiSummary = generateDealSummary(product);
  const dealUrl = getBestDealUrl(product);
  const dealLabel = getRetailerButtonLabel(product.best_source);

  const sortedPrices = [...product.all_prices].sort((a, b) => a.price - b.price);

  const handleCompare = () => {
    if (inCompare) {
      removeFromCompare(product.product_id);
      addToast('Removed from compare', 'info');
      return;
    }
    const added = addToCompare(product);
    if (added) {
      addToast('Added to compare', 'success');
    } else {
      addToast(`Max ${MAX_COMPARE_ITEMS} products to compare`, 'warning');
    }
  };

  return (
    <div className="relative bg-[#161b22] rounded-xl card-lift border border-[#30363d] overflow-hidden">
      {badges.length > 0 && (
        <div className="absolute top-3 right-3 flex flex-col gap-1 z-10">
          {badges.map((b) => (
            <span key={b.label} className={`text-xs font-bold px-2 py-1 rounded-full shadow-lg ${b.className}`}>
              {b.label}
            </span>
          ))}
        </div>
      )}

      <div className="p-4 md:p-5 flex flex-col sm:flex-row gap-4">
        <div className="flex-shrink-0 w-full sm:w-36 h-36 bg-[#21262d] rounded-lg overflow-hidden border border-[#30363d]">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-600 text-4xl">?</div>
          )}
        </div>

        <div className="flex-grow min-w-0">
          <h3 className="text-lg font-semibold text-gray-100 mb-1 pr-24 line-clamp-2">{product.name}</h3>

          <div className="flex items-center gap-2 mb-2 text-sm flex-wrap">
            <div className="flex items-center gap-0.5 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <span className="font-medium text-gray-200">{product.rating?.toFixed(1)}</span>
            </div>
            <span className="text-gray-500">({product.review_count?.toLocaleString('en-IN')} reviews)</span>
            {product.in_stock && (
              <span className="text-emerald-400 text-xs font-medium">✓ In Stock</span>
            )}
          </div>

          {product.category && (
            <p className="text-gray-500 text-xs uppercase tracking-wide mb-3">{product.category}</p>
          )}

          <div className="mb-3">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-bold text-emerald-400">
                ₹{product.best_price.toLocaleString('en-IN')}
              </span>
              {product.original_price > product.best_price && (
                <span className="text-lg text-gray-500 line-through">
                  ₹{product.original_price.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            {product.savings_amount > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-lg font-bold text-emerald-300">
                  Save ₹{product.savings_amount.toLocaleString('en-IN')}
                </span>
                <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                  {savingsPercent}% OFF
                </span>
              </div>
            )}

            {savingsPercent > 0 && (
              <div className="mt-2 h-2 bg-[#21262d] rounded-full overflow-hidden max-w-xs">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full transition-all"
                  style={{ width: `${Math.min(savingsPercent, 100)}%` }}
                />
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 mb-3 p-3 bg-[#21262d] rounded-lg border border-[#30363d]">
            <Sparkles className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-400 italic">{aiSummary}</p>
          </div>

          {product.expires_at && (
            <div className="mb-3">
              <CountdownTimer expiresAt={product.expires_at} />
            </div>
          )}

          <button
            onClick={() => setPricesExpanded(!pricesExpanded)}
            className="flex items-center gap-1 text-sm text-blue-400 font-medium hover:text-blue-300 mb-3"
          >
            {pricesExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            All Prices ({product.all_prices.length} sources)
          </button>

          {pricesExpanded && (
            <div className="mb-4 border border-[#30363d] rounded-lg overflow-hidden animate-fade-in">
              {sortedPrices.map((p) => {
                const style = getRetailerStyle(p.source);
                const isBest = p.source === product.best_source;
                const rowUrl = getRetailerProductUrl(p.source, p.url, p.source_id);
                return (
                  <div
                    key={`${p.source}-${p.price}`}
                    className={`flex items-center justify-between px-4 py-3 border-b border-[#30363d] last:border-b-0 ${
                      isBest ? 'bg-emerald-950/40 border-l-4 border-l-emerald-500' : 'bg-[#161b22]'
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm font-semibold capitalize ${style.color}`}>
                        {style.label}
                      </span>
                      {isBest && (
                        <span className="text-xs bg-emerald-600 text-white px-2 py-0.5 rounded font-bold">
                          BEST PRICE
                        </span>
                      )}
                      <span className="text-xs text-gray-500">✓ Free shipping</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`font-bold ${isBest ? 'text-emerald-400' : 'text-gray-400'}`}>
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      <a
                        href={rowUrl || undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => { if (!rowUrl) e.preventDefault(); }}
                        className={`text-blue-400 hover:text-blue-300 ${!rowUrl ? 'opacity-40 pointer-events-none' : ''}`}
                        title={`Open on ${style.label}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <button
            onClick={() => setDetailsExpanded(!detailsExpanded)}
            className="text-xs text-gray-500 hover:text-blue-400 mb-3 underline"
          >
            Why is this a good deal?
          </button>

          {detailsExpanded && (
            <div className="text-sm text-gray-400 bg-blue-950/30 border border-blue-900/50 p-3 rounded-lg mb-3 animate-fade-in space-y-1">
              <p>• Cheapest among {product.all_prices.length} tracked retailer(s)</p>
              <p>• Average listed price: ₹{Math.round(product.original_price).toLocaleString('en-IN')}</p>
              <p>• You save ₹{product.savings_amount.toLocaleString('en-IN')} vs highest price</p>
              <p>• Delivery: 2–5 business days (estimated)</p>
            </div>
          )}

          <div className="flex gap-2 flex-wrap">
            {dealUrl ? (
              <a
                href={dealUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[140px] bg-blue-600 text-white py-3 px-5 rounded-lg font-semibold hover:bg-blue-500 transition transform hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40"
              >
                <ShoppingCart className="w-5 h-5" />
                {dealLabel}
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex-1 min-w-[140px] bg-[#21262d] text-gray-500 py-3 px-5 rounded-lg font-semibold cursor-not-allowed flex items-center justify-center gap-2 border border-[#30363d]"
              >
                <ShoppingCart className="w-5 h-5" />
                Link unavailable
              </button>
            )}
            <button
              onClick={handleCompare}
              className={`flex-1 min-w-[140px] py-3 px-5 rounded-lg font-semibold border-2 transition transform hover:scale-[1.02] flex items-center justify-center gap-2 ${
                inCompare
                  ? 'border-emerald-500 bg-emerald-950/50 text-emerald-400'
                  : 'border-[#30363d] text-blue-400 hover:bg-[#21262d] hover:border-blue-500/50'
              }`}
            >
              {inCompare ? <Check className="w-5 h-5" /> : <GitCompare className="w-5 h-5" />}
              {inCompare ? 'Added' : 'Compare'}
            </button>
            <button
              onClick={() => setIsWishlisted(!isWishlisted)}
              className={`px-4 py-3 rounded-lg border-2 transition ${
                isWishlisted
                  ? 'bg-red-950/50 border-red-500/50 text-red-400'
                  : 'border-[#30363d] text-gray-500 hover:border-red-500/50 hover:text-red-400'
              }`}
            >
              <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
