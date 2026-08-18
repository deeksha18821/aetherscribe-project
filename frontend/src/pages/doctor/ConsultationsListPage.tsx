import React, { useState, useEffect, useCallback } from 'react';
import { consultationService } from '../../services/consultation.service';
import { Consultation } from '../../types/consultation';
import { Header } from '../../components/layout/Header';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  Plus,
  Filter,
  Eye,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Mic,
  FileSignature,
  Clock,
} from 'lucide-react';

export const ConsultationsListPage: React.FC = () => {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [inputTypeFilter, setInputTypeFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalConsultations, setTotalConsultations] = useState<number>(0);

  const fetchConsultations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await consultationService.getConsultations({
        search,
        status: statusFilter || undefined,
        inputType: inputTypeFilter || undefined,
        page,
        limit: 10,
      });
      setConsultations(data.consultations);
      setTotalPages(data.pagination.totalPages);
      setTotalConsultations(data.pagination.total);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch consultations directory');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, inputTypeFilter, page]);

  useEffect(() => {
    fetchConsultations();
  }, [fetchConsultations]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <FileText className="w-6 h-6 text-sky-400" />
              Clinical Consultations Encounter Directory
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Total authorized encounters: <span className="text-sky-300 font-semibold">{totalConsultations}</span>
            </p>
          </div>

          <Link
            to="/doctor/consultations/new"
            className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-sky-600/25 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> Start New Consultation
          </Link>
        </div>

        {/* Toolbar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search patient name, code, clinical text..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <Filter className="w-4 h-4" />
              <span>Filters:</span>
            </div>

            <select
              value={inputTypeFilter}
              onChange={(e) => {
                setInputTypeFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="">All Entry Modes</option>
              <option value="TEXT">Text</option>
              <option value="VOICE">Voice</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="COMPLETED">Completed</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
        </div>

        {/* Consultations List Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-sky-400" />
              <p className="text-sm font-medium">Loading clinical consultations...</p>
            </div>
          ) : error ? (
            <div className="p-8 bg-rose-500/10 text-rose-300 text-center flex items-center justify-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-400" />
              <span>{error}</span>
            </div>
          ) : consultations.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-3">
              <FileText className="w-12 h-12 mx-auto text-slate-600" />
              <h3 className="text-lg font-semibold text-slate-200">No Consultations Found</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                No clinical consultation records match your filter. Click "Start New Consultation" to document an encounter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/60 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4">Encounter Date</th>
                    <th className="px-6 py-4">Patient Details</th>
                    <th className="px-6 py-4">Attending Doctor</th>
                    <th className="px-6 py-4">Mode</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {consultations.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/40 transition">
                      <td className="px-6 py-4 text-xs whitespace-nowrap text-slate-300">
                        <div className="flex items-center gap-1.5 font-medium">
                          <Clock className="w-3.5 h-3.5 text-sky-400" />
                          {new Date(c.consultationDate).toLocaleDateString()}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {new Date(c.consultationDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-100">
                          {c.patient?.name || 'Unknown Patient'}
                        </div>
                        <div className="text-xs text-sky-400 font-mono">
                          {c.patient?.patientCode}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-300 whitespace-nowrap">
                        {c.doctor?.name || 'Dr. Eleanor Vance'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-300 border border-sky-500/20">
                          {c.inputType === 'VOICE' ? <Mic className="w-3 h-3 text-teal-400" /> : <FileSignature className="w-3 h-3" />}
                          {c.inputType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {c.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <Link
                          to={`/doctor/consultations/${c.id}`}
                          aria-label={`View clinical notes for patient ${c.patient?.name || 'Unknown'} on ${new Date(c.consultationDate).toLocaleDateString()}`}
                          className="inline-flex items-center space-x-1 text-xs font-semibold text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 px-3 py-1.5 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Notes</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && consultations.length > 0 && (
            <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Page <span className="font-semibold text-slate-200">{page}</span> of{' '}
                <span className="font-semibold text-slate-200">{totalPages}</span>
              </span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  aria-label="Previous page"
                  className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  aria-label="Next page"
                  className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition focus:outline-none focus:ring-2 focus:ring-sky-500/40"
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
