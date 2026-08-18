import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { consultationService } from '../../services/consultation.service';
import { aiService, ClinicalEntities, SOAPResponseData, SummarizeResponseData } from '../../services/ai.service';
import { Consultation } from '../../types/consultation';
import { Header } from '../../components/layout/Header';
import { useToast } from '../../context/ToastContext';
import {
  FileText,
  User,
  Mic,
  FileSignature,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  Edit3,
  CheckCircle2,
  Sparkles,
  Save,
  Activity,
  Stethoscope,
  Pill,
  Syringe,
  Eye,
  RefreshCw,
} from 'lucide-react';

export const ConsultationDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Edit Mode for Raw Notes
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedText, setEditedText] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  // AI Processing State
  const [isAiProcessing, setIsAiProcessing] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  
  // AI Outputs
  const [summaryData, setSummaryData] = useState<SummarizeResponseData | null>(null);
  const [soapData, setSoapData] = useState<SOAPResponseData | null>(null);

  // Editable SOAP State
  const [isEditingSoap, setIsEditingSoap] = useState<boolean>(false);
  const [soapInput, setSoapInput] = useState({
    subjective: '',
    objective: '',
    assessment: '',
    plan: '',
  });

  const { showToast } = useToast();

  useEffect(() => {
    const fetchConsultation = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await consultationService.getConsultationById(id);
        setConsultation(data);
        setEditedText(data.rawText || data.transcript || '');

        // Pre-fill existing AI summary or SOAP if saved in DB
        if (data.clinicalSummary) {
          const entitiesParsed: ClinicalEntities = typeof data.clinicalSummary.entities === 'string'
            ? JSON.parse(data.clinicalSummary.entities)
            : data.clinicalSummary.entities || { symptoms: [], diagnoses: [], medications: [], procedures: [], observations: [] };
          
          setSummaryData({
            summary: data.clinicalSummary.summary,
            entities: entitiesParsed,
            disclaimer: "AI-generated documentation is for assistance only and must be reviewed by a qualified healthcare professional.",
          });
        }

        if (data.soapReport) {
          const soap: SOAPResponseData = {
            subjective: data.soapReport.subjective,
            objective: data.soapReport.objective,
            assessment: data.soapReport.assessment,
            plan: data.soapReport.plan,
            disclaimer: "AI-generated SOAP report is for assistance only and must be reviewed by a qualified healthcare professional.",
          };
          setSoapData(soap);
          setSoapInput(soap);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch consultation details');
      } finally {
        setLoading(false);
      }
    };

    fetchConsultation();
  }, [id]);

  const handleUpdateRawNotes = async () => {
    if (!id || !consultation) return;
    setIsUpdating(true);
    try {
      const updated = await consultationService.updateConsultation(id, {
        rawText: editedText,
      });
      setConsultation(updated);
      setIsEditing(false);
      showToast('Consultation notes updated successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update consultation notes', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleProcessWithAI = async () => {
    if (!id || !consultation) return;
    setIsAiProcessing(true);
    setAiError(null);
    try {
      showToast('Processing clinical text with AI engine...', 'info');
      
      const textToUse = editedText || consultation.rawText || consultation.transcript || '';
      
      // Parallel AI requests for Summary + Entities and SOAP Generation
      const [sumRes, soapRes] = await Promise.all([
        aiService.summarize(id, textToUse),
        aiService.generateSoap(id, textToUse),
      ]);

      setSummaryData(sumRes);
      setSoapData(soapRes);
      setSoapInput(soapRes);

      showToast('AI Clinical Summary and SOAP Report generated and saved!', 'success');
    } catch (err: any) {
      const msg = err.message || 'AI processing failed';
      setAiError(msg);
      showToast(msg, 'error');
    } finally {
      setIsAiProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Navigation Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center space-x-2 text-sm text-slate-400 hover:text-sky-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Directory</span>
          </button>

          {consultation?.patient && (
            <Link
              to={`/doctor/patients/${consultation.patient.id}`}
              className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1.5 bg-sky-500/10 border border-sky-500/20 px-3 py-1 rounded-full"
            >
              <User className="w-3.5 h-3.5" /> View Patient Chart ({consultation.patient.patientCode})
            </Link>
          )}
        </div>

        {loading ? (
          <div className="p-16 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-sky-400" />
            <p className="text-sm font-medium">Loading clinical encounter notes...</p>
          </div>
        ) : error || !consultation ? (
          <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center text-rose-300 space-y-3">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
            <h3 className="text-lg font-semibold text-slate-100">Access Restricted or Record Not Found</h3>
            <p className="text-sm text-slate-400">{error || 'Unable to display consultation details.'}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950/40 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-300 border border-sky-500/20 flex items-center gap-1.5">
                      {consultation.inputType === 'VOICE' ? <Mic className="w-3.5 h-3.5 text-teal-400" /> : <FileSignature className="w-3.5 h-3.5" />}
                      Mode: {consultation.inputType}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Status: {consultation.status}
                    </span>
                  </div>

                  <h1 className="text-2xl font-bold text-slate-100">
                    Encounter: {consultation.patient?.name || 'Patient'}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span>Patient Code: <strong className="text-slate-200">{consultation.patient?.patientCode}</strong></span>
                    <span>•</span>
                    <span>Date: <strong className="text-slate-200">{new Date(consultation.consultationDate).toLocaleString()}</strong></span>
                    <span>•</span>
                    <span>Physician: <strong className="text-slate-200">{consultation.doctor?.name} ({consultation.doctor?.specialty || 'Doctor'})</strong></span>
                  </div>
                </div>

                {/* Primary Action Button: Process with AI */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleProcessWithAI}
                    disabled={isAiProcessing}
                    className="px-5 py-3 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white font-semibold text-sm rounded-xl transition shadow-lg shadow-sky-600/25 flex items-center gap-2.5 disabled:opacity-50"
                  >
                    {isAiProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Processing AI Pipeline...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-300" /> Process with AI Engine
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* AI Error Alert with Retry */}
            {aiError && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-center justify-between text-rose-300 text-sm">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                  <span>{aiError}</span>
                </div>
                <button
                  onClick={handleProcessWithAI}
                  className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-200 rounded-lg text-xs font-semibold transition flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Retry Processing
                </button>
              </div>
            )}

            {/* AI Safety Disclaimer */}
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-200">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-amber-300">Mandatory Healthcare AI Disclaimer:</span>
                <p className="mt-0.5">
                  AI-generated documentation is for assistance only and must be reviewed and validated by a qualified healthcare professional before final clinical submission.
                </p>
              </div>
            </div>

            {/* Section 1: Clinical Notes & Narrative */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-sky-400" />
                  Source Clinical Notes
                </h3>

                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Notes
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-3">
                  <textarea
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    rows={8}
                    className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono text-sm leading-relaxed focus:ring-2 focus:ring-sky-500 focus:outline-none resize-y"
                  />
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-3.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleUpdateRawNotes}
                      disabled={isUpdating}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                      Save Notes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 text-slate-200 text-sm font-mono leading-relaxed whitespace-pre-line">
                  {consultation.rawText || consultation.transcript || (
                    <span className="text-slate-500 italic">No raw clinical notes recorded.</span>
                  )}
                </div>
              )}
            </div>

            {/* Section 2: AI Clinical Summary & Entity Extraction */}
            {summaryData && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 animate-fadeIn">
                <div className="pb-3 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    AI Medical Summary
                  </h3>
                  <span className="text-[11px] text-teal-400 font-mono bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
                    NLP Analysis Complete
                  </span>
                </div>

                {/* Summary Text Box */}
                <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 text-slate-200 text-sm leading-relaxed">
                  {summaryData.summary}
                </div>

                {/* Extracted Medical Entities Grid */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-sky-400" /> Extracted Clinical Entities
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Symptoms */}
                    <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5">
                      <div className="text-xs font-semibold text-rose-400 mb-2 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" /> Symptoms / Complaints
                      </div>
                      {summaryData.entities.symptoms.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {summaryData.entities.symptoms.map((s, idx) => (
                            <span key={idx} className="px-2 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-lg font-medium">
                              {s}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">None detected</span>
                      )}
                    </div>

                    {/* Diagnoses */}
                    <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5">
                      <div className="text-xs font-semibold text-purple-400 mb-2 flex items-center gap-1.5">
                        <Stethoscope className="w-3.5 h-3.5" /> Diagnoses / Conditions
                      </div>
                      {summaryData.entities.diagnoses.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {summaryData.entities.diagnoses.map((d, idx) => (
                            <span key={idx} className="px-2 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs rounded-lg font-medium">
                              {d}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">None detected</span>
                      )}
                    </div>

                    {/* Medications */}
                    <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5">
                      <div className="text-xs font-semibold text-teal-400 mb-2 flex items-center gap-1.5">
                        <Pill className="w-3.5 h-3.5" /> Medications
                      </div>
                      {summaryData.entities.medications.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {summaryData.entities.medications.map((m, idx) => (
                            <span key={idx} className="px-2 py-1 bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs rounded-lg font-medium">
                              {m}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">None detected</span>
                      )}
                    </div>

                    {/* Procedures */}
                    <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5">
                      <div className="text-xs font-semibold text-sky-400 mb-2 flex items-center gap-1.5">
                        <Syringe className="w-3.5 h-3.5" /> Procedures / Orders
                      </div>
                      {summaryData.entities.procedures.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {summaryData.entities.procedures.map((p, idx) => (
                            <span key={idx} className="px-2 py-1 bg-sky-500/10 border border-sky-500/20 text-sky-300 text-xs rounded-lg font-medium">
                              {p}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">None detected</span>
                      )}
                    </div>

                    {/* Observations */}
                    <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 sm:col-span-2">
                      <div className="text-xs font-semibold text-emerald-400 mb-2 flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" /> Vitals & Clinical Observations
                      </div>
                      {summaryData.entities.observations.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {summaryData.entities.observations.map((o, idx) => (
                            <span key={idx} className="px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs rounded-lg font-medium">
                              {o}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">None detected</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Section 3: Structured SOAP Report */}
            {soapData && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 animate-fadeIn">
                <div className="pb-3 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                    <FileSignature className="w-5 h-5 text-teal-400" />
                    Structured SOAP Report
                  </h3>

                  {!isEditingSoap ? (
                    <button
                      onClick={() => setIsEditingSoap(true)}
                      className="text-xs text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit SOAP Report
                    </button>
                  ) : (
                    <span className="text-xs text-amber-400 font-semibold">Editing SOAP Report</span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Subjective */}
                  <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                      S — Subjective (Patient Complaints & History)
                    </div>
                    {isEditingSoap ? (
                      <textarea
                        value={soapInput.subjective}
                        onChange={(e) => setSoapInput({ ...soapInput, subjective: e.target.value })}
                        rows={4}
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-2 focus:ring-sky-500 focus:outline-none"
                      />
                    ) : (
                      <p className="text-xs text-slate-300 leading-relaxed">{soapData.subjective}</p>
                    )}
                  </div>

                  {/* Objective */}
                  <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                      O — Objective (Physical Exam & Lab Data)
                    </div>
                    {isEditingSoap ? (
                      <textarea
                        value={soapInput.objective}
                        onChange={(e) => setSoapInput({ ...soapInput, objective: e.target.value })}
                        rows={4}
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    ) : (
                      <p className="text-xs text-slate-300 leading-relaxed">{soapData.objective}</p>
                    )}
                  </div>

                  {/* Assessment */}
                  <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-bold text-purple-400 uppercase tracking-wider">
                      A — Assessment (Diagnosis & Impressions)
                    </div>
                    {isEditingSoap ? (
                      <textarea
                        value={soapInput.assessment}
                        onChange={(e) => setSoapInput({ ...soapInput, assessment: e.target.value })}
                        rows={4}
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                      />
                    ) : (
                      <p className="text-xs text-slate-300 leading-relaxed">{soapData.assessment}</p>
                    )}
                  </div>

                  {/* Plan */}
                  <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      P — Plan (Treatment, Prescriptions & Follow-up)
                    </div>
                    {isEditingSoap ? (
                      <textarea
                        value={soapInput.plan}
                        onChange={(e) => setSoapInput({ ...soapInput, plan: e.target.value })}
                        rows={4}
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    ) : (
                      <p className="text-xs text-slate-300 leading-relaxed">{soapData.plan}</p>
                    )}
                  </div>
                </div>

                {isEditingSoap && (
                  <div className="flex justify-end space-x-3 pt-2">
                    <button
                      onClick={() => setIsEditingSoap(false)}
                      className="px-3.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={async () => {
                        if (!id) return;
                        try {
                          const updated = await aiService.updateSoap(id, soapInput);
                          setSoapData(updated);
                          setIsEditingSoap(false);
                          showToast('SOAP report revisions persisted in database!', 'success');
                        } catch (err: any) {
                          showToast(err.message || 'Failed to update SOAP report', 'error');
                        }
                      }}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg transition shadow-md shadow-teal-600/25 flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" /> Save SOAP Edits
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
