import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Visual Stage Column */}
      <div className="lg:col-span-6 relative bg-zinc-950 text-white p-8 sm:p-12 flex flex-col justify-between overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80"
          alt="Live concert crowd"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/75 to-zinc-950/60" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-rose-600 text-white font-extrabold text-sm flex items-center justify-center shadow-lg">
            EP
          </span>
          <span className="font-extrabold text-xl tracking-tight">EventPass</span>
        </div>

        {/* Center Headline */}
        <div className="relative z-10 my-10 max-w-md">
          <span className="inline-block px-2.5 py-1 rounded bg-rose-600/20 border border-rose-500/40 font-mono text-[11px] uppercase tracking-widest text-rose-400 mb-4">
            Official Box Office
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15] mb-4">
            Front-row access to live music, tech &amp; sport.
          </h1>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Discover curated concerts, conferences, theatre, and live tournaments with real-time seat availability and instant digital passes.
          </p>
        </div>

        {/* Footer */}
        <div className="relative z-10 border-t border-white/15 pt-4 flex items-center justify-between text-xs text-zinc-400 font-mono">
          <span>ZERO BOOKING FEES</span>
          <span>REAL-TIME SEAT INVENTORY</span>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-2xl border border-zinc-200 shadow-sm">
          <div className="mb-7">
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-950">Welcome back</h2>
            <p className="text-sm text-zinc-500 mt-1">
              Sign in to book tickets and access your digital passes
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-lg bg-rose-50 text-rose-700 text-sm border border-rose-200 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm text-zinc-900 focus:bg-white focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-3.5 pr-10 py-2.5 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm text-zinc-900 focus:bg-white focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-rose-600 text-white rounded-lg font-bold text-sm hover:bg-rose-700 active:bg-rose-800 shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-zinc-100 text-center text-sm text-zinc-600">
            New to EventPass?{' '}
            <Link
              to="/register"
              className="text-zinc-950 font-bold underline underline-offset-4 hover:text-rose-600"
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}