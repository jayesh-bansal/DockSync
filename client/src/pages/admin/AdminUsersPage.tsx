import React, { useCallback, useEffect, useState } from 'react';
import { User, UserRole } from '../../types/domain';
import * as adminApi from '../../api/admin.api';
import { getApiErrorMessage } from '../../api/http';
import { StatusState } from '../../components/StatusState';
import { AlertBanner } from '../../components/AlertBanner';
import { formatRole } from '../../utils/labels';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadAll = useCallback(async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const userList = await adminApi.listUsers(roleFilter || undefined);
      setUsers(userList);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load team accounts'));
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  const handleToggleActive = async (userId: string, isActive: boolean): Promise<void> => {
    setActionError(null);
    setSuccess(null);
    try {
      await adminApi.toggleUserActive(userId, isActive);
      setSuccess(isActive ? 'Account reactivated.' : 'Account deactivated.');
      await loadAll();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update account status'));
    }
  };

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Team Accounts</h1>
          <p className="mt-1 text-sm text-slate-500">
            View team assignments, filter by role, or pause account access.
          </p>
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as UserRole | '')}
          className="ds-input w-56"
        >
          <option value="">All teams</option>
          <option value={UserRole.ADMIN}>Platform Admin</option>
          <option value={UserRole.DOCK_MANAGER}>Dock Manager</option>
          <option value={UserRole.CARRIER_REP}>Carrier Representative</option>
        </select>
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
        empty={users.length === 0}
        emptyMessage="No team accounts found."
      >
        <div className="ds-card overflow-x-auto p-0">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Team &amp; Assignment</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-semibold text-slate-900">{u.fullName}</td>
                  <td className="px-4 py-3.5 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-slate-800">{formatRole(u.role)}</div>
                    <div className="text-xs text-slate-500">
                      {u.facility?.name || u.carrierCompany?.name || 'All warehouses'}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`ds-badge ${
                        u.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => void handleToggleActive(u.id, !u.isActive)}
                      className="ds-btn-secondary ds-btn-sm"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </StatusState>
    </div>
  );
};
