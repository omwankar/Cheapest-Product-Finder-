import { useNavigate } from 'react-router-dom';
import { GitCompare, X } from 'lucide-react';
import { useComparisonStore } from '../../store/comparisonStore';

export default function CompareBar() {
  const { compareList, removeFromCompare, clearCompare } = useComparisonStore();
  const navigate = useNavigate();

  if (compareList.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#161b22] border-t border-[#30363d] shadow-2xl shadow-black/50 md:bottom-4 md:left-auto md:right-4 md:w-80 md:rounded-xl md:border">
      <div className="container mx-auto md:container-none px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold flex items-center gap-2 text-gray-200">
            <GitCompare className="w-4 h-4 text-blue-400" />
            Comparing {compareList.length} product{compareList.length > 1 ? 's' : ''}
          </span>
          <button onClick={clearCompare} className="text-xs text-gray-500 hover:text-red-400">
            Clear
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {compareList.map((p) => (
            <div key={p.product_id} className="relative flex-shrink-0 w-14 h-14 bg-[#21262d] border border-[#30363d] rounded-lg overflow-hidden">
              {p.image_url ? (
                <img src={p.image_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-600">?</div>
              )}
              <button
                onClick={() => removeFromCompare(p.product_id)}
                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={() =>
            navigate(`/compare?ids=${compareList.map((p) => p.product_id).join(',')}`)
          }
          className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-500 transition transform hover:scale-[1.02]"
        >
          Compare Now
        </button>
      </div>
    </div>
  );
}
