import React, { useCallback, useEffect, useState } from 'react';
import { DockSlot, DockType } from '../../types/domain';
import * as slotsApi from '../../api/slots.api';
import * as bookingsApi from '../../api/bookings.api';
import { getApiErrorMessage } from '../../api/http';
import { StatusState } from '../../components/StatusState';
import { AlertBanner } from '../../components/AlertBanner';
import { Modal } from '../../components/Modal';
import { formatDockType, formatSlotWindow } from '../../utils/labels';

export const SlotSearchPage: React.FC = () => {
  const [slots, setSlots] = useState<DockSlot[]>([]);
  const [keyword, setKeyword] = useState('');
  const [dockType, setDockType] = useState<DockType | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('slotStart');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [bookingSlot, setBookingSlot] = useState<DockSlot | null>(null);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [vehicleRegistration, setVehicleRegistration] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSearch = useCallback(
    async (e?: React.FormEvent): Promise<void> => {
      if (e) e.preventDefault();
      setLoading(true);
      setLoadError(null);
      try {
        const res = await slotsApi.searchSlots({
          keyword,
          dockType,
          onlyAvailable,
          startDate: startDate ? new Date(startDate).toISOString() : undefined,
          endDate: endDate ? new Date(endDate).toISOString() : undefined,
          sortBy,
        });
        setSlots(res.items);
      } catch (err) {
        setLoadError(getApiErrorMessage(err, 'Failed to search available dock slots'));
      } finally {
        setLoading(false);
      }
    },
    [keyword, dockType, onlyAvailable, startDate, endDate, sortBy],
  );

  const handleSubmitBooking = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!bookingSlot) return;
    setActionError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      await bookingsApi.requestBooking({
        dockSlotId: bookingSlot.id,
        referenceNumber: referenceNumber.trim(),
        vehicleRegistration: vehicleRegistration.trim() || undefined,
      });
      setSuccess(`Booking requested for reference ${referenceNumber.trim()}.`);
      setBookingSlot(null);
      setReferenceNumber('');
      setVehicleRegistration('');
      await handleSearch();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to request booking'));
      setBookingSlot(null);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    void handleSearch();
  }, [handleSearch]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Search Available Dock Slots</h1>
        <p className="mt-1 text-sm text-slate-500">
          Browse published warehouse windows with live space availability and bay photos.
        </p>
      </div>

      {actionError && (
        <AlertBanner type="error" message={actionError} onDismiss={() => setActionError(null)} />
      )}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      <form onSubmit={handleSearch} className="ds-card space-y-4">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Search</label>
            <input
              type="text"
              placeholder="Warehouse, city, or bay..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="ds-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Dock type</label>
            <select
              value={dockType}
              onChange={(e) => setDockType(e.target.value as DockType | '')}
              className="ds-input"
            >
              <option value="">All dock types</option>
              <option value={DockType.CONTAINER}>Container</option>
              <option value={DockType.LTL}>LTL Freight</option>
              <option value={DockType.REEFER}>Refrigerated</option>
              <option value={DockType.FLATBED}>Flatbed</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Sort by</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="ds-input"
            >
              <option value="slotStart">Soonest window</option>
              <option value="remaining">Most space left</option>
              <option value="capacity">Largest capacity</option>
              <option value="createdAt">Newly posted</option>
            </select>
          </div>
          <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            Space left only
          </label>
        </div>

        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">From date</label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="ds-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Until date</label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="ds-input"
            />
          </div>
          <div className="flex items-center gap-2">
            <button type="submit" className="ds-btn-primary flex-1">
              Search Slots
            </button>
            <button
              type="button"
              onClick={() => {
                setKeyword('');
                setDockType('');
                setStartDate('');
                setEndDate('');
                setOnlyAvailable(true);
                setSortBy('slotStart');
              }}
              className="ds-btn-secondary"
            >
              Reset
            </button>
          </div>
        </div>
      </form>

      <StatusState
        loading={loading}
        error={loadError}
        onDismissError={() => setLoadError(null)}
        empty={slots.length === 0}
        emptyMessage="No matching dock slots found."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {slots.map((slot) => {
            const remaining = Math.max(0, slot.capacity - slot.bookedCount);
            return (
              <div
                key={slot.id}
                className="ds-card flex flex-col justify-between overflow-hidden p-0"
              >
                {slot.photoUrl ? (
                  <img
                    src={slot.photoUrl}
                    alt={slot.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-36 w-full items-center justify-center bg-gradient-to-br from-slate-100 to-indigo-50 text-xs font-medium text-slate-400">
                    No approach photo provided
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{slot.title}</h3>
                        {slot.facility?.name && (
                          <p className="text-xs font-medium text-slate-500">
                            {slot.facility.name}
                            {slot.facility.city ? ` • ${slot.facility.city}` : ''}
                          </p>
                        )}
                      </div>
                      <span
                        className={`ds-badge shrink-0 ${
                          remaining > 0
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {remaining > 0 ? `${remaining} left` : 'Full'}
                      </span>
                    </div>

                    <p className="mt-2 text-xs font-semibold text-indigo-600">
                      {formatDockType(slot.dockType)} &bull; Capacity {slot.capacity}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-600">
                      {formatSlotWindow(slot.slotStart, slot.slotEnd)}
                    </p>
                    {slot.description && (
                      <p className="mt-2 text-sm text-slate-600">{slot.description}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={remaining === 0}
                    onClick={() => setBookingSlot(slot)}
                    className="ds-btn-primary w-full"
                  >
                    {remaining === 0 ? 'Full Capacity' : 'Request Booking'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </StatusState>

      {/* Request Booking Modal */}
      <Modal
        open={Boolean(bookingSlot)}
        title={bookingSlot ? `Request booking for ${bookingSlot.title}` : 'Request booking'}
        subtitle={
          bookingSlot ? formatSlotWindow(bookingSlot.slotStart, bookingSlot.slotEnd) : undefined
        }
        onClose={() => setBookingSlot(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmitBooking} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Booking reference # (required)
            </label>
            <input
              type="text"
              placeholder="e.g. LD-2026-0042"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              required
              className="ds-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Vehicle registration (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. TN-01-AB-1234"
              value={vehicleRegistration}
              onChange={(e) => setVehicleRegistration(e.target.value)}
              className="ds-input"
            />
          </div>
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setBookingSlot(null)}
              className="ds-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="ds-btn-primary">
              {submitting ? 'Submitting...' : 'Submit Booking Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
