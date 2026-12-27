import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/http';
import { UserRole } from '../types/domain';

const ROLE_OPTIONS: Array<{
  role: UserRole;
  title: string;
  desc: string;
  accent: string;
}> = [
  {
    role: UserRole.CARRIER_REP,
    title: 'Carrier Rep',
    desc: 'Search & book slots, share documents',
    accent: 'border-sky-500 bg-sky-50/70',
  },
  {
    role: UserRole.DOCK_MANAGER,
    title: 'Dock Manager',
    desc: 'Post bays, confirm & track arrivals',
    accent: 'border-indigo-500 bg-indigo-50/70',
  },
  {
    role: UserRole.ADMIN,
    title: 'Platform Admin',
    desc: 'Manage warehouses, carriers & teams',
    accent: 'border-rose-500 bg-rose-50/70',
  },
];

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.ADMIN);
  const [facilityId, setFacilityId] = useState('');
  const [carrierCompanyId, setCarrierCompanyId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await register({
        fullName,
        email,
        password,
        role,
        facilityId: role === UserRole.DOCK_MANAGER ? facilityId.trim() : null,
        carrierCompanyId: role === UserRole.CARRIER_REP ? carrierCompanyId.trim() : null,
      });
      if (user.role === UserRole.ADMIN) navigate('/admin');
      else if (user.role === UserRole.DOCK_MANAGER) navigate('/manager');
      else navigate('/carrier');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-65px)] grid-cols-1 lg:grid-cols-12">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white ds-grid-dark lg:col-span-5 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="pointer-events-none absolute top-12 right-0 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            Quick Setup Guide
          </span>
          <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
            Start coordinating dock slots in minutes.
          </h2>
          <ol className="mt-8 space-y-5 text-sm text-slate-300">
            <li className="flex gap-3.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-xs font-bold text-indigo-300">
                1
              </span>
              <div>
                <p className="font-semibold text-white">Create an Admin account first</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  No invite ID needed. Add your warehouse and carrier company right inside.
                </p>
              </div>
            </li>
            <li className="flex gap-3.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-xs font-bold text-sky-300">
                2
              </span>
              <div>
                <p className="font-semibold text-white">Approve the carrier company</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Only approved carriers can request bookings on published slots.
                </p>
              </div>
            </li>
            <li className="flex gap-3.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-xs font-bold text-emerald-300">
                3
              </span>
              <div>
                <p className="font-semibold text-white">Register Managers &amp; Carriers</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Link each account using the Warehouse ID or Carrier ID from your admin page.
                </p>
              </div>
            </li>
          </ol>
        </div>

        <Link
          to="/"
          className="relative inline-flex items-center gap-2 text-xs font-semibold text-sky-300 hover:text-sky-200"
        >
          ← Back to Home &amp; Overview
        </Link>
      </div>

      <div className="flex items-center justify-center bg-slate-50 px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-lg space-y-6 animate-ds-fade-up">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Choose your team below to launch your DockSync workspace.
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
              <span className="mb-2 block text-sm font-semibold text-slate-700">Select team</span>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {ROLE_OPTIONS.map((opt) => {
                  const selected = role === opt.role;
                  return (
                    <button
                      key={opt.role}
                      type="button"
                      onClick={() => setRole(opt.role)}
                      className={`rounded-2xl border-2 p-3 text-left transition ${
                        selected
                          ? opt.accent
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Full name
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="ds-input"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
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
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Password <span className="font-normal text-slate-400">(at least 8 characters)</span>
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="ds-input"
              />
            </div>

            {role === UserRole.DOCK_MANAGER && (
              <div>
                <label
                  htmlFor="facilityId"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Warehouse ID
                </label>
                <input
                  id="facilityId"
                  type="text"
                  required
                  value={facilityId}
                  onChange={(e) => setFacilityId(e.target.value)}
                  placeholder="Paste the Warehouse ID provided by your admin"
                  className="ds-input"
                />
              </div>
            )}

            {role === UserRole.CARRIER_REP && (
              <div>
                <label
                  htmlFor="carrierCompanyId"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Carrier Company ID
                </label>
                <input
                  id="carrierCompanyId"
                  type="text"
                  required
                  value={carrierCompanyId}
                  onChange={(e) => setCarrierCompanyId(e.target.value)}
                  placeholder="Paste your approved Carrier Company ID"
                  className="ds-input"
                />
              </div>
            )}

            <button type="submit" disabled={submitting} className="ds-btn-primary w-full py-3">
              {submitting ? 'Creating account...' : 'Create Account & Launch →'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
