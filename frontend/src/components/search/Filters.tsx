import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  X,
  Store,
  Tag,
  IndianRupee,
} from 'lucide-react';

const RETAILERS = ['amazon', 'flipkart'];
const CATEGORIES = ['electronics', 'personal care', 'fashion', 'home'];

const inputClass =
  'w-full bg-[#0d1117] border border-[#30363d] text-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500';
const sectionClass = 'border border-[#30363d] rounded-lg p-3 bg-[#0d1117]/50';
const labelClass = 'block text-sm font-semibold text-gray-300 mb-2';

export default function Filters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openSections, setOpenSections] = useState({
    price: true,
    category: true,
    retailers: true,
    deals: true,
  });

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    setSearchParams(params);
  };

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((s) => ({ ...s, [key]: !s[key] }));
  };

  const minPrice = Number(searchParams.get('min_price') || 0);
  const maxPrice = Number(searchParams.get('max_price') || 100000);
  const hotDealsOnly = searchParams.get('hot_deals') === 'true';

  const resetFilters = () => {
    const q = searchParams.get('q');
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    setSearchParams(params);
  };

  const filterContent = (
    <div className="space-y-4">
      <div>
        <label className={labelClass}>Sort by</label>
        <select
          value={searchParams.get('sort') || 'best_match'}
          onChange={(e) => updateParam('sort', e.target.value)}
          className={inputClass}
        >
          <option value="best_match">Best Match</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="savings">Highest Savings</option>
        </select>
      </div>

      <div className={sectionClass}>
        <button
          onClick={() => toggleSection('price')}
          className="w-full flex items-center justify-between font-semibold text-sm text-gray-300"
        >
          <span className="flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-blue-400" /> Price Range
          </span>
          {openSections.price ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.price && (
          <div className="mt-3 space-y-3 animate-fade-in">
            <p className="text-xs text-gray-500">
              ₹{minPrice.toLocaleString('en-IN')} – ₹{maxPrice.toLocaleString('en-IN')}
            </p>
            <input
              type="range"
              min={0}
              max={100000}
              step={500}
              value={maxPrice}
              onChange={(e) => updateParam('max_price', e.target.value)}
              className="w-full accent-blue-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={searchParams.get('min_price') || ''}
                onChange={(e) => updateParam('min_price', e.target.value)}
                className={inputClass}
              />
              <input
                type="number"
                placeholder="Max"
                value={searchParams.get('max_price') || ''}
                onChange={(e) => updateParam('max_price', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        )}
      </div>

      <div className={sectionClass}>
        <button
          onClick={() => toggleSection('category')}
          className="w-full flex items-center justify-between font-semibold text-sm text-gray-300"
        >
          <span className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-purple-400" /> Category
          </span>
          {openSections.category ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.category && (
          <div className="mt-3 space-y-2 animate-fade-in">
            <input
              type="text"
              placeholder="Search categories..."
              value={searchParams.get('category') || ''}
              onChange={(e) => updateParam('category', e.target.value)}
              className={`${inputClass} mb-2`}
            />
            {CATEGORIES.map((cat) => (
              <label key={cat} className="flex items-center gap-2 text-sm capitalize cursor-pointer text-gray-400">
                <input
                  type="radio"
                  name="category"
                  checked={searchParams.get('category') === cat}
                  onChange={() => updateParam('category', cat)}
                  className="accent-blue-500"
                />
                {cat}
              </label>
            ))}
          </div>
        )}
      </div>

      <div className={sectionClass}>
        <button
          onClick={() => toggleSection('retailers')}
          className="w-full flex items-center justify-between font-semibold text-sm text-gray-300"
        >
          <span className="flex items-center gap-2">
            <Store className="w-4 h-4 text-orange-400" /> Retailers
          </span>
          {openSections.retailers ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.retailers && (
          <div className="mt-3 space-y-2 animate-fade-in">
            {RETAILERS.map((r) => (
              <label key={r} className="flex items-center gap-2 text-sm capitalize cursor-pointer text-gray-400">
                <input type="checkbox" className="accent-blue-500" defaultChecked />
                {r}
              </label>
            ))}
          </div>
        )}
      </div>

      <div className={sectionClass}>
        <button
          onClick={() => toggleSection('deals')}
          className="w-full flex items-center justify-between font-semibold text-sm text-gray-300"
        >
          <span className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-red-400" /> Deal Type
          </span>
          {openSections.deals ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.deals && (
          <div className="mt-3 space-y-2 animate-fade-in">
            <label className="flex items-center gap-2 text-sm cursor-pointer text-gray-400">
              <input
                type="checkbox"
                checked={hotDealsOnly}
                onChange={(e) => updateParam('hot_deals', e.target.checked ? 'true' : '')}
                className="accent-blue-500"
              />
              Only Hot Deals (&gt;20% off)
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer text-gray-400">
              <input type="checkbox" defaultChecked className="accent-blue-500" />
              In Stock Only
            </label>
          </div>
        )}
      </div>

      <button
        onClick={resetFilters}
        className="w-full py-2 text-sm text-gray-400 border border-[#30363d] rounded-lg hover:bg-[#21262d] transition"
      >
        Reset Filters
      </button>
      <p className="text-xs text-center text-gray-600">Results update automatically</p>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden w-full flex items-center justify-center gap-2 bg-[#161b22] border border-[#30363d] rounded-lg py-3 mb-4 font-medium text-gray-300"
      >
        <SlidersHorizontal className="w-4 h-4" /> Filters
      </button>

      <div className="hidden md:block bg-[#161b22] border border-[#30363d] rounded-xl p-4 sticky top-24">
        <h2 className="font-bold text-lg mb-4 text-gray-100">Filters</h2>
        {filterContent}
      </div>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/70" onClick={() => setMobileOpen(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-[#161b22] border-t border-[#30363d] rounded-t-2xl p-6 max-h-[85vh] overflow-y-auto animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-gray-100">Filters</h2>
              <button onClick={() => setMobileOpen(false)} className="text-gray-400">
                <X className="w-6 h-6" />
              </button>
            </div>
            {filterContent}
            <button
              onClick={() => setMobileOpen(false)}
              className="w-full mt-4 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-500"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </>
  );
}
