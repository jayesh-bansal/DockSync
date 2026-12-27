import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrivalOutcome,
  Booking,
  BookingStatus,
  ReviewDirection,
} from '../../types/domain';
import * as bookingsApi from '../../api/bookings.api';
import * as adminApi from '../../api/admin.api';
import { getApiErrorMessage } from '../../api/http';
import { StatusState } from '../../components/StatusState';
import { AlertBanner } from '../../components/AlertBanner';
import { Modal } from '../../components/Modal';
import {
  formatArrivalOutcome,
  formatBookingStatus,
  formatSlotWindow,
} from '../../utils/labels';

export const ManagerBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | ''>('');
  const [arrivalFilter, setArrivalFilter] = useState<ArrivalOutcome | ''>('');
  const [sortBy, setSortBy] = useState<'slotStart' | 'newest' | 'reference'>('slotStart');

  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const loadFacilityBookings = async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await bookingsApi.getFacilityBookings();
      setBookings(data);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load facility bookings'));
    } finally {
      setLoading(false);
    }
  };

  const runAction = async (fn: () => Promise<unknown>, okMessage: string, failMessage: string) => {
    setActionError(null);
    setSuccess(null);
    try {
      await fn();
      setSuccess(okMessage);
      await loadFacilityBookings();
    } catch (err) {
      setActionError(getApiErrorMessage(err, failMessage));
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    await runAction(
      async () => {
        await adminApi.createReview({
          bookingId: reviewBooking.id,
          direction: ReviewDirection.FACILITY_REVIEWS_CARRIER,
          rating: reviewRating,
          comment: reviewComment.trim() || undefined,
        });
        setReviewBooking(null);
        setReviewRating(5);
        setReviewComment('');
      },
      'Carrier review submitted.',
      'Failed to submit review',
    );
  };

  useEffect(() => {
    void loadFacilityBookings();
  }, []);

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = bookings.filter((b) => {
      if (statusFilter && b.status !== statusFilter) return false;
      if (arrivalFilter && b.arrivalOutcome !== arrivalFilter) return false;
      if (!q) return true;
      return (
        b.referenceNumber.toLowerCase().includes(q) ||
        (b.vehicleRegistration || '').toLowerCase().includes(q) ||
        (b.carrierCompany?.name || '').toLowerCase().includes(q) ||
        (b.requestedBy?.fullName || '').toLowerCase().includes(q) ||
        (b.requestedBy?.email || '').toLowerCase().includes(q) ||
        (b.dockSlot?.title || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'reference') {
        return a.referenceNumber.localeCompare(b.referenceNumber);
      }
      return (
        new Date(a.dockSlot?.slotStart ?? 0).getTime() -
        new Date(b.dockSlot?.slotStart ?? 0).getTime()
      );
    });
  }, [bookings, searchTerm, statusFilter, arrivalFilter, sortBy]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Booking Approvals &amp; Arrivals</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review carrier requests, record arrivals, view contact details, and manage feedback.
        </p>
      </div>

      {actionError && (
        <AlertBanner type="error" message={actionError} onDismiss={() => setActionError(null)} />
      )}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      <div className="ds-card grid grid-cols-1 items-end gap-3 md:grid-cols-4">
        <input
          type="search"
          placeholder="Search ref, carrier, person, vehicle..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="ds-input"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as BookingStatus | '')}
          className="ds-input"
        >
          <option value="">All booking statuses</option>
          <option value={BookingStatus.REQUESTED}>Pending</option>
          <option value={BookingStatus.APPROVED}>Confirmed</option>
          <option value={BookingStatus.COMPLETED}>Completed</option>
          <option value={BookingStatus.REJECTED}>Declined</option>
          <option value={BookingStatus.CANCELLED}>Cancelled</option>
          <option value={BookingStatus.NO_SHOW}>No-show</option>
        </select>
        <select
          value={arrivalFilter}
          onChange={(e) => setArrivalFilter(e.target.value as ArrivalOutcome | '')}
          className="ds-input"
        >
          <option value="">All arrivals</option>
          <option value={ArrivalOutcome.ON_TIME}>On time</option>
          <option value={ArrivalOutcome.LATE}>Late</option>
          <option value={ArrivalOutcome.NO_SHOW}>No-show</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'slotStart' | 'newest' | 'reference')}
          className="ds-input"
        >
          <option value="slotStart">Sort: Soonest window</option>
          <option value="newest">Sort: Newest request</option>
          <option value="reference">Sort: Reference A–Z</option>
        </select>
      </div>

      <StatusState
        loading={loading}
        error={loadError}
        onDismissError={() => setLoadError(null)}
        empty={filteredBookings.length === 0}
        emptyMessage="No bookings match your filters."
      >
        <div className="ds-card overflow-x-auto p-0">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Reference &amp; Slot Window</th>
                <th className="px-4 py-3.5">Carrier &amp; Contact</th>
                <th className="px-4 py-3.5">Vehicle</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Arrival &amp; Reviews</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredBookings.map((booking) => {
                const managerReview = booking.reviews?.find(
                  (r) => r.direction === ReviewDirection.FACILITY_REVIEWS_CARRIER,
                );
                const carrierReview = booking.reviews?.find(
                  (r) => r.direction === ReviewDirection.CARRIER_REVIEWS_FACILITY,
                );
                const canReview =
                  (booking.status === BookingStatus.COMPLETED ||
                    booking.status === BookingStatus.NO_SHOW) &&
                  !managerReview;

                return (
                  <tr key={booking.id} className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{booking.referenceNumber}</div>
                      {booking.dockSlot && (
                        <>
                          <div className="text-xs font-medium text-indigo-600">
                            {booking.dockSlot.title}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {formatSlotWindow(booking.dockSlot.slotStart, booking.dockSlot.slotEnd)}
                          </div>
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">
                        {booking.carrierCompany?.name || 'Unknown carrier'}
                      </div>
                      <div className="text-xs text-slate-700">
                        {booking.requestedBy?.fullName || '—'}
                      </div>
                      {booking.requestedBy?.email && (
                        <div className="text-xs text-slate-500">{booking.requestedBy.email}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {booking.vehicleRegistration || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`ds-badge ${
                          booking.status === BookingStatus.APPROVED ||
                          booking.status === BookingStatus.COMPLETED
                            ? 'bg-emerald-100 text-emerald-700'
                            : booking.status === BookingStatus.REQUESTED
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {formatBookingStatus(booking.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 space-y-1.5 text-xs">
                      <div className="font-medium text-slate-700">
                        {formatArrivalOutcome(booking.arrivalOutcome)}
                      </div>
                      {managerReview && (
                        <div className="text-indigo-700">
                          Your rating: {managerReview.rating}/5
                        </div>
                      )}
                      {carrierReview && (
                        <div className="rounded-lg bg-slate-100 p-2 text-slate-700">
                          <div className="font-semibold">
                            Carrier rated: {carrierReview.rating}/5
                          </div>
                          {carrierReview.comment && (
                            <p className="mt-0.5 text-slate-600">{carrierReview.comment}</p>
                          )}
                          {carrierReview.isReported ? (
                            <span className="mt-1 inline-block font-semibold text-rose-600">
                              Reported to admin
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => adminApi.reportReview(carrierReview.id),
                                  'Review reported to platform admin.',
                                  'Failed to report review',
                                )
                              }
                              className="mt-1 font-semibold text-rose-600 hover:underline"
                            >
                              Report review
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {booking.status === BookingStatus.REQUESTED && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => bookingsApi.approveBooking(booking.id),
                                  'Booking confirmed and bay capacity reserved.',
                                  'Failed to approve booking',
                                )
                              }
                              className="ds-btn-primary ds-btn-sm"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => bookingsApi.rejectBooking(booking.id),
                                  'Booking declined.',
                                  'Failed to decline booking',
                                )
                              }
                              className="ds-btn-danger ds-btn-sm"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {booking.status === BookingStatus.APPROVED && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () =>
                                    bookingsApi.recordArrival(booking.id, {
                                      arrivalOutcome: ArrivalOutcome.ON_TIME,
                                      actualArrivalAt: new Date().toISOString(),
                                    }),
                                  'Arrival marked On time.',
                                  'Failed to record arrival',
                                )
                              }
                              className="ds-btn-secondary ds-btn-sm"
                            >
                              On time
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () =>
                                    bookingsApi.recordArrival(booking.id, {
                                      arrivalOutcome: ArrivalOutcome.LATE,
                                      actualArrivalAt: new Date().toISOString(),
                                    }),
                                  'Arrival marked Late.',
                                  'Failed to record arrival',
                                )
                              }
                              className="ds-btn-secondary ds-btn-sm"
                            >
                              Late
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () =>
                                    bookingsApi.recordArrival(booking.id, {
                                      arrivalOutcome: ArrivalOutcome.NO_SHOW,
                                      actualArrivalAt: new Date().toISOString(),
                                    }),
                                  'Arrival marked No-show.',
                                  'Failed to record arrival',
                                )
                              }
                              className="ds-btn-danger ds-btn-sm"
                            >
                              No-show
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => bookingsApi.cancelBooking(booking.id),
                                  'Booking cancelled and slot capacity freed.',
                                  'Failed to cancel booking',
                                )
                              }
                              className="ds-btn-secondary ds-btn-sm text-rose-600"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {canReview && (
                          <button
                            type="button"
                            onClick={() => setReviewBooking(booking)}
                            className="ds-btn-secondary ds-btn-sm"
                          >
                            Leave Review
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </StatusState>

      {/* Review Modal */}
      <Modal
        open={Boolean(reviewBooking)}
        title="Leave a Review for Carrier"
        subtitle={
          reviewBooking
            ? `${reviewBooking.referenceNumber} • ${reviewBooking.carrierCompany?.name ?? 'Carrier'}`
            : undefined
        }
        onClose={() => setReviewBooking(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Rating</label>
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              className="ds-input"
            >
              <option value={5}>5 — Excellent</option>
              <option value={4}>4 — Good</option>
              <option value={3}>3 — Average</option>
              <option value={2}>2 — Poor</option>
              <option value={1}>1 — Very poor</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Comment</label>
            <textarea
              rows={3}
              placeholder="Share punctuality or loading feedback..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="ds-textarea"
            />
          </div>
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setReviewBooking(null)}
              className="ds-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="ds-btn-primary">
              Submit Review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
