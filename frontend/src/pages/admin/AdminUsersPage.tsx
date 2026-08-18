import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/layout/Header';
import { adminService } from '../../services/admin.service';
import { AdminUser } from '../../types/admin';
import { Role } from '../../types/auth';
import {
  Users,
  Search,
  Shield,
  Stethoscope,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  X,
  RefreshCw,
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Safety Confirmation Dialog State
  const [confirmAction, setConfirmAction] = useState<{
    type: 'TOGGLE_STATUS' | 'CHANGE_ROLE';
    user: AdminUser;
    newRole?: Role;
  } | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getUsers({
        page,
        limit: 10,
        search: search.trim() || undefined,
        role: roleFilter || undefined,
      });
      setUsers(data.users);
      setTotalPages(data.pagination.totalPages);
      setTotalCount(data.pagination.total);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch user directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleExecuteConfirmedAction = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    setActionError(null);

    try {
      if (confirmAction.type === 'TOGGLE_STATUS') {
        const nextStatus = !confirmAction.user.isActive;
        await adminService.updateUserStatus(confirmAction.user.id, nextStatus);
      } else if (confirmAction.type === 'CHANGE_ROLE' && confirmAction.newRole) {
        await adminService.updateUserRole(confirmAction.user.id, confirmAction.newRole);
      }

      setConfirmAction(null);
      fetchUsers();
    } catch (err: any) {
      setActionError(err.message || 'Failed to execute administration action');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Title and Stats */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-purple-400" /> User Access & Role Management
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage system accounts, assign clinical privileges, and control account activation status.
            </p>
          </div>
          <div className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
            Total Accounts: <strong className="text-slate-200">{totalCount}</strong>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, specialty..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
            />
          </form>

          <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter users by role"
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-purple-500"
            >
              <option value="">All Roles</option>
              <option value="DOCTOR">Physician (DOCTOR)</option>
              <option value="ADMIN">Administrator (ADMIN)</option>
            </select>

            <button
              onClick={fetchUsers}
              title="Refresh List"
              className="p-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-400 hover:text-slate-200 transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          {loading ? (
            <div className="p-16 text-center text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-purple-400" />
              <p className="text-xs">Loading user directory...</p>
            </div>
          ) : error ? (
            <div className="p-12 text-center text-rose-300 space-y-3">
              <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
              <p className="text-xs font-semibold">{error}</p>
              <button
                onClick={fetchUsers}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs text-white"
              >
                Retry
              </button>
            </div>
          ) : users.length === 0 ? (
            <div className="p-16 text-center text-slate-500 text-xs">
              No user accounts found matching your query.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">User Account</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Account Status</th>
                    <th className="py-3.5 px-4">Encounters</th>
                    <th className="py-3.5 px-4">Created Date</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-200">{u.name}</div>
                        {u.specialty && (
                          <div className="text-[10px] text-teal-400 font-medium">{u.specialty}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400">{u.email}</td>
                      <td className="py-3.5 px-4">
                        {u.role === Role.ADMIN ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            <Shield className="w-3 h-3" /> ADMIN
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                            <Stethoscope className="w-3 h-3" /> DOCTOR
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {u.isActive ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400">
                            <XCircle className="w-3.5 h-3.5" /> Deactivated
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-400">{u._count?.consultations || 0}</td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        {/* Role Change Trigger */}
                        <button
                          onClick={() =>
                            setConfirmAction({
                              type: 'CHANGE_ROLE',
                              user: u,
                              newRole: u.role === Role.ADMIN ? Role.DOCTOR : Role.ADMIN,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                        >
                          Change Role
                        </button>

                        {/* Status Toggle Trigger */}
                        <button
                          onClick={() =>
                            setConfirmAction({
                              type: 'TOGGLE_STATUS',
                              user: u,
                            })
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                            u.isActive
                              ? 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 border border-rose-500/30'
                              : 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30'
                          }`}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 bg-slate-950">
              <div>
                Page <strong className="text-slate-200">{page}</strong> of {totalPages}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Safety Confirmation Dialog Modal */}
        {confirmAction && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-2 text-rose-400">
                  <ShieldAlert className="w-5 h-5" />
                  <h3 className="text-base font-bold text-slate-100">
                    {confirmAction.type === 'TOGGLE_STATUS'
                      ? `${confirmAction.user.isActive ? 'Deactivate' : 'Activate'} User Account`
                      : 'Modify User Role'}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setConfirmAction(null);
                    setActionError(null);
                  }}
                  className="text-slate-400 hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="text-xs text-slate-300 space-y-2">
                <p>
                  Target User:{' '}
                  <strong className="text-white">
                    {confirmAction.user.name} ({confirmAction.user.email})
                  </strong>
                </p>
                {confirmAction.type === 'TOGGLE_STATUS' ? (
                  <p className="text-slate-400">
                    Are you sure you want to {confirmAction.user.isActive ? 'deactivate' : 'reactivate'} this user?{' '}
                    {confirmAction.user.isActive &&
                      'Deactivated accounts will be blocked from logging into the platform.'}
                  </p>
                ) : (
                  <p className="text-slate-400">
                    Are you sure you want to change this user's role from{' '}
                    <strong className="text-purple-300">{confirmAction.user.role}</strong> to{' '}
                    <strong className="text-teal-300">{confirmAction.newRole}</strong>?
                  </p>
                )}

                {confirmAction.user.id === currentUser?.id &&
                  confirmAction.type === 'TOGGLE_STATUS' &&
                  confirmAction.user.isActive && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Warning: You are attempting to modify your own active administrative session.</span>
                    </div>
                  )}

                {actionError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300">
                    {actionError}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  onClick={() => {
                    setConfirmAction(null);
                    setActionError(null);
                  }}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExecuteConfirmedAction}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20 inline-flex items-center gap-2 transition"
                >
                  {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  Confirm Action
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
