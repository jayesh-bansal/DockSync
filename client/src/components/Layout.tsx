import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/domain';
import { formatRole } from '../utils/labels';
import { DockSyncLogo } from './DockSyncLogo';

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isFullBleed =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/register';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const renderLinks = (onClick?: () => void) => (
    <>
      <NavLink to="/" end onClick={onClick} className={navLinkClass}>
        Home &amp; Guide
      </NavLink>

      {!user && (
        <>
          <a
            href="/#how-it-works"
            onClick={onClick}
            className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            How It Works
          </a>
          <a
            href="/#guide"
            onClick={onClick}
            className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Role Guide
          </a>
        </>
      )}

      {user?.role === UserRole.ADMIN && (
        <>
          <NavLink to="/admin" end onClick={onClick} className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/facilities" onClick={onClick} className={navLinkClass}>
            Warehouses
          </NavLink>
          <NavLink to="/admin/carriers" onClick={onClick} className={navLinkClass}>
            Carriers
          </NavLink>
          <NavLink to="/admin/users" onClick={onClick} className={navLinkClass}>
            Team
          </NavLink>
        </>
      )}

      {user?.role === UserRole.DOCK_MANAGER && (
        <>
          <NavLink to="/manager" end onClick={onClick} className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/manager/slots" onClick={onClick} className={navLinkClass}>
            Dock Slots
          </NavLink>
          <NavLink to="/manager/bookings" onClick={onClick} className={navLinkClass}>
            Approvals &amp; Arrivals
          </NavLink>
        </>
      )}

      {user?.role === UserRole.CARRIER_REP && (
        <>
          <NavLink to="/carrier" end onClick={onClick} className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/carrier/search" onClick={onClick} className={navLinkClass}>
            Search Slots
          </NavLink>
          <NavLink to="/carrier/bookings" onClick={onClick} className={navLinkClass}>
            My Bookings
          </NavLink>
        </>
      )}
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-7">
            <Link to="/" className="group flex items-center">
              <DockSyncLogo size="md" />
            </Link>

            <nav className="hidden items-center gap-1 md:flex">{renderLinks()}</nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">{user.fullName}</p>
                  <p className="text-[11px] font-medium text-indigo-600">{formatRole(user.role)}</p>
                </div>
                <button type="button" onClick={logout} className="ds-btn-secondary ds-btn-sm h-9 px-3.5 text-sm">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="ds-btn-secondary h-9 px-3.5 text-sm">
                  Sign in
                </Link>
                <Link to="/register" className="ds-btn-primary h-9 px-4 text-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation menu"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1">{renderLinks(() => setMobileOpen(false))}</div>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="ds-btn-secondary w-full"
                >
                  Sign out ({formatRole(user.role)})
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="ds-btn-secondary w-full"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="ds-btn-primary w-full"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main
        className={
          isFullBleed
            ? 'flex-1'
            : 'mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 animate-ds-fade-up'
        }
      >
        <Outlet />
      </main>
    </div>
  );
};
