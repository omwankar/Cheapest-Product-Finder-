import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { GitCompare, Search } from 'lucide-react';
import { compareAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Breadcrumb from '../components/common/Breadcrumb';
import { useComparisonStore } from '../store/comparisonStore';

export default function Compare() {
  const [searchParams] = useSearchParams();
  const { compareList } = useComparisonStore();
  const [idsInput, setIdsInput] = useState('');
  const [productIds, setProductIds] = useState<string[]>([]);

  useEffect(() => {
    const fromUrl = searchParams.get('ids');
    if (fromUrl) {
      const ids = fromUrl.split(',').filter(Boolean);
      setProductIds(ids);
      setIdsInput(ids.join(', '));
    } else if (compareList.length > 0) {
      const ids = compareList.map((p) => p.product_id);
      setProductIds(ids);
      setIdsInput(ids.join(', '));
    }
  }, [searchParams, compareList]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['compare', productIds],
    queryFn: () => compareAPI.compare(productIds),
    enabled: productIds.length > 0,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const ids = idsInput.split(',').map((id) => id.trim()).filter(Boolean);
    setProductIds(ids);
  };

  const products = data?.data?.products || [];

  return (
    <div className="max-w-5xl mx-auto animate-fade-in pb-24">
      <Breadcrumb
        items={[
          { label: 'Home', path: '/' },
          { label: 'Compare' },
        ]}
      />

      <h1 className="text-3xl font-bold mb-6 text-gray-100">Compare Products</h1>

      <form onSubmit={handleSubmit} className="mb-8 flex gap-2">
        <input
          type="text"
          value={idsInput}
          onChange={(e) => setIdsInput(e.target.value)}
          placeholder="Enter product IDs separated by commas"
          className="flex-1 bg-[#161b22] border border-[#30363d] text-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-500 transition hover:scale-[1.02]"
        >
          Compare
        </button>
      </form>

      {isLoading && <LoadingSpinner />}

      {error && (
        <p className="text-red-400 text-center py-8">Failed to compare products.</p>
      )}

      {productIds.length === 0 && !isLoading && (
        <div className="text-center py-16 bg-[#161b22] border border-[#30363d] rounded-xl">
          <GitCompare className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-300 mb-2">No products to compare</h2>
          <p className="text-gray-500 mb-6">Add products from search results using the Compare button</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-500"
          >
            <Search className="w-4 h-4" /> Browse Products
          </Link>
        </div>
      )}

      {products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((product: {
            product_id: string;
            name: string;
            image_url?: string;
            best_price: number;
            best_source: string;
            prices: Array<{ source: string; price: number; url: string }>;
          }) => (
            <div key={product.product_id} className="bg-[#161b22] border border-[#30363d] rounded-xl card-lift p-6">
              <h3 className="font-semibold text-lg mb-4 text-gray-100">{product.name}</h3>
              {product.image_url && (
                <img src={product.image_url} alt={product.name} className="w-32 h-32 object-cover rounded-lg mb-4 border border-[#30363d]" />
              )}
              <p className="text-2xl font-bold text-emerald-400 mb-4">
                ₹{product.best_price.toLocaleString('en-IN')}
              </p>
              <p className="text-sm text-gray-500 mb-4">Best on {product.best_source}</p>
              <div className="space-y-2">
                {product.prices.map((p) => (
                  <div key={p.source} className="flex justify-between items-center border-t border-[#30363d] pt-2">
                    <span className="capitalize font-medium text-gray-400">{p.source}</span>
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 font-semibold">
                      ₹{p.price.toLocaleString('en-IN')}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
