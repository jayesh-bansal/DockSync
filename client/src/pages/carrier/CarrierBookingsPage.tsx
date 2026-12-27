import React, { useEffect, useMemo, useState } from 'react';
import { Booking, BookingStatus, ReviewDirection } from '../../types/domain';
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

export const CarrierBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | ''>('');

  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const loadCarrierBookings = async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await bookingsApi.getCarrierBookings();
      setBookings(data);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load your bookings'));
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
      await loadCarrierBookings();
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
          direction: ReviewDirection.CARRIER_REVIEWS_FACILITY,
          rating: reviewRating,
          comment: reviewComment.trim() || undefined,
        });
        setReviewBooking(null);
        setReviewRating(5);
        setReviewComment('');
      },
      'Warehouse review submitted.',
      'Failed to submit review',
    );
  };

  useEffect(() => {
    void loadCarrierBookings();
  }, []);

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.referenceNumber.toLowerCase().includes(q) ||
        (b.dockSlot?.title || '').toLowerCase().includes(q) ||
        (b.dockSlot?.facility?.name || '').toLowerCase().includes(q) ||
        (b.vehicleRegistration || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, searchTerm, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          My Bookings &amp; Proof of Delivery
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track appointments, upload delivery documents, and share feedback with warehouses.
        </p>
      </div>

      {actionError && (
        <AlertBanner type="error" message={actionError} onDismiss={() => setActionError(null)} />
      )}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      <div className="ds-card grid grid-cols-1 gap-3 md:grid-cols-2">
        <input
          type="search"
          placeholder="Search reference, warehouse, slot, or vehicle..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="ds-input"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as BookingStatus | '')}
          className="ds-input"
        >
          <option value="">All statuses</option>
          <option value={BookingStatus.REQUESTED}>Pending</option>
          <option value={BookingStatus.APPROVED}>Confirmed</option>
          <option value={BookingStatus.COMPLETED}>Completed</option>
          <option value={BookingStatus.REJECTED}>Declined</option>
          <option value={BookingStatus.CANCELLED}>Cancelled</option>
          <option value={BookingStatus.NO_SHOW}>No-show</option>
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
                <th className="px-4 py-3.5">Reference &amp; Window</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Arrival &amp; Reviews</th>
                <th className="px-4 py-3.5">Proof of Delivery</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredBookings.map((booking) => {
                const carrierReview = booking.reviews?.find(
                  (r) => r.direction === ReviewDirection.CARRIER_REVIEWS_FACILITY,
                );
                const managerReview = booking.reviews?.find(
                  (r) => r.direction === ReviewDirection.FACILITY_REVIEWS_CARRIER,
                );
                const canReview =
                  (booking.status === BookingStatus.COMPLETED ||
                    booking.status === BookingStatus.NO_SHOW) &&
                  !carrierReview;

                return (
                  <tr key={booking.id} className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{booking.referenceNumber}</div>
                      {booking.dockSlot && (
                        <>
                          <div className="text-xs font-medium text-indigo-600">
                            {booking.dockSlot.title}
                            {booking.dockSlot.facility?.name
                              ? ` • ${booking.dockSlot.facility.name}`
                              : ''}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {formatSlotWindow(booking.dockSlot.slotStart, booking.dockSlot.slotEnd)}
                          </div>
                        </>
                      )}
                      {booking.vehicleRegistration && (
                        <div className="mt-0.5 text-xs text-slate-500">
                          Vehicle: {booking.vehicleRegistration}
                        </div>
                      )}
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
                      {carrierReview && (
                        <div className="text-indigo-700">
                          Your rating: {carrierReview.rating}/5
                        </div>
                      )}
                      {managerReview && (
                        <div className="rounded-lg bg-slate-100 p-2 text-slate-700">
                          <div className="font-semibold">
                            Warehouse rated: {managerReview.rating}/5
                          </div>
                          {managerReview.comment && (
                            <p className="mt-0.5 text-slate-600">{managerReview.comment}</p>
                          )}
                          {managerReview.isReported ? (
                            <span className="mt-1 inline-block font-semibold text-rose-600">
                              Reported to admin
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => adminApi.reportReview(managerReview.id),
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
                      {booking.podDocumentUrl ? (
                        <a
                          href={booking.podDocumentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-indigo-600 hover:underline"
                        >
                          View document
                        </a>
                      ) : (
                        <span className="text-slate-400">Not uploaded</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(booking.status === BookingStatus.REQUESTED ||
                          booking.status === BookingStatus.APPROVED) && (
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                () => bookingsApi.cancelBooking(booking.id),
                                'Booking cancelled.',
                                'Failed to cancel booking',
                              )
                            }
                            className="ds-btn-danger ds-btn-sm"
                          >
                            Cancel
                          </button>
                        )}
                        {(booking.status === BookingStatus.APPROVED ||
                          booking.status === BookingStatus.COMPLETED) && (
                          <label className="ds-btn-secondary ds-btn-sm cursor-pointer">
                            Upload POD
                            <input
                              type="file"
                              accept="application/pdf,image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const formData = new FormData();
                                  formData.append('pod', file);
                                  void runAction(
                                    () => bookingsApi.uploadPod(booking.id, formData),
                                    'Proof of delivery uploaded.',
                                    'Failed to upload proof of delivery',
                                  );
                                }
                              }}
                            />
                          </label>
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
        title="Leave a Review for Warehouse"
        subtitle={
          reviewBooking
            ? `${reviewBooking.referenceNumber} • ${reviewBooking.dockSlot?.facility?.name ?? 'Warehouse'}`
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
              placeholder="How was turnaround speed and bay readiness?"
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
