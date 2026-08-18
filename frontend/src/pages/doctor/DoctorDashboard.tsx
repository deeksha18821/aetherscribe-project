import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/layout/Header';
import { dashboardService } from '../../services/dashboard.service';
import { alertService } from '../../services/alert.service';
import { DashboardStats, DashboardAnalytics } from '../../types/dashboard';
import { AlertItem } from '../../types/alert';
import {
  Users,
  Calendar,
  FileText,
  Sparkles,
  FileSignature,
  Bell,
  Activity,
  Plus,
  Loader2,
  TrendingUp,
  PieChart as PieIcon,
  Stethoscope,
  Pill,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  CheckCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

const STATUS_COLORS = {
  COMPLETED: '#10b981', // emerald
  DRAFT: '#f59e0b', // amber
  ARCHIVED: '#64748b', // slate
};

const INPUT_COLORS = {
  TEXT: '#0284c7', // sky
  VOICE: '#0d9488', // teal
};

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [days, setDays] = useState<number>(7);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, alertsData] = await Promise.all([
        dashboardService.getStats(),
        alertService.getAlerts(false, 5),
      ]);
      setStats(statsData);
      setAlerts(alertsData.alerts);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalyticsData = async (selectedDays: number) => {
    setLoadingAnalytics(true);
    try {
      const analyticsData = await dashboardService.getAnalytics(selectedDays);
      setAnalytics(analyticsData);
    } catch (err: any) {
      console.error('Failed to load analytics', err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    fetchAnalyticsData(days);
  }, [days]);

  const handleMarkAlertAsRead = async (alertId: string) => {
    try {
      await alertService.markAsRead(alertId);
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, isRead: true } : a))
      );
      if (stats) {
        setStats({ ...stats, unreadAlerts: Math.max(0, stats.unreadAlerts - 1) });
      }
    } catch (err) {
      // Ignored
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950/50 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 text-xs font-semibold mb-3 border border-sky-500/20">
              <Activity className="w-3.5 h-3.5" />
              <span>Attending Physician Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome back, {user?.name || 'Doctor'}
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              Real-time clinical encounter metrics, automated patient summaries, and healthcare documentation analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/doctor/consultations/new"
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-sky-600/25"
            >
              <Plus className="w-4 h-4" />
              <span>New Consultation</span>
            </Link>
            <Link
              to="/doctor/patients"
              className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-xl text-sm font-medium transition border border-slate-700"
            >
              <Users className="w-4 h-4" />
              <span>Patient Directory</span>
            </Link>
          </div>
        </div>

        {/* Loading / Error States */}
        {loading ? (
          <div className="p-16 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-sky-400" />
            <p className="text-sm font-medium">Aggregating clinical metrics from database...</p>
          </div>
        ) : error ? (
          <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center text-rose-300 space-y-3">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
            <h3 className="text-lg font-semibold text-slate-100">Analytics Service Error</h3>
            <p className="text-sm text-slate-400">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        ) : stats ? (
          <>
            {/* 6 Key Performance Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {/* 1. Total Patients */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Patients</span>
                  <div className="p-2 bg-sky-500/10 text-sky-400 rounded-lg">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-white">{stats.totalPatients}</div>
                <div className="text-[11px] text-slate-500 mt-1">Total registered charts</div>
              </div>

              {/* 2. Today's Consultations */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Today</span>
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-white">{stats.todaysConsultations}</div>
                <div className="text-[11px] text-emerald-400/80 mt-1">Encounters today</div>
              </div>

              {/* 3. Total Consultations */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Encounters</span>
                  <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
                    <FileText className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-white">{stats.totalConsultations}</div>
                <div className="text-[11px] text-slate-500 mt-1">Total clinical records</div>
              </div>

              {/* 4. AI Summaries */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Summaries</span>
                  <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-white">{stats.aiSummaries}</div>
                <div className="text-[11px] text-amber-400/80 mt-1">AI summaries built</div>
              </div>

              {/* 5. SOAP Reports */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">SOAP Notes</span>
                  <div className="p-2 bg-teal-500/10 text-teal-400 rounded-lg">
                    <FileSignature className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-white">{stats.soapReports}</div>
                <div className="text-[11px] text-teal-400/80 mt-1">Structured notes</div>
              </div>

              {/* 6. Unread Alerts */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Alerts</span>
                  <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg">
                    <Bell className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-white">{stats.unreadAlerts}</div>
                <div className="text-[11px] text-rose-400/80 mt-1">Unread action items</div>
              </div>
            </div>

            {/* Time Filter Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-2 border-b border-slate-800">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-sky-400" />
                Clinical Analytics Overview
              </h2>

              <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
                {[
                  { value: 7, label: 'Last 7 Days' },
                  { value: 30, label: 'Last 30 Days' },
                  { value: 90, label: 'Last 90 Days' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setDays(option.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      days === option.value
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Analytics Grid */}
            {loadingAnalytics ? (
              <div className="p-12 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-sky-400" />
                <p className="text-xs">Updating charts for {days} day window...</p>
              </div>
            ) : analytics ? (
              <div className="space-y-8">
                {/* Row 1: Consultation Trends + Input Type */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Consultation Trends Chart (2 Columns) */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-sky-400" /> Consultation Activity Trend
                      </h3>
                      <span className="text-xs text-slate-500">Encounters per day</span>
                    </div>

                    <div className="h-64 w-full">
                      {analytics.consultationTrend.every((t) => t.count === 0) ? (
                        <div className="h-full flex items-center justify-center text-xs text-slate-500 italic">
                          No consultations recorded in selected {days}-day period.
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={analytics.consultationTrend}>
                            <defs>
                              <linearGradient id="consultationColor" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0284c7" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                            <XAxis
                              dataKey="date"
                              stroke="#64748b"
                              tick={{ fontSize: 11 }}
                              tickFormatter={(str) => str.slice(5)}
                            />
                            <YAxis stroke="#64748b" tick={{ fontSize: 11 }} allowDecimals={false} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#0f172a',
                                borderColor: '#334155',
                                borderRadius: '0.75rem',
                                color: '#f8fafc',
                                fontSize: '12px',
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="count"
                              name="Consultations"
                              stroke="#38bdf8"
                              strokeWidth={2}
                              fillOpacity={1}
                              fill="url(#consultationColor)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  {/* Input Method (Text vs Voice) */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <PieIcon className="w-4 h-4 text-teal-400" /> Dictation vs Manual Text
                      </h3>
                    </div>

                    <div className="h-64 w-full flex flex-col items-center justify-center">
                      {analytics.inputTypeDistribution.every((i) => i.count === 0) ? (
                        <div className="text-xs text-slate-500 italic">No entry data available</div>
                      ) : (
                        <>
                          <ResponsiveContainer width="100%" height={180}>
                            <PieChart>
                              <Pie
                                data={analytics.inputTypeDistribution}
                                dataKey="count"
                                nameKey="type"
                                cx="50%"
                                cy="50%"
                                innerRadius={45}
                                outerRadius={70}
                                paddingAngle={5}
                              >
                                {analytics.inputTypeDistribution.map((entry, index) => (
                                  <Cell
                                    key={`cell-${index}`}
                                    fill={INPUT_COLORS[entry.type as keyof typeof INPUT_COLORS] || '#64748b'}
                                  />
                                ))}
                              </Pie>
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: '#0f172a',
                                  borderColor: '#334155',
                                  borderRadius: '0.5rem',
                                  fontSize: '12px',
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>

                          <div className="flex items-center justify-center space-x-6 text-xs mt-2">
                            <div className="flex items-center space-x-2">
                              <span className="w-3 h-3 rounded-full bg-sky-600"></span>
                              <span>Manual Text: {analytics.inputTypeDistribution.find((i) => i.type === 'TEXT')?.count || 0}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="w-3 h-3 rounded-full bg-teal-600"></span>
                              <span>Voice Dictation: {analytics.inputTypeDistribution.find((i) => i.type === 'VOICE')?.count || 0}</span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Row 2: Status Breakdown + Patient Demographics */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Patient Age Demographics */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-400" /> Patient Age Demographics
                      </h3>
                      <span className="text-xs text-slate-500">
                        {analytics.patientDemographics.totalUniquePatients} Unique Patients
                      </span>
                    </div>

                    <div className="h-56 w-full">
                      {analytics.patientDemographics.ageGroups.every((a) => a.count === 0) ? (
                        <div className="h-full flex items-center justify-center text-xs text-slate-500 italic">
                          No patient age data available for selected period.
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analytics.patientDemographics.ageGroups}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                            <XAxis dataKey="group" stroke="#64748b" tick={{ fontSize: 11 }} />
                            <YAxis stroke="#64748b" tick={{ fontSize: 11 }} allowDecimals={false} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#0f172a',
                                borderColor: '#334155',
                                borderRadius: '0.5rem',
                                fontSize: '12px',
                              }}
                            />
                            <Bar dataKey="count" name="Patients" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  {/* Encounter Status Breakdown */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Documentation Status
                    </h3>

                    <div className="space-y-4 pt-2">
                      {analytics.statusDistribution.map((item) => (
                        <div key={item.status} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-300">{item.status}</span>
                            <span className="text-slate-400">{item.count} records</span>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${
                                  analytics.aiReportMetrics.totalConsultations > 0
                                    ? (item.count / analytics.aiReportMetrics.totalConsultations) * 100
                                    : 0
                                }%`,
                                backgroundColor: STATUS_COLORS[item.status as keyof typeof STATUS_COLORS] || '#64748b',
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Row 3: Common Clinical Entities & Recent Alerts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Top Extracted Clinical Entities (2 Columns) */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <Stethoscope className="w-4 h-4 text-sky-400" /> Common Clinical Entities (AI Extracted)
                      </h3>
                      <span className="text-[11px] text-slate-500">Aggregated from structured summaries</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Symptoms */}
                      <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
                        <div className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" /> Top Symptoms
                        </div>
                        {analytics.commonEntities.symptoms.length > 0 ? (
                          <div className="space-y-1.5">
                            {analytics.commonEntities.symptoms.map((s, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs p-1.5 rounded-lg bg-rose-500/5 border border-rose-500/10">
                                <span className="text-rose-300 font-medium">{s.name}</span>
                                <span className="text-[10px] text-slate-400 font-bold bg-slate-900 px-1.5 py-0.5 rounded">{s.count}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-slate-500 italic py-4 text-center">No sufficient data available</div>
                        )}
                      </div>

                      {/* Diagnoses */}
                      <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
                        <div className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5" /> Top Diagnoses
                        </div>
                        {analytics.commonEntities.diagnoses.length > 0 ? (
                          <div className="space-y-1.5">
                            {analytics.commonEntities.diagnoses.map((d, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs p-1.5 rounded-lg bg-purple-500/5 border border-purple-500/10">
                                <span className="text-purple-300 font-medium">{d.name}</span>
                                <span className="text-[10px] text-slate-400 font-bold bg-slate-900 px-1.5 py-0.5 rounded">{d.count}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-slate-500 italic py-4 text-center">No sufficient data available</div>
                        )}
                      </div>

                      {/* Medications */}
                      <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
                        <div className="text-xs font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Pill className="w-3.5 h-3.5" /> Top Prescriptions
                        </div>
                        {analytics.commonEntities.medications.length > 0 ? (
                          <div className="space-y-1.5">
                            {analytics.commonEntities.medications.map((m, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs p-1.5 rounded-lg bg-teal-500/5 border border-teal-500/10">
                                <span className="text-teal-300 font-medium">{m.name}</span>
                                <span className="text-[10px] text-slate-400 font-bold bg-slate-900 px-1.5 py-0.5 rounded">{m.count}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-slate-500 italic py-4 text-center">No sufficient data available</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Recent Alerts Drawer */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                          <Bell className="w-4 h-4 text-rose-400" /> Recent Alerts
                        </h3>
                        <span className="text-xs text-rose-400 font-semibold">{stats.unreadAlerts} Unread</span>
                      </div>

                      <div className="divide-y divide-slate-800/60 mt-2">
                        {alerts.length === 0 ? (
                          <div className="text-xs text-slate-500 italic text-center py-8">
                            No active clinical alerts.
                          </div>
                        ) : (
                          alerts.slice(0, 4).map((alert) => (
                            <div key={alert.id} className="py-3 flex items-start justify-between gap-2">
                              <div className="space-y-1 text-xs">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`w-2 h-2 rounded-full ${
                                      alert.severity === 'HIGH' || alert.severity === 'CRITICAL'
                                        ? 'bg-rose-400'
                                        : alert.severity === 'MEDIUM'
                                        ? 'bg-amber-400'
                                        : 'bg-sky-400'
                                    }`}
                                  ></span>
                                  <span className="font-semibold text-slate-200">{alert.type}</span>
                                  <span className="text-[10px] text-slate-500">
                                    {new Date(alert.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <p className="text-slate-300 leading-snug">{alert.message}</p>
                              </div>

                              {!alert.isRead && (
                                <button
                                  onClick={() => handleMarkAlertAsRead(alert.id)}
                                  title="Mark as read"
                                  className="text-slate-400 hover:text-sky-400 text-xs p-1"
                                >
                                  <CheckCheck className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <Link
                      to="/doctor/consultations"
                      className="block text-center text-xs text-sky-400 hover:text-sky-300 font-semibold pt-2 border-t border-slate-800"
                    >
                      View All Encounters →
                    </Link>
                  </div>
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </main>
    </div>
  );
};
