import React, { useState, useEffect } from 'react';
import { Header } from '../../components/layout/Header';
import { adminService } from '../../services/admin.service';
import { AuditLogItem } from '../../types/admin';
import {
  History,
  Shield,
  Loader2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
} from 'lucide-react';

const ACTION_COLORS: { [key: string]: string } = {
  LOGIN: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  CREATE_PATIENT: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
  CREATE_CONSULTATION: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
  GENERATE_SUMMARY: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  GENERATE_SOAP: 'bg-teal-500/10 text-teal-300 border-teal-500/20',
  UPDATE_SOAP: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
  UPDATE_USER_ROLE: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
  ACTIVATE_USER: 'bg-green-500/10 text-green-300 border-green-500/20',
  DEACTIVATE_USER: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
};

export const AdminAuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getAuditLogs({
        page,
        limit: 15,
        action: actionFilter === 'ALL' ? undefined : actionFilter,
      });
      setLogs(data.logs);
      setTotalPages(data.pagination.totalPages);
      setTotalCount(data.pagination.total);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch audit log trail');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, actionFilter]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Title & Metadata */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <History className="w-6 h-6 text-purple-400" /> Platform Security & Audit Trail
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Immutable logging of all clinical actions, administrative overrides, and system authentication events.
            </p>
          </div>
          <div className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
            Total Audited Events: <strong className="text-slate-200">{totalCount}</strong>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <Filter className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-semibold text-slate-300">Filter Event Action:</span>
            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by event action"
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            >
              <option value="ALL">All Recorded Actions</option>
              <option value="LOGIN">User Login (LOGIN)</option>
              <option value="CREATE_PATIENT">Create Patient (CREATE_PATIENT)</option>
              <option value="CREATE_CONSULTATION">Create Encounter (CREATE_CONSULTATION)</option>
              <option value="GENERATE_SUMMARY">AI Summary Generation (GENERATE_SUMMARY)</option>
              <option value="GENERATE_SOAP">AI SOAP Note Generation (GENERATE_SOAP)</option>
              <option value="UPDATE_SOAP">Physician SOAP Edit (UPDATE_SOAP)</option>
              <option value="UPDATE_USER_ROLE">Role Update (UPDATE_USER_ROLE)</option>
              <option value="ACTIVATE_USER">User Activation (ACTIVATE_USER)</option>
              <option value="DEACTIVATE_USER">User Deactivation (DEACTIVATE_USER)</option>
            </select>
          </div>

          <button
            onClick={fetchLogs}
            title="Refresh Audit Logs"
            className="p-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-400 hover:text-slate-200 transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Audit Logs Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          {loading ? (
            <div className="p-16 text-center text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-purple-400" />
              <p className="text-xs">Fetching cryptographic audit logs...</p>
            </div>
          ) : error ? (
            <div className="p-12 text-center text-rose-300 space-y-3">
              <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
              <p className="text-xs font-semibold">{error}</p>
              <button
                onClick={fetchLogs}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs text-white"
              >
                Retry
              </button>
            </div>
          ) : logs.length === 0 ? (
            <div className="p-16 text-center text-slate-500 text-xs">
              No audit logs recorded matching this filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Timestamp</th>
                    <th className="py-3.5 px-4">Operator / User</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Action</th>
                    <th className="py-3.5 px-4">Target Entity</th>
                    <th className="py-3.5 px-4">Entity Identifier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-200">{log.user?.name || 'Unknown User'}</div>
                        <div className="text-[10px] text-slate-500">{log.user?.email}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 border border-slate-700 text-slate-300">
                          <Shield className="w-3 h-3" /> {log.user?.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-[10px] border ${
                            ACTION_COLORS[log.action] || 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-300">{log.entity}</td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                        {log.entityId ? log.entityId : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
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
      </main>
    </div>
  );
};
