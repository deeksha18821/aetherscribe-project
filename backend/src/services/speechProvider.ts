import axios from 'axios';
import FormData from 'form-data';
import { config } from '../config/env';
import { AppError } from '../middlewares/errorHandler';

export interface TranscriptionResult {
  transcript: string;
  language: string;
  duration?: number;
}

export interface ISpeechProvider {
  transcribe(
    audioBuffer: Buffer,
    filename: string,
    mimeType: string,
    language?: string
  ): Promise<TranscriptionResult>;
}

export class WhisperSpeechProvider implements ISpeechProvider {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = 'whisper-1') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async transcribe(
    audioBuffer: Buffer,
    filename: string,
    mimeType: string,
    language: string = 'en'
  ): Promise<TranscriptionResult> {
    if (!this.apiKey || this.apiKey.trim() === '' || this.apiKey.startsWith('mock_')) {
      throw new AppError(
        'Speech provider API key is not configured (SPEECH_API_KEY / OPENAI_API_KEY). Please configure a valid API key or set SPEECH_PROVIDER=fallback for development mode.',
        500
      );
    }

    try {
      const formData = new FormData();
      formData.append('file', audioBuffer, {
        filename: filename || 'audio.webm',
        contentType: mimeType || 'audio/webm',
      });
      formData.append('model', this.model);
      if (language) {
        formData.append('language', language);
      }

      const response = await axios.post(
        'https://api.openai.com/v1/audio/transcriptions',
        formData,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            ...formData.getHeaders(),
          },
          timeout: 30000, // 30 seconds timeout
        }
      );

      return {
        transcript: response.data.text || '',
        language: language || 'en',
      };
    } catch (error: any) {
      if (axios.isAxiosError(error) && (error.code === 'ECONNABORTED' || error.message.includes('timeout'))) {
        throw new AppError('Speech-to-Text provider request timed out (408)', 408);
      }
      throw new AppError(
        error.response?.data?.error?.message || 'Failed to transcribe audio via Whisper provider',
        error.response?.status || 500
      );
    }
  }
}

export class FallbackSpeechProvider implements ISpeechProvider {
  async transcribe(
    audioBuffer: Buffer,
    _filename: string,
    _mimeType: string,
    language: string = 'en'
  ): Promise<TranscriptionResult> {
    console.warn(
      '[SpeechService] [DEV/TEST MODE] Explicit Fallback Speech Provider invoked. Mock clinical transcript returned.'
    );
    const approxDurationSec = Math.max(3, Math.round(audioBuffer.length / 16000));

    return {
      transcript:
        'Patient presents with a 3-day history of persistent cough, mild fever, and shortness of breath upon exertion. Vital signs: BP 128/82 mmHg, HR 76 bpm, SpO2 97% on room air. Lungs clear to auscultation with occasional mild wheezing. Assessment: Acute bronchitis. Plan: Prescribed supportive bronchodilator therapy, rest, and hydration. Follow up in 1 week.',
      language: language || 'en',
      duration: approxDurationSec,
    };
  }
}

export function getSpeechProvider(): ISpeechProvider {
  const providerType = (config.speechProvider || 'whisper').toLowerCase().trim();

  if (providerType === 'whisper') {
    return new WhisperSpeechProvider(config.speechApiKey, config.speechModel);
  }

  if (providerType === 'fallback' || providerType === 'mock') {
    return new FallbackSpeechProvider();
  }

  throw new AppError(
    `Unsupported speech provider "${config.speechProvider}". Supported values: "whisper", "fallback", "mock".`,
    500
  );
}
