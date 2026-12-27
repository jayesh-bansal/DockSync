import React, { useEffect, useState } from 'react';
import { CarrierApprovalStatus, CarrierCompany } from '../../types/domain';
import * as adminApi from '../../api/admin.api';
import { getApiErrorMessage } from '../../api/http';
import { StatusState } from '../../components/StatusState';
import { AlertBanner } from '../../components/AlertBanner';
import { Modal } from '../../components/Modal';
import { formatCarrierStatus } from '../../utils/labels';

export const AdminCarriersPage: React.FC = () => {
  const [carriers, setCarriers] = useState<CarrierCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Create form state
  const [name, setName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Edit modal state
  const [editingCarrier, setEditingCarrier] = useState<CarrierCompany | null>(null);
  const [editName, setEditName] = useState('');
  const [editRegNumber, setEditRegNumber] = useState('');

  const loadCarriers = async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await adminApi.listCarrierCompanies();
      setCarriers(data);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load carrier companies'));
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (carrier: CarrierCompany) => {
    setEditingCarrier(carrier);
    setEditName(carrier.name);
    setEditRegNumber(carrier.registrationNumber || '');
  };

  const handleCreate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setActionError(null);
    setSuccess(null);
    try {
      await adminApi.createCarrierCompany({
        name: name.trim(),
        registrationNumber: registrationNumber.trim() || undefined,
      });
      setName('');
      setRegistrationNumber('');
      setSuccess('Carrier company added.');
      await loadCarriers();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to create carrier company'));
    }
  };

  const handleSaveEdit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!editingCarrier) return;
    setActionError(null);
    setSuccess(null);
    try {
      await adminApi.updateCarrierCompany(editingCarrier.id, {
        name: editName.trim(),
        registrationNumber: editRegNumber.trim() || null,
      });
      setSuccess('Carrier company updated.');
      setEditingCarrier(null);
      await loadCarriers();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update carrier'));
      setEditingCarrier(null);
    }
  };

  const handleApprovalChange = async (
    carrierId: string,
    status: CarrierApprovalStatus,
  ): Promise<void> => {
    setActionError(null);
    setSuccess(null);
    try {
      await adminApi.updateCarrierApproval(carrierId, status);
      setSuccess(`Carrier marked as ${formatCarrierStatus(status)}.`);
      await loadCarriers();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update carrier status'));
    }
  };

  const handleCopyId = (id: string) => {
    void navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  useEffect(() => {
    void loadCarriers();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Carrier Companies &amp; Approvals
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Add, edit, or approve transport partners before their team can book slots.
        </p>
      </div>

      {actionError && (
        <AlertBanner type="error" message={actionError} onDismiss={() => setActionError(null)} />
      )}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      <form onSubmit={handleCreate} className="ds-card grid grid-cols-1 items-end gap-4 md:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">Company name</label>
          <input
            type="text"
            placeholder="e.g. FastLane Logistics"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="ds-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">
            Registration # (optional)
          </label>
          <input
            type="text"
            placeholder="e.g. DOT-98421"
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
            className="ds-input"
          />
        </div>
        <button type="submit" className="ds-btn-primary w-full">
          + Add Carrier Company
        </button>
      </form>

      <StatusState
        loading={loading}
        error={loadError}
        onDismissError={() => setLoadError(null)}
        empty={carriers.length === 0}
        emptyMessage="No carrier companies found."
      >
        <div className="ds-card overflow-x-auto p-0">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Company</th>
                <th className="px-5 py-3.5">Carrier ID</th>
                <th className="px-5 py-3.5">Reliability</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {carriers.map((carrier) => (
                <tr key={carrier.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{carrier.name}</p>
                    <p className="text-xs text-slate-500">
                      {carrier.registrationNumber || 'No registration #'}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleCopyId(carrier.id)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                    >
                      {copiedId === carrier.id ? 'Copied!' : `${carrier.id.slice(0, 8)}… Copy`}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {carrier.reliabilityScore ? `${carrier.reliabilityScore}%` : '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`ds-badge ${
                        carrier.approvalStatus === CarrierApprovalStatus.APPROVED
                          ? 'bg-emerald-100 text-emerald-700'
                          : carrier.approvalStatus === CarrierApprovalStatus.SUSPENDED
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {formatCarrierStatus(carrier.approvalStatus)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(carrier)}
                        className="ds-btn-secondary ds-btn-sm"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleApprovalChange(carrier.id, CarrierApprovalStatus.APPROVED)
                        }
                        className="ds-btn-primary ds-btn-sm"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleApprovalChange(carrier.id, CarrierApprovalStatus.SUSPENDED)
                        }
                        className="ds-btn-danger ds-btn-sm"
                      >
                        Suspend
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </StatusState>

      {/* Edit Carrier Modal */}
      <Modal
        open={Boolean(editingCarrier)}
        title="Edit Carrier Company"
        subtitle={editingCarrier ? `Editing "${editingCarrier.name}"` : undefined}
        onClose={() => setEditingCarrier(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Company name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="ds-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Registration number (optional)
            </label>
            <input
              type="text"
              value={editRegNumber}
              onChange={(e) => setEditRegNumber(e.target.value)}
              className="ds-input"
            />
          </div>
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setEditingCarrier(null)}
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
