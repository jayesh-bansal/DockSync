import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as adminApi from '../../api/admin.api';
import { AdminDashboardMetrics, ReportedReviewDetail } from '../../api/admin.api';
import { getApiErrorMessage } from '../../api/http';
import { StatusState } from '../../components/StatusState';
import { AlertBanner } from '../../components/AlertBanner';
import {
  formatBookingStatus,
  formatDockType,
  formatReviewDirection,
  formatSlotStatus,
  formatSlotWindow,
} from '../../utils/labels';

export const AdminDashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [reportedReviews, setReportedReviews] = useState<ReportedReviewDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [slotFilter, setSlotFilter] = useState('');

  const loadDashboard = async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const [dashboardData, reportedData] = await Promise.all([
        adminApi.getAdminDashboard(),
        adminApi.listReportedReviews(),
      ]);
      setMetrics(dashboardData);
      setReportedReviews(reportedData);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load admin dashboard'));
    } finally {
      setLoading(false);
    }
  };

  const handleDismissReview = async (reviewId: string) => {
    setActionError(null);
    setSuccess(null);
    try {
      await adminApi.dismissReportedReview(reviewId);
      setSuccess('Report flag dismissed. The review remains visible.');
      await loadDashboard();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to dismiss review flag'));
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setActionError(null);
    setSuccess(null);
    try {
      await adminApi.deleteReview(reviewId);
      setSuccess('Review removed permanently.');
      await loadDashboard();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to remove review'));
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const filteredSlots = useMemo(() => {
    const q = slotFilter.trim().toLowerCase();
    const list = metrics?.slotUsageBreakdown ?? [];
    if (!q) return list;
    return list.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.facilityName.toLowerCase().includes(q) ||
        formatDockType(s.dockType).toLowerCase().includes(q),
    );
  }, [metrics, slotFilter]);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-7 text-white ds-grid-dark shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="ds-badge bg-rose-500/20 text-rose-300">Platform Admin</span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Control Tower Overview</h1>
            <p className="mt-1 text-sm text-slate-300">
              Detailed dock usage, carrier approvals, and reported review moderation
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/facilities" className="ds-btn-primary">
              + Warehouses
            </Link>
            <Link
              to="/admin/carriers"
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-slate-500"
            >
              Approve Carriers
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

      <StatusState loading={loading} error={loadError} onDismissError={() => setLoadError(null)}>
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="ds-card border-l-4 border-l-indigo-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Overall Dock Usage
            </p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {metrics?.overallDockUsagePercent ?? 0}%
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500"
                style={{ width: `${Math.min(100, metrics?.overallDockUsagePercent ?? 0)}%` }}
              />
            </div>
          </div>

          <div className="ds-card border-l-4 border-l-sky-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Bookings
            </p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {metrics?.totalBookings ?? 0}
            </p>
            <p className="mt-2 text-xs text-slate-500">Across all warehouses</p>
          </div>

          <div className="ds-card border-l-4 border-l-amber-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pending Approvals
            </p>
            <p className="mt-2 text-3xl font-extrabold text-amber-600">
              {metrics?.pendingCarrierApprovals ?? 0}
            </p>
            <p className="mt-2 text-xs text-slate-500">Carriers awaiting review</p>
          </div>

          <div className="ds-card border-l-4 border-l-rose-500">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Reported Reviews
            </p>
            <p className="mt-2 text-3xl font-extrabold text-rose-600">
              {metrics?.reportedReviewsCount ?? 0}
            </p>
            <p className="mt-2 text-xs text-slate-500">Flagged below for moderation</p>
          </div>
        </div>

        {/* Usage by Warehouse */}
        <section className="ds-card space-y-4">
          <h2 className="text-base font-bold text-slate-900">Usage by Warehouse</h2>
          {metrics && metrics.usageByFacility.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {metrics.usageByFacility.map((f) => (
                <div
                  key={f.facilityId}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{f.facilityName}</p>
                      <p className="text-xs text-slate-500">
                        {f.city || 'No city listed'} &bull; {f.slotCount} active slots
                      </p>
                    </div>
                    <span className="ds-badge bg-indigo-50 text-indigo-700">
                      {f.usagePercent}%
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500"
                      style={{ width: `${Math.min(100, f.usagePercent)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    {f.totalBooked} booked out of {f.totalCapacity} total capacity
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No active warehouse dock slots posted yet.</p>
          )}
        </section>

        {/* Per-Dock Usage Breakdown Table */}
        <section className="ds-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Per-Dock Slot Usage Breakdown</h2>
            <input
              type="search"
              placeholder="Filter by bay, warehouse, or type..."
              value={slotFilter}
              onChange={(e) => setSlotFilter(e.target.value)}
              className="ds-input w-full sm:w-72"
            />
          </div>

          {filteredSlots.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Dock Slot</th>
                    <th className="px-4 py-3">Warehouse</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Window</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Usage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredSlots.map((slot) => (
                    <tr key={slot.slotId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900">{slot.title}</td>
                      <td className="px-4 py-3 text-slate-600">{slot.facilityName}</td>
                      <td className="px-4 py-3 text-slate-600">{formatDockType(slot.dockType)}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {formatSlotWindow(slot.slotStart, slot.slotEnd)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="ds-badge bg-slate-100 text-slate-700">
                          {formatSlotStatus(slot.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-indigo-600"
                              style={{ width: `${Math.min(100, slot.usagePercent)}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-700">
                            {slot.bookedCount}/{slot.capacity} ({slot.usagePercent}%)
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No dock slots match your filter.</p>
          )}
        </section>

        {/* Reported Reviews Moderation Queue */}
        <section className="ds-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Reported Reviews Moderation</h2>
              <p className="text-xs text-slate-500">
                Dock managers and carriers can report unfair reviews from their Bookings or
                Dashboard pages.
              </p>
            </div>
            <span className="ds-badge bg-rose-100 text-rose-700">
              {reportedReviews.length} flagged
            </span>
          </div>

          {reportedReviews.length > 0 ? (
            <div className="space-y-3">
              {reportedReviews.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/40 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{r.rating} / 5</span>
                      <span className="ds-badge bg-white text-slate-700 shadow-sm">
                        {formatReviewDirection(r.direction)}
                      </span>
                      <span className="text-xs text-slate-500">
                        Ref: {r.referenceNumber} &bull; {r.facilityName} ↔ {r.carrierName}
                      </span>
                    </div>
                    <p className="text-slate-800">{r.comment || 'No comment text provided.'}</p>
                    <p className="text-xs text-slate-500">
                      Written by {r.authorName} &bull; Slot: {r.slotTitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleDismissReview(r.id)}
                      className="ds-btn-secondary py-1.5 text-xs"
                    >
                      Dismiss Flag
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteReview(r.id)}
                      className="ds-btn-danger py-1.5 text-xs"
                    >
                      Delete Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No reviews are currently flagged. Everything looks healthy.
            </p>
          )}
        </section>

        {/* Bottom Summary Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="ds-card space-y-4">
            <h2 className="text-base font-bold text-slate-900">Bookings by Status</h2>
            {metrics && Object.keys(metrics.bookingsByStatus).length > 0 ? (
              <div className="space-y-2.5">
                {Object.entries(metrics.bookingsByStatus).map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm"
                  >
                    <span className="text-sm font-semibold text-slate-700">
                      {formatBookingStatus(status)}
                    </span>
                    <span className="ds-badge bg-white text-slate-900 shadow-sm">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No bookings recorded yet.</p>
            )}
          </section>

          <section className="ds-card space-y-4">
            <h2 className="text-base font-bold text-slate-900">Top No-Show Carriers</h2>
            {metrics && metrics.topNoShowCarriers.length > 0 ? (
              <div className="space-y-2.5">
                {metrics.topNoShowCarriers.map((carrier) => (
                  <div
                    key={carrier.carrierCompanyId}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-slate-800">{carrier.name}</span>
                    <span className="ds-badge bg-rose-100 text-rose-700">
                      {carrier.noShowCount} no-shows
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No carrier no-shows recorded.</p>
            )}
          </section>
        </div>
      </StatusState>
    </div>
  );
};
