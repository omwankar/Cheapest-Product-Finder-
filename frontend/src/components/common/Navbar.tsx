import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Tag,
  GitCompare,
  ShoppingBag,
  Home,
  Menu,
  X,
  TrendingUp,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useComparisonStore } from '../../store/comparisonStore';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/deals', label: 'Deals', icon: Tag },
  { to: '/search?q=trending', label: 'Trending', icon: TrendingUp },
  { to: '/compare', label: 'Compare', icon: GitCompare },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const compareCount = useComparisonStore((s) => s.compareList.length);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setMobileOpen(false);
    }
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path.split('?')[0]);
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#161b22]/95 backdrop-blur-md border-b border-[#30363d] shadow-lg shadow-black/20">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-bold text-blue-400 hover:text-blue-300 transition group"
        >
          <div className="p-1.5 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition glow-blue">
            <ShoppingBag className="w-5 h-5 text-blue-400" />
          </div>
          <span className="hidden sm:inline bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Cheapest Finder
          </span>
        </Link>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-blue-500 transition hover:scale-[1.02] shadow-lg shadow-blue-900/30"
          >
            Search
          </button>
        </form>

        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive(to)
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'text-gray-400 hover:text-gray-100 hover:bg-[#21262d]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
              {label === 'Compare' && compareCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {compareCount}
                </span>
              )}
            </Link>
          ))}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-[#21262d] text-gray-300"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#30363d] bg-[#161b22] px-4 py-4 space-y-4 animate-fade-in">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="flex-1 px-4 py-2 bg-[#0d1117] border border-[#30363d] rounded-lg text-gray-100"
            />
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg">
              <Search className="w-5 h-5" />
            </button>
          </form>
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 py-2 text-gray-300 font-medium"
            >
              <Icon className="w-5 h-5 text-blue-400" />
              {label}
              {label === 'Compare' && compareCount > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{compareCount}</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
