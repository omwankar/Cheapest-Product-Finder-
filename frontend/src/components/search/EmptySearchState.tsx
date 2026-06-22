import { Link } from 'react-router-dom';
import { SearchX, Lightbulb } from 'lucide-react';

interface EmptySearchStateProps {
  query: string;
  scrapeErrors?: Record<string, string>;
}

const SUGGESTIONS = [
  'Check your spelling',
  'Try different keywords',
  'Use shorter search terms (brand + product name)',
];

const POPULAR = ['iPhone 15', 'Samsung TV', 'Dot Key Mango Detan', 'Laptop under 50000'];

export default function EmptySearchState({ query, scrapeErrors }: EmptySearchStateProps) {
  return (
    <div className="text-center py-16 px-4 animate-fade-in col-span-full">
      <div className="inline-flex items-center justify-center w-20 h-20 bg-[#21262d] border border-[#30363d] rounded-full mb-6">
        <SearchX className="w-10 h-10 text-gray-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-200 mb-2">No products found</h2>
      <p className="text-gray-500 mb-6 max-w-md mx-auto">
        We couldn&apos;t find products matching &quot;{query}&quot;. Try:
      </p>
      <ul className="text-left max-w-sm mx-auto space-y-2 mb-8">
        {SUGGESTIONS.map((s) => (
          <li key={s} className="flex items-center gap-2 text-gray-400 text-sm">
            <Lightbulb className="w-4 h-4 text-amber-400 flex-shrink-0" />
            {s}
          </li>
        ))}
      </ul>
      {scrapeErrors && Object.keys(scrapeErrors).length > 0 && (
        <p className="text-amber-400/80 text-sm mb-6">
          Scraper issues: {Object.entries(scrapeErrors).map(([k, v]) => `${k}: ${v}`).join('; ')}
        </p>
      )}
      <p className="text-sm text-gray-600 mb-3">Popular searches:</p>
      <div className="flex flex-wrap justify-center gap-2">
        {POPULAR.map((term) => (
          <Link
            key={term}
            to={`/search?q=${encodeURIComponent(term)}`}
            className="px-4 py-2 bg-[#21262d] border border-[#30363d] rounded-full text-sm text-blue-400 hover:border-blue-500/50 transition"
          >
            {term}
          </Link>
        ))}
      </div>
    </div>
  );
}
