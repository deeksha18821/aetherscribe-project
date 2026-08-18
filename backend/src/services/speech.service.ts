import { AppError } from '../middlewares/errorHandler';
import { getSpeechProvider, TranscriptionResult } from './speechProvider';

export class SpeechService {
  private static MAX_AUDIO_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB Limit
  private static SUPPORTED_MIME_TYPES = [
    'audio/webm',
    'audio/wav',
    'audio/mp3',
    'audio/mpeg',
    'audio/ogg',
    'audio/m4a',
    'audio/mp4',
    'audio/x-m4a',
  ];

  static async transcribeAudio(
    fileBuffer?: Buffer,
    filename?: string,
    mimeType?: string,
    language: string = 'en'
  ): Promise<TranscriptionResult> {
    // 1. Audio validation
    if (!fileBuffer || fileBuffer.length === 0) {
      throw new AppError('Empty audio recording provided. Audio file is required.', 400);
    }

    if (fileBuffer.length > this.MAX_AUDIO_SIZE_BYTES) {
      throw new AppError('Audio recording exceeds maximum allowed size limit of 25MB.', 400);
    }

    const cleanMimeType = (mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
    const isSupported = this.SUPPORTED_MIME_TYPES.some((type) => cleanMimeType.includes(type.replace('audio/', '')));
    if (!isSupported && !cleanMimeType.startsWith('audio/')) {
      throw new AppError(`Unsupported audio format (${cleanMimeType}). Please record in WebM, WAV, MP3, or M4A.`, 400);
    }

    // Safe logging (NO PHI or transcript text in server logs)
    console.log(`[SpeechService] Transcribing audio request (size: ${(fileBuffer.length / 1024).toFixed(1)} KB, lang: ${language})`);

    // 2. Delegate to Speech Provider
    const provider = getSpeechProvider();
    const result = await provider.transcribe(fileBuffer, filename || 'recording.webm', cleanMimeType, language);

    if (!result.transcript || !result.transcript.trim()) {
      throw new AppError('Speech-to-Text provider produced an empty transcript.', 422);
    }

    return result;
  }
}
