import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as adminApi from '../../api/admin.api';
import { CarrierDashboardMetrics } from '../../api/admin.api';
import { getApiErrorMessage } from '../../api/http';
import { StatusState } from '../../components/StatusState';
import { formatSlotWindow } from '../../utils/labels';

export const CarrierDashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<CarrierDashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.getCarrierDashboard();
      setMetrics(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load carrier dashboard'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-7 text-white ds-grid-dark shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-sky-500/25 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="ds-badge bg-sky-500/20 text-sky-300">Carrier Representative</span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Carrier Dispatch Board</h1>
            <p className="mt-1 text-sm text-slate-300">
              Upcoming confirmed appointments, pending requests, and your on-time reliability score
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/carrier/search" className="ds-btn-primary">
              Search Open Slots
            </Link>
            <Link
              to="/carrier/bookings"
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-slate-500"
            >
              My Bookings &amp; POD
            </Link>
          </div>
        </div>
      </div>

      <StatusState loading={loading} error={error} onDismissError={() => setError(null)}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="ds-card border-l-4 border-l-indigo-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Upcoming Confirmed
            </p>
            <p className="mt-2 text-3xl font-extrabold text-indigo-600">
              {metrics?.upcomingConfirmedCount ?? 0}
            </p>
          </div>
          <div className="ds-card border-l-4 border-l-amber-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pending Requests
            </p>
            <p className="mt-2 text-3xl font-extrabold text-amber-600">
              {metrics?.pendingRequestCount ?? 0}
            </p>
          </div>
          <div className="ds-card border-l-4 border-l-emerald-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              On-Time Score
            </p>
            <p className="mt-2 text-3xl font-extrabold text-emerald-600">
              {metrics?.onTimeScore !== null && metrics?.onTimeScore !== undefined
                ? `${metrics.onTimeScore}%`
                : '—'}
            </p>
          </div>
        </div>

        <section className="ds-card space-y-3">
          <h2 className="text-base font-bold text-slate-900">Upcoming Appointments</h2>
          {metrics && metrics.upcomingConfirmed.length > 0 ? (
            <ul className="divide-y divide-slate-100 text-sm">
              {metrics.upcomingConfirmed.map((appt) => (
                <li
                  key={appt.bookingId}
                  className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {appt.referenceNumber} — {appt.slotTitle}
                    </p>
                    <p className="text-xs text-slate-500">
                      {appt.facilityName}
                      {appt.facilityAddress ? ` • ${appt.facilityAddress}` : ''}
                    </p>
                  </div>
                  <span className="ds-badge bg-indigo-50 text-indigo-700">
                    {formatSlotWindow(appt.slotStart, appt.slotEnd)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">
              No upcoming confirmed appointments yet. Browse open dock slots to book one.
            </p>
          )}
        </section>
      </StatusState>
    </div>
  );
};
