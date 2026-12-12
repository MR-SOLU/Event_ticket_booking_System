import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Ticket, Calendar, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navClass = (path) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-indigo-600 text-white'
        : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
          <Ticket className="w-6 h-6" />
          <span>EventPass</span>
        </Link>

        {user && (
          <div className="flex items-center gap-3">
            <Link to="/" className={navClass('/')}>
              <Calendar className="w-4 h-4" />
              Events
            </Link>
            <Link to="/my-bookings" className={navClass('/my-bookings')}>
              <Ticket className="w-4 h-4" />
              My Bookings
            </Link>
            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200 text-sm text-slate-600">
              <span>{user.name}</span>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                  <ShieldCheck className="w-3 h-3" /> Admin
                </span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}