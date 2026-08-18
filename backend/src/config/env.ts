import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'default_jwt_secret',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  speechProvider: process.env.SPEECH_PROVIDER || 'whisper',
  speechApiKey: process.env.SPEECH_API_KEY || process.env.OPENAI_API_KEY || '',
  speechModel: process.env.SPEECH_MODEL || 'whisper-1',
};
