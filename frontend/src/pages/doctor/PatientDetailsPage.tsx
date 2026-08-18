import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { patientService } from '../../services/patient.service';
import { Patient } from '../../types/patient';
import { Header } from '../../components/layout/Header';
import {
  User,
  Phone,
  Mail,
  Droplet,
  AlertTriangle,
  FileText,
  ArrowLeft,
  Loader2,
  Plus,
  Activity,
  Clock,
} from 'lucide-react';

export const PatientDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await patientService.getPatientById(id);
        setPatient(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load patient record details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Back Link & Page Title */}
        <div className="flex items-center justify-between">
          <Link
            to="/doctor/patients"
            className="inline-flex items-center space-x-2 text-sm text-slate-400 hover:text-sky-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Patients Directory</span>
          </Link>

          {patient && (
            <Link
              to={`/doctor/consultations/new?patientId=${patient.id}`}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold rounded-xl transition shadow-lg shadow-sky-600/25 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Start New Consultation
            </Link>
          )}
        </div>

        {loading ? (
          <div className="p-16 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-sky-400" />
            <p className="text-sm font-medium">Fetching patient medical record...</p>
          </div>
        ) : error || !patient ? (
          <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center text-rose-300">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-100 mb-1">Patient Not Found</h3>
            <p className="text-sm text-slate-400 mb-4">{error || 'Requested patient record does not exist.'}</p>
            <button
              onClick={() => navigate('/doctor/patients')}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-sm font-medium transition"
            >
              Return to Patients List
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Patient Demographic Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950/40 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                    <User className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-3">
                      <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">{patient.name}</h1>
                      <span className="font-mono text-sm px-2.5 py-0.5 rounded-lg bg-sky-500/10 text-sky-300 border border-sky-500/20 font-semibold">
                        {patient.patientCode}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400 mt-2">
                      <span>Age: <strong className="text-slate-200">{patient.age} yrs</strong></span>
                      <span>•</span>
                      <span>Gender: <strong className="text-slate-200">{patient.gender}</strong></span>
                      <span>•</span>
                      <span>DOB: <strong className="text-slate-200">{new Date(patient.dateOfBirth).toLocaleDateString()}</strong></span>
                      {patient.bloodGroup && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-rose-500/10 text-rose-300 border border-rose-500/20">
                          <Droplet className="w-3.5 h-3.5 mr-1" />
                          Blood: {patient.bloodGroup}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col text-xs text-slate-400 space-y-2 border-t sm:border-t-0 sm:border-l border-slate-800 pt-4 sm:pt-0 sm:pl-6">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-sky-400" />
                    <span>{patient.phone || 'No phone recorded'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-sky-400" />
                    <span>{patient.email || 'No email recorded'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <Clock className="w-4 h-4" />
                    <span>Registered: {new Date(patient.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Medical Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Allergies Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
                <h3 className="text-base font-semibold text-slate-200 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                  Known Allergies & Sensitivity Alerts
                </h3>
                {patient.allergies ? (
                  <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-rose-200 text-sm font-medium">
                    {patient.allergies}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 italic">No drug or environmental allergies reported for this patient.</p>
                )}
              </div>

              {/* Medical History Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
                <h3 className="text-base font-semibold text-slate-200 mb-3 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-teal-400" />
                  Past Medical Background & History
                </h3>
                {patient.medicalHistory ? (
                  <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                    {patient.medicalHistory}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 italic">No past medical history recorded.</p>
                )}
              </div>
            </div>

            {/* Consultation History Section */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-sky-400" />
                  Clinical Consultation Timeline
                </h3>
              </div>

              {patient.consultations && patient.consultations.length > 0 ? (
                <div className="space-y-3">
                  {patient.consultations.map((c: any) => (
                    <div key={c.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold text-slate-200">
                          Consultation Encounter ({c.inputType})
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Date: {new Date(c.consultationDate).toLocaleString()}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {c.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-950/60 border border-slate-800/60 rounded-xl text-slate-400 space-y-2">
                  <p className="text-sm">No recorded clinical consultations yet for this patient.</p>
                  <Link
                    to={`/doctor/consultations/new?patientId=${patient.id}`}
                    className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 font-semibold underline mt-2"
                  >
                    <Plus className="w-3.5 h-3.5" /> Start first consultation
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
