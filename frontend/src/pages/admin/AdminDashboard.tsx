import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/layout/Header';
import { adminService } from '../../services/admin.service';
import { AdminStats, AuditLogItem } from '../../types/admin';
import {
  Shield,
  Users,
  Stethoscope,
  FileText,
  Mic,
  Sparkles,
  FileSignature,
  Bell,
  Activity,
  History,
  ArrowRight,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentLogs, setRecentLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, logsData] = await Promise.all([
        adminService.getStats(),
        adminService.getAuditLogs({ limit: 6 }),
      ]);
      setStats(statsData);
      setRecentLogs(logsData.logs);
    } catch (err: any) {
      setError(err.message || 'Failed to load system administrative metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Admin Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-purple-950/40 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-semibold mb-3 border border-purple-500/20">
              <Shield className="w-3.5 h-3.5" />
              <span>System Administration & Audit Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              System Operations Overview — Welcome, {user?.name || 'Administrator'}
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              Centralized platform metrics, user access controls, HIPAA/GDPR audit trails, and healthcare system health.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/users"
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-purple-600/25"
            >
              <Users className="w-4 h-4" />
              <span>Manage Users</span>
            </Link>
            <Link
              to="/admin/audit-logs"
              className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-xl text-sm font-medium transition border border-slate-700"
            >
              <History className="w-4 h-4" />
              <span>Audit Trail</span>
            </Link>
          </div>
        </div>

        {/* Loading / Error States */}
        {loading ? (
          <div className="p-16 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-purple-400" />
            <p className="text-sm font-medium">Aggregating system-wide operational metrics...</p>
          </div>
        ) : error ? (
          <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center text-rose-300 space-y-3">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
            <h3 className="text-lg font-semibold text-slate-100">Administrative Service Error</h3>
            <p className="text-sm text-slate-400">{error}</p>
            <button
              onClick={fetchAdminData}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        ) : stats ? (
          <>
            {/* System Performance Cards (8 Cards) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
              {/* 1. Total Users */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Total Accounts</span>
                  <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">{stats.totalUsers}</div>
                <div className="text-[11px] text-slate-500 mt-1">Platform user accounts</div>
              </div>

              {/* 2. Total Doctors */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Physicians</span>
                  <div className="p-2 bg-teal-500/10 text-teal-400 rounded-lg">
                    <Stethoscope className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">{stats.totalDoctors}</div>
                <div className="text-[11px] text-teal-400/80 mt-1">Active doctor profiles</div>
              </div>

              {/* 3. Total Patients */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Patients</span>
                  <div className="p-2 bg-sky-500/10 text-sky-400 rounded-lg">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">{stats.totalPatients}</div>
                <div className="text-[11px] text-sky-400/80 mt-1">Registered medical charts</div>
              </div>

              {/* 4. Total Consultations */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Encounters</span>
                  <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
                    <FileText className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">{stats.totalConsultations}</div>
                <div className="text-[11px] text-purple-400/80 mt-1">Total clinical records</div>
              </div>

              {/* 5. Voice Consultations */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Voice Dictations</span>
                  <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-lg">
                    <Mic className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">{stats.voiceConsultations}</div>
                <div className="text-[11px] text-cyan-400/80 mt-1">STT voice sessions</div>
              </div>

              {/* 6. AI Summaries */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">AI Summaries</span>
                  <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">{stats.aiSummaries}</div>
                <div className="text-[11px] text-amber-400/80 mt-1">NLP summaries built</div>
              </div>

              {/* 7. SOAP Reports */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">SOAP Reports</span>
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <FileSignature className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">{stats.soapReports}</div>
                <div className="text-[11px] text-emerald-400/80 mt-1">Structured notes</div>
              </div>

              {/* 8. Active Alerts */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">System Alerts</span>
                  <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg">
                    <Bell className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">{stats.unreadAlerts}</div>
                <div className="text-[11px] text-rose-400/80 mt-1">Pending action items</div>
              </div>
            </div>

            {/* Recent Audit Activities Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-purple-400" />
                  <h2 className="text-base font-bold text-slate-200">Recent System Audit Trails</h2>
                </div>
                <Link
                  to="/admin/audit-logs"
                  className="text-xs text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1"
                >
                  Full Audit Log <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Entity</th>
                      <th className="py-3 px-4">Entity ID</th>
                      <th className="py-3 px-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {recentLogs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-500">
                          No audit logs recorded yet.
                        </td>
                      </tr>
                    ) : (
                      recentLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-800/40 transition">
                          <td className="py-3 px-4 font-semibold text-slate-200">
                            {log.user?.name || 'System'}
                            <span className="block text-[10px] text-slate-500 font-normal">{log.user?.email}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/20">
                              {log.action}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-300">{log.entity}</td>
                          <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                            {log.entityId ? log.entityId.slice(0, 8) + '...' : '-'}
                          </td>
                          <td className="py-3 px-4 text-slate-400">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
};
