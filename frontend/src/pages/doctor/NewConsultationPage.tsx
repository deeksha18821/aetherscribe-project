import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { patientService } from '../../services/patient.service';
import { consultationService } from '../../services/consultation.service';
import { aiService } from '../../services/ai.service';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { Patient } from '../../types/patient';
import { InputType, ConsultationStatus } from '../../types/consultation';
import { Header } from '../../components/layout/Header';
import { useToast } from '../../context/ToastContext';
import {
  FileText,
  User,
  Mic,
  FileSignature,
  Save,
  ArrowLeft,
  Loader2,
  Sparkles,
  Square,
  RefreshCw,
  AlertTriangle,
  Globe,
} from 'lucide-react';

export const NewConsultationPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPatientId = searchParams.get('patientId');

  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(preselectedPatientId || '');
  const [inputType, setInputType] = useState<InputType>('TEXT');
  const [rawText, setRawText] = useState<string>('');
  const [status, setStatus] = useState<ConsultationStatus>('COMPLETED');

  const [loadingPatients, setLoadingPatients] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const { showToast } = useToast();

  // Audio Recorder Hook
  const {
    state: voiceState,
    recordingTimeSec,
    transcript,
    setTranscript,
    error: voiceError,
    selectedLanguage,
    setSelectedLanguage,
    startRecording,
    stopRecording,
    resetRecorder,
    formatTime,
  } = useAudioRecorder();

  useEffect(() => {
    const loadPatients = async () => {
      try {
        const data = await patientService.getPatients({ limit: 100 });
        setPatients(data.patients);
        if (!selectedPatientId && data.patients.length > 0) {
          setSelectedPatientId(data.patients[0].id);
        }
      } catch (err: any) {
        showToast('Failed to load patients list for selection', 'error');
      } finally {
        setLoadingPatients(false);
      }
    };

    loadPatients();
  }, [showToast, selectedPatientId]);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  const handleInsertTemplate = () => {
    const template = `CHIEF COMPLAINT:\n- \n\nHISTORY OF PRESENT ILLNESS:\n- \n\nPHYSICAL EXAMINATION:\n- Vital signs: BP / , HR bpm, Temp °C, SpO2 %\n- General: Patient in no acute distress\n- Lungs: Clear to auscultation bilaterally\n- Cardiovascular: Regular rate and rhythm, no murmurs\n\nASSESSMENT & DIAGNOSIS:\n- \n\nTREATMENT PLAN:\n- `;
    setRawText((prev) => (prev ? `${prev}\n\n${template}` : template));
  };

  const handleSave = async (processWithAi: boolean = false) => {
    if (!selectedPatientId) {
      showToast('Please select a patient for this consultation', 'error');
      return;
    }

    const clinicalContent = inputType === 'VOICE' ? transcript : rawText;

    if (!clinicalContent.trim()) {
      showToast(
        inputType === 'VOICE'
          ? 'Please record audio or edit transcript before saving'
          : 'Please enter clinical notes before saving',
        'error'
      );
      return;
    }

    setIsSaving(true);
    try {
      // 1. Create Consultation
      const consultation = await consultationService.createConsultation({
        patientId: selectedPatientId,
        inputType,
        rawText: clinicalContent,
        transcript: inputType === 'VOICE' ? clinicalContent : undefined,
        status,
      });

      // 2. Optionally trigger Phase 5 AI Processing immediately
      if (processWithAi) {
        showToast('Consultation saved! Executing AI processing...', 'info');
        await Promise.all([
          aiService.summarize(consultation.id, clinicalContent),
          aiService.generateSoap(consultation.id, clinicalContent),
        ]);
        showToast('AI Clinical Summary and SOAP report generated!', 'success');
      } else {
        showToast('Consultation session saved successfully', 'success');
      }

      navigate(`/doctor/consultations/${consultation.id}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to save consultation session', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Navigation Header */}
        <div className="flex items-center justify-between">
          <Link
            to="/doctor/patients"
            className="inline-flex items-center space-x-2 text-sm text-slate-400 hover:text-sky-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Patients</span>
          </Link>
          <div className="flex items-center space-x-2 text-xs text-sky-400 bg-sky-500/10 border border-sky-500/20 px-3 py-1 rounded-full font-medium">
            <FileSignature className="w-3.5 h-3.5" />
            <span>Encounter Documentation</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-sky-400" />
            New Clinical Consultation Encounter
          </h1>

          {/* 1. Patient Selection Row */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Select Patient Record *
            </label>
            {loadingPatients ? (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-400 text-xs flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                Loading patient directory...
              </div>
            ) : patients.length === 0 ? (
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="text-amber-200">
                  <span className="font-semibold">No registered patients found.</span> A patient record is required to create a consultation.
                </div>
                <Link
                  to="/doctor/patients"
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg transition shrink-0"
                >
                  + Add New Patient
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <select
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none text-sm"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.patientCode} – {p.name} ({p.age}y {p.gender})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedPatient && (
                  <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center space-x-3 text-xs">
                    <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <div className="font-semibold text-slate-200 truncate">{selectedPatient.name}</div>
                      <div className="text-slate-400 text-[11px]">
                        {selectedPatient.patientCode} • {selectedPatient.bloodGroup || 'No Blood Group'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Input Method Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Clinical Entry Method
            </label>
            <div className="grid grid-cols-2 gap-4 max-w-md">
              <button
                type="button"
                onClick={() => setInputType('TEXT')}
                className={`flex items-center justify-center p-3.5 rounded-xl border text-sm font-semibold transition ${
                  inputType === 'TEXT'
                    ? 'bg-sky-500/10 border-sky-500 text-sky-300 shadow-md'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileSignature className="w-4 h-4 mr-2" /> Manual Text Entry
              </button>

              <button
                type="button"
                onClick={() => setInputType('VOICE')}
                className={`flex items-center justify-center p-3.5 rounded-xl border text-sm font-semibold transition ${
                  inputType === 'VOICE'
                    ? 'bg-teal-500/10 border-teal-500 text-teal-300 shadow-md'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Mic className="w-4 h-4 mr-2 text-teal-400" /> Voice Recording Mode
              </button>
            </div>
          </div>

          {/* VOICE MODE INTERFACE */}
          {inputType === 'VOICE' ? (
            <div className="space-y-6 bg-slate-950 border border-slate-800/90 rounded-2xl p-6">
              {/* Language Selection Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center space-x-2 text-xs text-slate-300">
                  <Globe className="w-4 h-4 text-teal-400" />
                  <span className="font-semibold uppercase tracking-wider">Dictation Language:</span>
                </div>
                <div className="flex items-center space-x-2">
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'hi', label: 'Hindi (हिंदी)' },
                    { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
                  ].map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setSelectedLanguage(lang.code)}
                      disabled={voiceState === 'RECORDING' || voiceState === 'TRANSCRIBING'}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        selectedLanguage === lang.code
                          ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* State Controls */}
              {voiceState === 'IDLE' && (
                <div className="text-center py-8 space-y-4">
                  <button
                    type="button"
                    onClick={startRecording}
                    className="w-20 h-20 bg-gradient-to-tr from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-xl shadow-teal-500/20 transition transform hover:scale-105"
                  >
                    <Mic className="w-8 h-8" />
                  </button>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-200">Ready to Record Clinical Dictation</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Click the microphone to start recording encounter notes.
                    </p>
                  </div>
                </div>
              )}

              {voiceState === 'RECORDING' && (
                <div className="text-center py-8 space-y-4 bg-rose-500/5 border border-rose-500/20 rounded-xl">
                  <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-rose-500/20 text-rose-300 rounded-full text-xs font-semibold animate-pulse">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                    <span>Recording Active — {formatTime(recordingTimeSec)}</span>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-xl shadow-lg transition flex items-center gap-2 mx-auto"
                    >
                      <Square className="w-4 h-4 fill-white" /> Stop Recording & Transcribe
                    </button>
                  </div>
                </div>
              )}

              {voiceState === 'TRANSCRIBING' && (
                <div className="text-center py-12 space-y-3">
                  <Loader2 className="w-10 h-10 animate-spin text-teal-400 mx-auto" />
                  <h3 className="text-sm font-semibold text-slate-200">Transcribing Audio Dictation...</h3>
                  <p className="text-xs text-slate-400">Executing speech-to-text processing engine</p>
                </div>
              )}

              {voiceState === 'ERROR' && (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-center justify-between text-rose-300 text-xs">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                    <span>{voiceError || 'Speech transcription failed.'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={resetRecorder}
                    className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-200 rounded-lg text-xs font-semibold transition flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Retry Recording
                  </button>
                </div>
              )}

              {/* TRANSCRIPT READY DISPLAY */}
              {(voiceState === 'TRANSCRIPT_READY' || transcript) && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-teal-300 flex items-center gap-1.5">
                      <Mic className="w-4 h-4 text-teal-400" /> Clinical Audio Transcript (Editable)
                    </label>
                    <button
                      type="button"
                      onClick={resetRecorder}
                      className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Re-record Audio
                    </button>
                  </div>

                  <textarea
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    rows={8}
                    className="w-full p-4 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 font-mono text-sm leading-relaxed focus:ring-2 focus:ring-teal-500 focus:outline-none resize-y"
                  />
                </div>
              )}
            </div>
          ) : (
            /* MANUAL TEXT MODE INTERFACE */
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Clinical Encounter Notes *
                </label>
                <button
                  type="button"
                  onClick={handleInsertTemplate}
                  className="text-xs text-sky-400 hover:text-sky-300 font-medium flex items-center gap-1 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Insert Structured Clinical Template
                </button>
              </div>

              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                rows={12}
                placeholder="Enter comprehensive clinical narrative, symptoms, physical examination findings, assessment, and treatment recommendations..."
                className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 font-mono text-sm leading-relaxed focus:ring-2 focus:ring-sky-500 focus:outline-none resize-y"
              />
            </div>
          )}

          {/* 4. Encounter Status & Save Action Row */}
          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Status:</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ConsultationStatus)}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-sky-500 focus:outline-none"
              >
                <option value="COMPLETED">Completed</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
              <Link
                to="/doctor/patients"
                className="px-4 py-2.5 text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl transition"
              >
                Cancel
              </Link>

              <button
                type="button"
                onClick={() => handleSave(false)}
                disabled={isSaving}
                className="px-5 py-2.5 text-sm font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-xl transition flex items-center gap-2 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Record Only
              </button>

              <button
                type="button"
                onClick={() => handleSave(true)}
                disabled={isSaving}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 rounded-xl transition shadow-lg shadow-sky-600/25 flex items-center gap-2 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                Save & Process with AI
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
