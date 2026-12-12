import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Ticket, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Visual Stage Column */}
      <div className="lg:col-span-6 relative bg-zinc-950 text-white p-8 sm:p-12 flex flex-col justify-between overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80"
          alt="Event stage lighting"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/75 to-zinc-950/60" />

        <div className="relative z-10 flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-rose-600 text-white font-extrabold text-sm flex items-center justify-center shadow-lg">
            EP
          </span>
          <span className="font-extrabold text-xl tracking-tight">EventPass</span>
        </div>

        <div className="relative z-10 my-10 space-y-6 max-w-md">
          <div>
            <span className="inline-block px-2.5 py-1 rounded bg-rose-600/20 border border-rose-500/40 font-mono text-[11px] uppercase tracking-widest text-rose-400 mb-3">
              Member Access
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15]">
              One pass for every live experience in town.
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-4">
              <Ticket className="w-5 h-5 text-rose-400 mb-2" />
              <p className="text-xs font-bold text-white">Scannable Passes</p>
              <p className="text-[11px] text-zinc-300 mt-0.5">Instant digital barcode on checkout</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-4">
              <ShieldCheck className="w-5 h-5 text-emerald-400 mb-2" />
              <p className="text-xs font-bold text-white">Flexible Cancel</p>
              <p className="text-[11px] text-zinc-300 mt-0.5">Cancel anytime before showtime</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 border-t border-white/15 pt-4 flex items-center justify-between text-xs text-zinc-400 font-mono">
          <span>FREE ACCOUNT</span>
          <span>INSTANT CONFIRMATION</span>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-2xl border border-zinc-200 shadow-sm">
          <div className="mb-7">
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-950">Create an account</h2>
            <p className="text-sm text-zinc-500 mt-1">
              Set up your EventPass profile in seconds
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-lg bg-rose-50 text-rose-700 text-sm border border-rose-200 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Solai Raj"
                className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm text-zinc-900 focus:bg-white focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 outline-none transition"
              />
            </div>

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
                  placeholder="Create a strong password"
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
              className="w-full py-3 mt-2 bg-rose-600 text-white rounded-lg font-bold text-sm hover:bg-rose-700 active:bg-rose-800 shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>{loading ? 'Creating account...' : 'Create Account'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-zinc-100 text-center text-sm text-zinc-600">
            Already registered?{' '}
            <Link
              to="/login"
              className="text-zinc-950 font-bold underline underline-offset-4 hover:text-rose-600"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}