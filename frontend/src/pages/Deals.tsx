import { useQuery } from '@tanstack/react-query';
import { Tag } from 'lucide-react';
import { dealsAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

interface Deal {
  product_id: string;
  name: string;
  category?: string;
  image_url?: string;
  original_price: number;
  current_price: number;
  savings_percent: number;
  savings_amount: number;
  best_source: string;
}

export default function Deals() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['deals'],
    queryFn: () => dealsAPI.getDeals(),
  });

  if (isLoading) return <LoadingSpinner />;

  if (error) {
    return <p className="text-center text-red-400 py-12">Failed to load deals.</p>;
  }

  const deals: Deal[] = data?.data?.deals || [];

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl font-bold mb-6 text-gray-100">Top Deals</h1>

      {deals.length === 0 ? (
        <div className="text-center py-12">
          <Tag className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No deals yet. Try searching for products first.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {deals.map((deal) => (
            <div key={deal.product_id} className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 flex gap-4 card-lift">
              <div className="w-24 h-24 bg-[#21262d] rounded-lg overflow-hidden flex-shrink-0 border border-[#30363d]">
                {deal.image_url && (
                  <img src={deal.image_url} alt={deal.name} className="w-full h-full object-cover" />
                )}
              </div>
              <div>
                <h3 className="font-semibold mb-1 text-gray-100">{deal.name}</h3>
                <p className="text-emerald-400 font-bold text-xl">
                  ₹{deal.current_price.toLocaleString('en-IN')}
                </p>
                <p className="text-gray-500 line-through text-sm">
                  ₹{deal.original_price.toLocaleString('en-IN')}
                </p>
                <span className="inline-block mt-2 bg-emerald-950/50 text-emerald-400 border border-emerald-800/50 px-2 py-1 rounded text-sm">
                  Save {Math.round(deal.savings_percent)}% on {deal.best_source}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
