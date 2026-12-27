import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/http';
import { UserRole } from '../types/domain';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      if (user.role === UserRole.ADMIN) navigate('/admin');
      else if (user.role === UserRole.DOCK_MANAGER) navigate('/manager');
      else navigate('/carrier');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to sign in'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-65px)] grid-cols-1 lg:grid-cols-12">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white ds-grid-dark lg:col-span-6 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -top-20 -left-20 h-80 w-80 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-sky-500/20 blur-3xl" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Live Freight Scheduling
          </span>
          <h2 className="mt-6 max-w-md text-4xl font-extrabold leading-tight tracking-tight">
            One schedule for every dock, truck, and arrival.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            Sign in to access your DockSync workspace—manage warehouse bays, confirm carrier
            appointments, and keep every delivery on schedule.
          </p>
        </div>

        <div className="relative space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-xs font-bold text-rose-400">Admin</p>
              <p className="mt-1 text-xs text-slate-300">Warehouses, carriers &amp; metrics</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-xs font-bold text-indigo-400">Dock Manager</p>
              <p className="mt-1 text-xs text-slate-300">Slots, approvals &amp; arrivals</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-xs font-bold text-sky-400">Carrier</p>
              <p className="mt-1 text-xs text-slate-300">Search, book &amp; upload documents</p>
            </div>
          </div>

          <Link
            to="/#guide"
            className="inline-flex items-center gap-2 text-xs font-semibold text-sky-300 hover:text-sky-200"
          >
            New here? Read the simple usage guide →
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-8 lg:col-span-6">
        <div className="w-full max-w-md space-y-7 animate-ds-fade-up">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with your DockSync account to continue.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <span className="font-bold">!</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="ds-card space-y-5 p-7">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="ds-input"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="ds-input"
              />
            </div>

            <button type="submit" disabled={submitting} className="ds-btn-primary w-full py-3">
              {submitting ? 'Signing in...' : 'Sign in to Workspace →'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600">
            Don&apos;t have an account yet?{' '}
            <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
