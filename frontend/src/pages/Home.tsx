import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, Store, Brain, ArrowRight } from 'lucide-react';

const POPULAR_SEARCHES = ['iPhone 15 Pro', 'Samsung 55" TV', 'Laptop under ₹50,000', 'Dot Key face wash'];

const FEATURES = [
  {
    title: 'Amazon.in',
    desc: "Live price scraping from India's largest marketplace",
    icon: Store,
    color: 'from-orange-500 to-orange-700',
  },
  {
    title: 'Flipkart',
    desc: 'Real-time deals and offers from Flipkart',
    icon: Store,
    color: 'from-blue-500 to-blue-700',
  },
  {
    title: 'AI Matching',
    desc: 'Smart deduplication across retailers',
    icon: Brain,
    color: 'from-purple-500 to-purple-700',
  },
];

const STEPS = [
  { num: 1, title: 'Search', desc: 'Type any product name', emoji: '🔍' },
  { num: 2, title: 'Compare', desc: 'See prices from top retailers', emoji: '📊' },
  { num: 3, title: 'Save', desc: 'Find the best deal instantly', emoji: '💰' },
  { num: 4, title: 'Buy', desc: 'Purchase on your choice', emoji: '🛒' },
];

const STATS = [
  { value: '2M+', label: 'Products Compared' },
  { value: '50+', label: 'Retailers Tracked' },
  { value: '₹1.2B', label: 'Saved This Month' },
  { value: '100K+', label: 'Happy Users' },
];

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="animate-fade-in">
      <section className="relative -mx-4 px-4 py-16 md:py-24 mb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d1117] via-[#161b22] to-[#0d1117]" />
        <div className="absolute top-10 right-10 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-56 h-56 bg-emerald-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl" />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#21262d] border border-[#30363d] px-4 py-2 rounded-full text-sm text-blue-400 font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            AI-Powered Price Comparison
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-100 mb-4 leading-tight">
            Find the Cheapest Deals
            <span className="block bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              in Seconds
            </span>
          </h1>

          <p className="text-gray-400 text-lg md:text-xl mb-2 max-w-2xl mx-auto">
            Compare prices across Amazon.in and Flipkart instantly. Save more on every purchase.
          </p>
          <p className="text-gray-600 text-sm mb-10">Join 100K+ users saving money daily</p>

          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for products (e.g. iPhone 15, Samsung TV)..."
                className="w-full pl-12 pr-4 py-4 text-lg bg-[#161b22] border-2 border-[#30363d] text-gray-100 placeholder-gray-500 rounded-2xl shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-blue-500 transition transform hover:scale-[1.02] shadow-lg shadow-blue-900/40 flex items-center justify-center gap-2"
            >
              Search <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
                className="text-sm px-4 py-1.5 bg-[#21262d] border border-[#30363d] rounded-full text-gray-400 hover:text-blue-400 hover:border-blue-500/50 transition"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-20">
        {FEATURES.map(({ title, desc, icon: Icon, color }) => (
          <div
            key={title}
            className="bg-[#161b22] rounded-2xl border border-[#30363d] p-6 card-lift"
          >
            <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${color} text-white mb-4 shadow-lg`}>
              <Icon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2 text-gray-100">{title}</h3>
            <p className="text-gray-500 text-sm">{desc}</p>
          </div>
        ))}
      </section>

      <section className="mb-20">
        <h2 className="text-3xl font-bold text-center mb-10 text-gray-100">How It Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {STEPS.map((step) => (
            <div key={step.num} className="text-center p-6 bg-[#161b22] border border-[#30363d] rounded-xl card-lift">
              <div className="text-4xl mb-3">{step.emoji}</div>
              <div className="text-blue-400 font-bold text-sm mb-1">Step {step.num}</div>
              <h3 className="font-bold text-lg mb-1 text-gray-100">{step.title}</h3>
              <p className="text-gray-500 text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-r from-blue-900/80 to-indigo-900/80 border border-blue-800/50 rounded-2xl p-8 md:p-12 mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <div className="text-3xl md:text-4xl font-extrabold mb-1 text-white">{value}</div>
              <div className="text-blue-300 text-sm">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="text-center">
        <Link
          to="/deals"
          className="inline-flex items-center gap-2 text-blue-400 font-semibold hover:text-blue-300 transition"
        >
          View All Deals <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
