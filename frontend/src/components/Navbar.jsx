import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkStyle = (path) =>
    `px-3.5 py-1.5 rounded-md text-sm font-semibold transition ${
      location.pathname === path
        ? 'bg-zinc-900 text-white'
        : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
    }`;

  return (
    <header className="bg-white/95 backdrop-blur-xs border-b border-zinc-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="w-7 h-7 rounded-md bg-rose-600 text-white font-extrabold text-sm flex items-center justify-center tracking-tighter">
            EP
          </span>
          <span className="font-extrabold text-lg tracking-tight text-zinc-950">
            EventPass
          </span>
        </Link>

        {user && (
          <div className="flex items-center gap-2 sm:gap-4">
            <nav className="flex items-center gap-1">
              <Link to="/" className={linkStyle('/')}>
                Explore
              </Link>
              <Link to="/my-bookings" className={linkStyle('/my-bookings')}>
                My Tickets
              </Link>
            </nav>

            <div className="h-5 w-px bg-zinc-200 hidden sm:block" />

            <div className="hidden sm:flex items-center gap-2 text-sm">
              <span className="font-medium text-zinc-700">{user.name}</span>
              {isAdmin && (
                <span className="px-2 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wide bg-zinc-900 text-amber-300 rounded">
                  Organizer
                </span>
              )}
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium text-zinc-600 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Sign out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}