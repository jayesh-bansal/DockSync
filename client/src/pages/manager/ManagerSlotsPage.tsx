import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DockSlot, DockSlotStatus, DockType } from '../../types/domain';
import * as slotsApi from '../../api/slots.api';
import { getApiErrorMessage } from '../../api/http';
import { StatusState } from '../../components/StatusState';
import { AlertBanner } from '../../components/AlertBanner';
import { Modal } from '../../components/Modal';
import {
  formatDockType,
  formatSlotStatus,
  formatSlotWindow,
  toDateTimeLocalValue,
} from '../../utils/labels';

export const ManagerSlotsPage: React.FC = () => {
  const [slots, setSlots] = useState<DockSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Create form state (NO status selector — new slots start as Draft cleanly)
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [slotStart, setSlotStart] = useState('');
  const [slotEnd, setSlotEnd] = useState('');
  const [dockType, setDockType] = useState<DockType>(DockType.CONTAINER);
  const [capacity, setCapacity] = useState(1);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const createFileRef = useRef<HTMLInputElement | null>(null);

  // Edit modal state (NOT edit-in-place)
  const [editingSlot, setEditingSlot] = useState<DockSlot | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSlotStart, setEditSlotStart] = useState('');
  const [editSlotEnd, setEditSlotEnd] = useState('');
  const [editDockType, setEditDockType] = useState<DockType>(DockType.CONTAINER);
  const [editCapacity, setEditCapacity] = useState(1);
  const [editPhoto, setEditPhoto] = useState<File | null>(null);
  const [editPhotoPreview, setEditPhotoPreview] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<DockType | ''>('');
  const [filterStatus, setFilterStatus] = useState<DockSlotStatus | ''>('');

  const loadFacilitySlots = async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await slotsApi.getFacilitySlots();
      setSlots(data);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load dock slots'));
    } finally {
      setLoading(false);
    }
  };

  const resetCreateForm = () => {
    setTitle('');
    setDescription('');
    setSlotStart('');
    setSlotEnd('');
    setDockType(DockType.CONTAINER);
    setCapacity(1);
    setPhoto(null);
    setPhotoPreview(null);
    if (createFileRef.current) createFileRef.current.value = '';
  };

  const openEditModal = (slot: DockSlot) => {
    setActionError(null);
    setSuccess(null);
    setEditingSlot(slot);
    setEditTitle(slot.title);
    setEditDescription(slot.description || '');
    setEditSlotStart(toDateTimeLocalValue(slot.slotStart));
    setEditSlotEnd(toDateTimeLocalValue(slot.slotEnd));
    setEditDockType(slot.dockType);
    setEditCapacity(slot.capacity);
    setEditPhoto(null);
    setEditPhotoPreview(slot.photoUrl || null);
  };

  const handleCreate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setActionError(null);
    setSuccess(null);
    setCreating(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('slotStart', new Date(slotStart).toISOString());
      formData.append('slotEnd', new Date(slotEnd).toISOString());
      formData.append('dockType', dockType);
      formData.append('capacity', String(capacity));
      if (photo) formData.append('photo', photo);

      await slotsApi.createSlot(formData);
      setSuccess('Dock slot created. Click Publish when you are ready for carriers to book it.');
      resetCreateForm();
      await loadFacilitySlots();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to create dock slot'));
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!editingSlot) return;
    setActionError(null);
    setSuccess(null);
    setSavingEdit(true);
    try {
      const formData = new FormData();
      formData.append('title', editTitle.trim());
      formData.append('description', editDescription.trim());
      formData.append('slotStart', new Date(editSlotStart).toISOString());
      formData.append('slotEnd', new Date(editSlotEnd).toISOString());
      formData.append('dockType', editDockType);
      formData.append('capacity', String(editCapacity));
      if (editPhoto) formData.append('photo', editPhoto);

      await slotsApi.updateSlot(editingSlot.id, formData);
      setSuccess('Dock slot updated.');
      setEditingSlot(null);
      await loadFacilitySlots();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update dock slot'));
      setEditingSlot(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handlePublishSlot = async (slotId: string): Promise<void> => {
    setActionError(null);
    setSuccess(null);
    try {
      await slotsApi.publishSlot(slotId);
      setSuccess('Dock slot published and now visible to carriers.');
      await loadFacilitySlots();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to publish slot'));
    }
  };

  const handleDeleteSlot = async (slotId: string): Promise<void> => {
    setActionError(null);
    setSuccess(null);
    try {
      await slotsApi.deleteSlot(slotId);
      setSuccess('Dock slot removed.');
      await loadFacilitySlots();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to delete slot'));
    }
  };

  useEffect(() => {
    void loadFacilitySlots();
  }, []);

  const filteredSlots = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return slots.filter((slot) => {
      if (filterType && slot.dockType !== filterType) return false;
      if (filterStatus && slot.status !== filterStatus) return false;
      if (!q) return true;
      return (
        slot.title.toLowerCase().includes(q) ||
        (slot.description || '').toLowerCase().includes(q)
      );
    });
  }, [slots, searchTerm, filterType, filterStatus]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manage Facility Dock Slots</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create, publish, edit in a popup dialog, and attach approach photos for your warehouse bays.
        </p>
      </div>

      {actionError && (
        <AlertBanner type="error" message={actionError} onDismiss={() => setActionError(null)} />
      )}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      {/* Clean symmetrical Create Form */}
      <form onSubmit={handleCreate} className="ds-card space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">Create a New Dock Slot</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Slot title</label>
            <input
              type="text"
              placeholder="e.g. Bay 3 Inbound Morning"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="ds-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Dock type</label>
            <select
              value={dockType}
              onChange={(e) => setDockType(e.target.value as DockType)}
              className="ds-input"
            >
              <option value={DockType.CONTAINER}>Container</option>
              <option value={DockType.LTL}>LTL Freight</option>
              <option value={DockType.REEFER}>Refrigerated</option>
              <option value={DockType.FLATBED}>Flatbed</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Capacity</label>
            <input
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              required
              className="ds-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Opening date &amp; time
            </label>
            <input
              type="datetime-local"
              value={slotStart}
              onChange={(e) => setSlotStart(e.target.value)}
              required
              className="ds-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Closing date &amp; time
            </label>
            <input
              type="datetime-local"
              value={slotEnd}
              onChange={(e) => setSlotEnd(e.target.value)}
              required
              className="ds-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Bay approach photo
            </label>
            <input
              ref={createFileRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setPhoto(file);
                setPhotoPreview(file ? URL.createObjectURL(file) : null);
              }}
              className="ds-input file:mr-3 file:mt-1.5 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-indigo-700"
            />
          </div>
        </div>

        {/* Exact height-matched bottom row */}
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
          <div className={photoPreview ? 'md:col-span-8' : 'md:col-span-9'}>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Handling notes / equipment available
            </label>
            <input
              type="text"
              placeholder="Forklift available, rear-unload only, check in at Gate B..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="ds-input"
            />
          </div>

          {photoPreview && (
            <div className="md:col-span-1">
              <img
                src={photoPreview}
                alt="Dock slot preview"
                className="h-11 w-full rounded-xl border border-slate-200 object-cover"
              />
            </div>
          )}

          <div className="md:col-span-3">
            <button type="submit" disabled={creating} className="ds-btn-primary w-full">
              {creating ? 'Creating...' : 'Create Dock Slot'}
            </button>
          </div>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="ds-card grid grid-cols-1 gap-3 md:grid-cols-3">
        <input
          type="search"
          placeholder="Search slots by title or notes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="ds-input"
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as DockType | '')}
          className="ds-input"
        >
          <option value="">All dock types</option>
          <option value={DockType.CONTAINER}>Container</option>
          <option value={DockType.LTL}>LTL Freight</option>
          <option value={DockType.REEFER}>Refrigerated</option>
          <option value={DockType.FLATBED}>Flatbed</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as DockSlotStatus | '')}
          className="ds-input"
        >
          <option value="">All statuses</option>
          <option value={DockSlotStatus.DRAFT}>Draft</option>
          <option value={DockSlotStatus.PUBLISHED}>Published</option>
          <option value={DockSlotStatus.CLOSED}>Closed</option>
          <option value={DockSlotStatus.CANCELLED}>Cancelled</option>
        </select>
      </div>

      <StatusState
        loading={loading}
        error={loadError}
        onDismissError={() => setLoadError(null)}
        empty={filteredSlots.length === 0}
        emptyMessage="No matching dock slots found for your warehouse."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredSlots.map((slot) => (
            <div
              key={slot.id}
              className="ds-card flex flex-col justify-between overflow-hidden p-0"
            >
              {slot.photoUrl && (
                <img src={slot.photoUrl} alt={slot.title} className="h-44 w-full object-cover" />
              )}
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">{slot.title}</h3>
                    <span
                      className={`ds-badge shrink-0 ${
                        slot.status === DockSlotStatus.PUBLISHED
                          ? 'bg-emerald-100 text-emerald-700'
                          : slot.status === DockSlotStatus.CANCELLED
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {formatSlotStatus(slot.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-indigo-600">
                    {formatDockType(slot.dockType)} &bull; {slot.bookedCount} of {slot.capacity} booked
                  </p>
                  <p className="mt-2 text-xs text-slate-600">
                    {formatSlotWindow(slot.slotStart, slot.slotEnd)}
                  </p>
                  {slot.description && (
                    <p className="mt-2 text-sm text-slate-600">{slot.description}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(slot)}
                    className="ds-btn-secondary ds-btn-sm"
                  >
                    Edit
                  </button>
                  {slot.status === DockSlotStatus.DRAFT && (
                    <button
                      type="button"
                      onClick={() => void handlePublishSlot(slot.id)}
                      className="ds-btn-primary ds-btn-sm"
                    >
                      Publish
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDeleteSlot(slot.id)}
                    className="ds-btn-danger ds-btn-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </StatusState>

      {/* Edit Modal Dialog */}
      <Modal
        open={Boolean(editingSlot)}
        title="Edit Dock Slot"
        subtitle={editingSlot ? `Editing "${editingSlot.title}"` : undefined}
        onClose={() => setEditingSlot(null)}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Slot title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
                className="ds-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Dock type</label>
              <select
                value={editDockType}
                onChange={(e) => setEditDockType(e.target.value as DockType)}
                className="ds-input"
              >
                <option value={DockType.CONTAINER}>Container</option>
                <option value={DockType.LTL}>LTL Freight</option>
                <option value={DockType.REEFER}>Refrigerated</option>
                <option value={DockType.FLATBED}>Flatbed</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Capacity</label>
              <input
                type="number"
                min={1}
                value={editCapacity}
                onChange={(e) => setEditCapacity(Number(e.target.value))}
                required
                className="ds-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Opening date &amp; time
              </label>
              <input
                type="datetime-local"
                value={editSlotStart}
                onChange={(e) => setEditSlotStart(e.target.value)}
                required
                className="ds-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Closing date &amp; time
              </label>
              <input
                type="datetime-local"
                value={editSlotEnd}
                onChange={(e) => setEditSlotEnd(e.target.value)}
                required
                className="ds-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Replace approach photo (optional)
              </label>
              <div className="flex items-center gap-3">
                {editPhotoPreview && (
                  <img
                    src={editPhotoPreview}
                    alt="Current dock photo"
                    className="h-11 w-16 shrink-0 rounded-xl border border-slate-200 object-cover"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setEditPhoto(file);
                    if (file) setEditPhotoPreview(URL.createObjectURL(file));
                  }}
                  className="ds-input file:mr-3 file:mt-1.5 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-indigo-700"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Handling notes
              </label>
              <textarea
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="ds-textarea"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setEditingSlot(null)}
              className="ds-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={savingEdit} className="ds-btn-primary">
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
