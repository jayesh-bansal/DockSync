import React, { useEffect, useState } from 'react';
import { Facility } from '../../types/domain';
import * as adminApi from '../../api/admin.api';
import { getApiErrorMessage } from '../../api/http';
import { StatusState } from '../../components/StatusState';
import { AlertBanner } from '../../components/AlertBanner';
import { Modal } from '../../components/Modal';

export const AdminFacilitiesPage: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create form state
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [operatingHoursStart, setOperatingHoursStart] = useState('');
  const [operatingHoursEnd, setOperatingHoursEnd] = useState('');

  // Edit modal state
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [editName, setEditName] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editTimezone, setEditTimezone] = useState('Asia/Kolkata');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editActive, setEditActive] = useState(true);

  const loadFacilities = async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await adminApi.listFacilities();
      setFacilities(data);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load warehouses'));
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (facility: Facility) => {
    setEditingFacility(facility);
    setEditName(facility.name);
    setEditCity(facility.city || '');
    setEditAddress(facility.address || '');
    setEditTimezone(facility.timezone);
    setEditStart(facility.operatingHoursStart || '');
    setEditEnd(facility.operatingHoursEnd || '');
    setEditActive(facility.isActive);
  };

  const handleCreate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setActionError(null);
    setSuccess(null);
    try {
      await adminApi.createFacility({
        name: name.trim(),
        city: city.trim() || null,
        address: address.trim() || null,
        timezone: timezone.trim(),
        operatingHoursStart: operatingHoursStart.trim() || null,
        operatingHoursEnd: operatingHoursEnd.trim() || null,
      });
      setName('');
      setCity('');
      setAddress('');
      setOperatingHoursStart('');
      setOperatingHoursEnd('');
      setSuccess('Warehouse added.');
      await loadFacilities();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to create warehouse'));
    }
  };

  const handleSaveEdit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!editingFacility) return;
    setActionError(null);
    setSuccess(null);
    try {
      await adminApi.updateFacility(editingFacility.id, {
        name: editName.trim(),
        city: editCity.trim() || null,
        address: editAddress.trim() || null,
        timezone: editTimezone.trim(),
        operatingHoursStart: editStart.trim() || null,
        operatingHoursEnd: editEnd.trim() || null,
        isActive: editActive,
      });
      setSuccess('Warehouse details updated.');
      setEditingFacility(null);
      await loadFacilities();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update warehouse'));
      setEditingFacility(null);
    }
  };

  const handleCopyId = (id: string) => {
    void navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  useEffect(() => {
    void loadFacilities();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manage Warehouses</h1>
        <p className="mt-1 text-sm text-slate-500">
          Add warehouses, set operating hours, and copy a Warehouse ID when inviting a Dock Manager.
        </p>
      </div>

      {actionError && (
        <AlertBanner type="error" message={actionError} onDismiss={() => setActionError(null)} />
      )}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      <form onSubmit={handleCreate} className="ds-card space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">Add New Warehouse</h2>
        </div>

        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Name</label>
            <input
              type="text"
              placeholder="North Hub Warehouse"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="ds-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">City</label>
            <input
              type="text"
              placeholder="Chennai"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="ds-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Time zone</label>
            <input
              type="text"
              placeholder="Asia/Kolkata"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              required
              className="ds-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Address</label>
            <input
              type="text"
              placeholder="Street / Industrial Park"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="ds-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Opens at</label>
              <input
                type="time"
                value={operatingHoursStart}
                onChange={(e) => setOperatingHoursStart(e.target.value)}
                className="ds-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Closes at</label>
              <input
                type="time"
                value={operatingHoursEnd}
                onChange={(e) => setOperatingHoursEnd(e.target.value)}
                className="ds-input"
              />
            </div>
          </div>
          <button type="submit" className="ds-btn-primary w-full">
            + Add Warehouse
          </button>
        </div>
      </form>

      <StatusState
        loading={loading}
        error={loadError}
        onDismissError={() => setLoadError(null)}
        empty={facilities.length === 0}
        emptyMessage="No warehouses added yet."
      >
        <div className="ds-card overflow-x-auto p-0">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Warehouse</th>
                <th className="px-5 py-3.5">Time Zone &amp; Hours</th>
                <th className="px-5 py-3.5">Warehouse ID</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {facilities.map((facility) => (
                <tr key={facility.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{facility.name}</p>
                    <p className="text-xs text-slate-500">
                      {[facility.city, facility.address].filter(Boolean).join(' • ') || '—'}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    <div>{facility.timezone}</div>
                    {facility.operatingHoursStart && facility.operatingHoursEnd && (
                      <div className="text-slate-500">
                        {facility.operatingHoursStart} – {facility.operatingHoursEnd}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleCopyId(facility.id)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                    >
                      {copiedId === facility.id ? 'Copied!' : `${facility.id.slice(0, 8)}… Copy`}
                    </button>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`ds-badge ${
                        facility.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {facility.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(facility)}
                      className="ds-btn-secondary ds-btn-sm"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </StatusState>

      {/* Edit Warehouse Modal */}
      <Modal
        open={Boolean(editingFacility)}
        title="Edit Warehouse"
        subtitle={editingFacility ? `Editing "${editingFacility.name}"` : undefined}
        onClose={() => setEditingFacility(null)}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="ds-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">City</label>
              <input
                type="text"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="ds-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Time zone</label>
              <input
                type="text"
                value={editTimezone}
                onChange={(e) => setEditTimezone(e.target.value)}
                required
                className="ds-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Address</label>
              <input
                type="text"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className="ds-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Opens at</label>
              <input
                type="time"
                value={editStart}
                onChange={(e) => setEditStart(e.target.value)}
                className="ds-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Closes at</label>
              <input
                type="time"
                value={editEnd}
                onChange={(e) => setEditEnd(e.target.value)}
                className="ds-input"
              />
            </div>
            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 sm:col-span-2">
              <input
                type="checkbox"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              Warehouse is active
            </label>
          </div>
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setEditingFacility(null)}
              className="ds-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="ds-btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
