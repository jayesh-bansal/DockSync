import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as adminApi from '../../api/admin.api';
import { DockManagerDashboardMetrics } from '../../api/admin.api';
import { getApiErrorMessage } from '../../api/http';
import { StatusState } from '../../components/StatusState';
import { AlertBanner } from '../../components/AlertBanner';
import { formatDateTime } from '../../utils/labels';

export const ManagerDashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<DockManagerDashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadDashboard = async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await adminApi.getManagerDashboard();
      setMetrics(data);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load dock manager dashboard'));
    } finally {
      setLoading(false);
    }
  };

  const handleReportReview = async (reviewId: string) => {
    setActionError(null);
    setSuccess(null);
    try {
      await adminApi.reportReview(reviewId);
      setSuccess('Review flagged for admin review.');
      await loadDashboard();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to report review'));
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-7 text-white ds-grid-dark shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="ds-badge bg-indigo-500/20 text-indigo-300">Dock Manager</span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Facility Dock Operations</h1>
            <p className="mt-1 text-sm text-slate-300">
              Two-week capacity calendar, pending requests, and today&apos;s expected arrivals
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/manager/slots" className="ds-btn-primary">
              + Post Dock Slot
            </Link>
            <Link
              to="/manager/bookings"
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-slate-500"
            >
              Review Queue
            </Link>
          </div>
        </div>
      </div>

      {actionError && (
        <AlertBanner type="error" message={actionError} onDismiss={() => setActionError(null)} />
      )}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      <StatusState
        loading={loading}
        error={loadError}
        onDismissError={() => setLoadError(null)}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="ds-card border-l-4 border-l-amber-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pending Approvals
            </p>
            <p className="mt-2 text-3xl font-extrabold text-amber-600">
              {metrics?.pendingApprovalCount ?? 0}
            </p>
          </div>
          <div className="ds-card border-l-4 border-l-indigo-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Today&apos;s Expected Arrivals
            </p>
            <p className="mt-2 text-3xl font-extrabold text-indigo-600">
              {metrics?.todaysExpectedArrivals.length ?? 0}
            </p>
          </div>
          <div className="ds-card border-l-4 border-l-emerald-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Warehouse Reliability Score
            </p>
            <p className="mt-2 text-3xl font-extrabold text-emerald-600">
              {metrics?.facilityReliabilityScore !== null &&
              metrics?.facilityReliabilityScore !== undefined
                ? `${metrics.facilityReliabilityScore}%`
                : '—'}
            </p>
          </div>
        </div>

        <section className="ds-card space-y-4">
          <h2 className="text-base font-bold text-slate-900">Next Two Weeks Capacity</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {(metrics?.twoWeekCalendar ?? []).map((day) => {
              const pct =
                day.capacityPosted > 0
                  ? Math.round((day.capacityUsed / day.capacityPosted) * 100)
                  : 0;
              return (
                <div
                  key={day.date}
                  className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 text-center transition hover:border-indigo-300"
                >
                  <p className="text-xs font-medium text-slate-500">{day.date.slice(5)}</p>
                  <p className="mt-1 text-base font-extrabold text-slate-900">
                    {day.capacityUsed}/{day.capacityPosted}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="ds-card space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Today&apos;s Expected Arrivals
            </h2>
            {metrics && metrics.todaysExpectedArrivals.length > 0 ? (
              <ul className="divide-y divide-slate-100 text-sm">
                {metrics.todaysExpectedArrivals.map((item) => (
                  <li key={item.bookingId} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {item.referenceNumber} &bull; {item.carrierName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.slotTitle} &bull; {item.contactName} &bull;{' '}
                        {item.vehicleRegistration || 'Vehicle TBD'}
                      </p>
                    </div>
                    <span className="ds-badge bg-indigo-50 text-indigo-700">
                      {formatDateTime(item.slotStart)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No confirmed arrivals scheduled for today.</p>
            )}
          </section>

          <section className="ds-card space-y-3">
            <h2 className="text-base font-bold text-slate-900">Recent Warehouse Reviews</h2>
            {metrics && metrics.recentReviews.length > 0 ? (
              <ul className="divide-y divide-slate-100 text-sm">
                {metrics.recentReviews.map((review) => (
                  <li key={review.id} className="flex items-start justify-between gap-3 py-2.5">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {review.rating} / 5 &bull; {review.authorName}
                      </p>
                      <p className="text-slate-600">{review.comment || 'No comment provided.'}</p>
                    </div>
                    {review.isReported ? (
                      <span className="ds-badge shrink-0 bg-rose-100 text-rose-700">Reported</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleReportReview(review.id)}
                        className="shrink-0 text-xs font-semibold text-rose-600 hover:underline"
                      >
                        Report
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No carrier reviews yet.</p>
            )}
          </section>
        </div>
      </StatusState>
    </div>
  );
};
