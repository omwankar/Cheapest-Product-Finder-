import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, X, Loader2 } from 'lucide-react';
import { useSearch } from '../hooks/useSearch';
import ResultCard from '../components/search/ResultCard';
import Filters from '../components/search/Filters';
import SkeletonResultCard from '../components/search/SkeletonResultCard';
import EmptySearchState from '../components/search/EmptySearchState';
import Breadcrumb from '../components/common/Breadcrumb';
import type { ProductResult } from '../types/product';

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
    const { results, isLoading, error, scrapeInfo, appliedFilters, parsedQuery } = useSearch();
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const query = searchParams.get('q') || '';
  const hotDealsOnly = searchParams.get('hot_deals') === 'true';

  const filteredResults = useMemo(() => {
    let items = results as ProductResult[];
    if (hotDealsOnly) items = items.filter((p) => p.savings_percent > 20);
    return items;
  }, [results, hotDealsOnly]);

  const stats = useMemo(() => {
    if (filteredResults.length === 0) return null;
    const avgPrice = filteredResults.reduce((s, p) => s + p.best_price, 0) / filteredResults.length;
    const maxSavings = Math.max(...filteredResults.map((p) => p.savings_percent));
    const sources = new Set(filteredResults.flatMap((p) => p.all_prices.map((x) => x.source)));
    return { avgPrice, maxSavings, sourceCount: sources.size };
  }, [filteredResults]);

  const activeFilters = useMemo(() => {
    const chips: Array<{ key: string; label: string }> = [];
    const min = searchParams.get('min_price');
    const max = searchParams.get('max_price');
    const cat = searchParams.get('category');
    const sort = searchParams.get('sort');
    if (min) chips.push({ key: 'min_price', label: `Min: ₹${min}` });
    if (max) chips.push({ key: 'max_price', label: `Max: ₹${max}` });
    if (cat) chips.push({ key: 'category', label: `Category: ${cat}` });
    if (sort && sort !== 'best_match') chips.push({ key: 'sort', label: `Sort: ${sort}` });
    if (hotDealsOnly) chips.push({ key: 'hot_deals', label: 'Hot Deals' });
    return chips;
  }, [searchParams, hotDealsOnly]);

  const removeFilter = (key: string) => {
    const params = new URLSearchParams(searchParams);
    params.delete(key);
    setSearchParams(params);
  };

  const clearFilters = () => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    setSearchParams(params);
  };

  if (isLoading) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center gap-3 mb-6 p-4 bg-blue-950/40 border border-blue-800/50 rounded-xl">
          <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
          <div>
            <p className="font-medium text-blue-300">Searching for best deals...</p>
            <p className="text-sm text-blue-400/70">Fetching live prices from Amazon & Flipkart</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <aside className="hidden md:block md:col-span-1">
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl h-96 shimmer" />
          </aside>
          <div className="md:col-span-3 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonResultCard key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <p className="text-red-400 text-xl font-semibold mb-2">Oops! Something went wrong</p>
        <p className="text-gray-500 mb-6">Failed to load search results. Please try again.</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-500"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in pb-24">
      <Breadcrumb
        items={[
          { label: 'Home', path: '/' },
          { label: 'Search', path: '/search' },
          { label: query || 'Results' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <aside className="md:col-span-1">
          <Filters />
        </aside>

        <div className="md:col-span-3">
          <div className="bg-[#161b22] rounded-xl border border-[#30363d] p-5 mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-100 mb-1">Search Results</h1>
                <p className="text-gray-400">
                  Found <strong className="text-gray-200">{filteredResults.length}</strong> products
                  {parsedQuery && parsedQuery !== query ? (
                    <> for <strong className="text-gray-200">{parsedQuery}</strong></>
                  ) : (
                    <> for &quot;{query}&quot;</>
                  )}
                </p>
                {appliedFilters?.max_price && (
                  <p className="text-sm text-blue-400/80 mt-1">
                    Budget: up to ₹{Number(appliedFilters.max_price).toLocaleString('en-IN')}
                  </p>
                )}
                {stats && (
                  <p className="text-sm text-gray-500 mt-1">
                    Avg ₹{Math.round(stats.avgPrice).toLocaleString('en-IN')} · Save up to{' '}
                    {Math.round(stats.maxSavings)}% · From {stats.sourceCount}+ retailers
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition ${
                    viewMode === 'list' ? 'bg-blue-500/20 text-blue-400' : 'text-gray-500 hover:bg-[#21262d]'
                  }`}
                >
                  <List className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition ${
                    viewMode === 'grid' ? 'bg-blue-500/20 text-blue-400' : 'text-gray-500 hover:bg-[#21262d]'
                  }`}
                >
                  <LayoutGrid className="w-5 h-5" />
                </button>
              </div>
            </div>

            {activeFilters.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-[#30363d]">
                {activeFilters.map((f) => (
                  <span
                    key={f.key}
                    className="inline-flex items-center gap-1 bg-blue-500/20 text-blue-400 text-sm px-3 py-1 rounded-full border border-blue-500/30"
                  >
                    {f.label}
                    <button onClick={() => removeFilter(f.key)}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-red-400 ml-2">
                  Clear All
                </button>
              </div>
            )}
          </div>

          <div className={viewMode === 'grid' ? 'grid grid-cols-1 lg:grid-cols-2 gap-4' : 'space-y-4'}>
            {filteredResults.length > 0 ? (
              filteredResults.map((product: ProductResult) => (
                <ResultCard key={product.product_id} product={product} />
              ))
            ) : (
              <EmptySearchState query={query} scrapeErrors={scrapeInfo?.errors} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
