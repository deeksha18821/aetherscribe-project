import { useState, useRef, useEffect, useCallback } from 'react';
import { speechService } from '../services/speech.service';

export type RecordingState = 'IDLE' | 'RECORDING' | 'TRANSCRIBING' | 'TRANSCRIPT_READY' | 'ERROR';

export interface UseAudioRecorderReturn {
  state: RecordingState;
  recordingTimeSec: number;
  transcript: string;
  setTranscript: (text: string) => void;
  error: string | null;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  resetRecorder: () => void;
  formatTime: (seconds: number) => string;
}

export const useAudioRecorder = (): UseAudioRecorderReturn => {
  const [state, setState] = useState<RecordingState>('IDLE');
  const [recordingTimeSec, setRecordingTimeSec] = useState<number>(0);
  const [transcript, setTranscript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const cleanupStreams = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      } catch (err) {
        console.error('Error stopping tracks', err);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupStreams();
    };
  }, [cleanupStreams]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    setError(null);
    audioChunksRef.current = [];
    setRecordingTimeSec(0);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Browser audio recording is not supported in this environment.');
      setState('ERROR');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      let mimeType = 'audio/webm';
      if (!MediaRecorder.isTypeSupported('audio/webm')) {
        if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        } else {
          mimeType = '';
        }
      }

      const mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        cleanupStreams();
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || 'audio/webm',
        });

        if (audioBlob.size === 0) {
          setError('Recorded audio was empty. Please try recording again.');
          setState('ERROR');
          return;
        }

        setState('TRANSCRIBING');
        try {
          const res = await speechService.transcribeAudio(audioBlob, selectedLanguage);
          setTranscript(res.transcript);
          setState('TRANSCRIPT_READY');
        } catch (err: any) {
          setError(err.message || 'Speech-to-text transcription failed.');
          setState('ERROR');
        }
      };

      mediaRecorder.start(200); // Collect slice data every 200ms
      setState('RECORDING');

      timerIntervalRef.current = setInterval(() => {
        setRecordingTimeSec((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      cleanupStreams();
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Microphone permission denied. Please allow microphone access in your browser settings.');
      } else {
        setError(err.message || 'Could not access microphone.');
      }
      setState('ERROR');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const resetRecorder = () => {
    cleanupStreams();
    audioChunksRef.current = [];
    setRecordingTimeSec(0);
    setTranscript('');
    setError(null);
    setState('IDLE');
  };

  return {
    state,
    recordingTimeSec,
    transcript,
    setTranscript,
    error,
    selectedLanguage,
    setSelectedLanguage,
    startRecording,
    stopRecording,
    resetRecorder,
    formatTime,
  };
};
