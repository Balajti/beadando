import { Link, useLocation } from 'react-router-dom';
import { Film, Settings, Home, Sparkles } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="relative z-50 border-b border-white/10 backdrop-blur-xl bg-black/20">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="group flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl flex items-center justify-center transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-12">
                <Film className="w-6 h-6 text-black" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full flex items-center justify-center animate-pulse">
                <Sparkles className="w-2 h-2 text-black" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-amber-200 bg-clip-text text-transparent">
                CinemaX
              </h1>
              <p className="text-xs text-slate-400 -mt-1">Prémium Élmény</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-1">
            <Link
              to="/"
              className={`
                flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300
                ${isActive('/') 
                  ? 'bg-gradient-to-r from-amber-400/20 to-orange-500/20 text-amber-300 shadow-lg shadow-amber-500/25' 
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
                }
              `}
            >
              <Home className="w-4 h-4" />
              <span className="font-medium">Főoldal</span>
            </Link>
            
            <Link
              to="/admin"
              className={`
                flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300
                ${isActive('/admin') 
                  ? 'bg-gradient-to-r from-amber-400/20 to-orange-500/20 text-amber-300 shadow-lg shadow-amber-500/25' 
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
                }
              `}
            >
              <Settings className="w-4 h-4" />
              <span className="font-medium">Adminisztráció</span>
            </Link>
          </div>
        </div>
      </div>
      
      {/* Glow effect */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
    </nav>
  );
};

export default Navbar;
