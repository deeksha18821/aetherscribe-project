import React, { useState, useEffect, useCallback } from 'react';
import { patientService } from '../../services/patient.service';
import { Patient, CreatePatientInput } from '../../types/patient';
import { Header } from '../../components/layout/Header';
import { PatientFormModal } from '../../components/patients/PatientFormModal';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { useToast } from '../../context/ToastContext';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Plus,
  Filter,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Droplet,
  AlertTriangle,
} from 'lucide-react';

export const PatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState<string>('');
  const [genderFilter, setGenderFilter] = useState<string>('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalPatients, setTotalPatients] = useState<number>(0);

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const { showToast } = useToast();

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await patientService.getPatients({
        search,
        gender: genderFilter || undefined,
        bloodGroup: bloodGroupFilter || undefined,
        page,
        limit: 10,
      });
      setPatients(data.patients);
      setTotalPages(data.pagination.totalPages);
      setTotalPatients(data.pagination.total);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch patients list');
    } finally {
      setLoading(false);
    }
  }, [search, genderFilter, bloodGroupFilter, page]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  // Submit Handler (Create or Update)
  const handleSavePatient = async (formData: CreatePatientInput) => {
    setIsSubmitting(true);
    try {
      if (editingPatient) {
        await patientService.updatePatient(editingPatient.id, formData);
        showToast(`Patient ${editingPatient.patientCode} updated successfully`, 'success');
      } else {
        const newPatient = await patientService.createPatient(formData);
        showToast(`Patient ${newPatient.patientCode} registered successfully`, 'success');
      }
      setIsFormModalOpen(false);
      setEditingPatient(null);
      fetchPatients();
    } catch (err: any) {
      showToast(err.message || 'Failed to save patient record', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Handler
  const handleDeletePatient = async () => {
    if (!deletingPatient) return;
    setIsDeleting(true);
    try {
      await patientService.deletePatient(deletingPatient.id);
      showToast(`Patient record ${deletingPatient.patientCode} deleted`, 'info');
      setDeletingPatient(null);
      fetchPatients();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete patient record', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-sky-400" />
              Patient Records Management
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Total registered patients: <span className="text-sky-300 font-semibold">{totalPatients}</span>
            </p>
          </div>

          <button
            onClick={() => {
              setEditingPatient(null);
              setIsFormModalOpen(true);
            }}
            className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-sky-600/25 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> Register New Patient
          </button>
        </div>

        {/* Search & Filter Toolbar */}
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
              placeholder="Search patient name, code, phone..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <Filter className="w-4 h-4" />
              <span>Filters:</span>
            </div>

            <select
              value={genderFilter}
              onChange={(e) => {
                setGenderFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <select
              value={bloodGroupFilter}
              onChange={(e) => {
                setBloodGroupFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="">All Blood Groups</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>
          </div>
        </div>

        {/* Patient Table Area */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-sky-400" />
              <p className="text-sm font-medium">Loading clinical patient directory...</p>
            </div>
          ) : error ? (
            <div className="p-8 bg-rose-500/10 text-rose-300 text-center flex items-center justify-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-400" />
              <span>{error}</span>
            </div>
          ) : patients.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-3">
              <Users className="w-12 h-12 mx-auto text-slate-600" />
              <h3 className="text-lg font-semibold text-slate-200">No Patient Records Found</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                No patients match your search criteria. Click "Register New Patient" to add a record.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/60 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4">Patient Code</th>
                    <th className="px-6 py-4">Full Name</th>
                    <th className="px-6 py-4">Demographics</th>
                    <th className="px-6 py-4">Contact Info</th>
                    <th className="px-6 py-4">Allergies</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {patients.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition">
                      <td className="px-6 py-4 font-mono font-semibold text-sky-400 whitespace-nowrap">
                        {p.patientCode}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-100">
                        <Link to={`/doctor/patients/${p.id}`} className="hover:underline hover:text-sky-300">
                          {p.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-300 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span>{p.age} yrs</span>
                          <span>•</span>
                          <span>{p.gender}</span>
                          {p.bloodGroup && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-300 border border-rose-500/20">
                              <Droplet className="w-3 h-3 mr-1" />
                              {p.bloodGroup}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">
                        <div>{p.phone || 'N/A'}</div>
                        <div className="text-[11px] text-slate-500">{p.email || 'No email'}</div>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate text-xs">
                        {p.allergies ? (
                          <span className="inline-flex items-center gap-1 text-rose-300 bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20">
                            <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                            {p.allergies}
                          </span>
                        ) : (
                          <span className="text-slate-500">None reported</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            to={`/doctor/patients/${p.id}`}
                            title="View Patient Details"
                            aria-label={`View clinical details for patient ${p.name}`}
                            className="p-2 text-slate-400 hover:text-sky-400 hover:bg-slate-800 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => {
                              setEditingPatient(p);
                              setIsFormModalOpen(true);
                            }}
                            title="Edit Record"
                            aria-label={`Edit clinical profile for patient ${p.name}`}
                            className="p-2 text-slate-400 hover:text-teal-400 hover:bg-slate-800 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingPatient(p)}
                            title="Delete Patient Record"
                            aria-label={`Delete patient record for ${p.name}`}
                            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {!loading && patients.length > 0 && (
            <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Page <span className="font-semibold text-slate-200">{page}</span> of{' '}
                <span className="font-semibold text-slate-200">{totalPages}</span>
              </span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Patient Form Modal (Create / Edit) */}
      <PatientFormModal
        isOpen={isFormModalOpen}
        patientToEdit={editingPatient}
        isLoading={isSubmitting}
        onSubmit={handleSavePatient}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingPatient(null);
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deletingPatient}
        title="Delete Patient Record"
        message={`Are you sure you want to permanently delete record ${deletingPatient?.patientCode} (${deletingPatient?.name})? This action cannot be undone.`}
        confirmText="Delete Record"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleDeletePatient}
        onClose={() => setDeletingPatient(null)}
      />
    </div>
  );
};
