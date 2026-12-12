import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col lg:flex-row">
      {/* Left Editorial Column */}
      <div className="lg:w-5/12 bg-zinc-950 text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-md bg-rose-600 text-white font-extrabold text-sm flex items-center justify-center">
            EP
          </span>
          <span className="font-extrabold text-lg tracking-tight">EventPass</span>
        </div>

        <div className="my-12 lg:my-0">
          <p className="font-mono text-xs uppercase tracking-widest text-rose-500 mb-3">
            Member Pass
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15] text-white">
            One account for every live experience.
          </h1>
          <p className="text-zinc-400 text-sm mt-4 leading-relaxed max-w-sm">
            Create your profile to reserve tickets, track upcoming dates, and manage cancellations anytime.
          </p>
        </div>

        <div className="border-t border-zinc-800 pt-6 flex items-center justify-between text-xs text-zinc-500 font-mono">
          <span>FREE REGISTRATION</span>
          <span>ZERO HIDDEN FEES</span>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-950">Create an account</h2>
            <p className="text-sm text-zinc-500 mt-1">
              Fill in your details below to get started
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
                className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-rose-600 text-white rounded-lg font-bold text-sm hover:bg-rose-700 active:bg-rose-800 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>{loading ? 'Creating account...' : 'Create Account'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-8 text-sm text-zinc-600">
            Already registered?{' '}
            <Link to="/login" className="text-zinc-950 font-bold underline underline-offset-4 hover:text-rose-600">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}