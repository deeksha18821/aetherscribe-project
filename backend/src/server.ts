import app from './app';
import { config } from './config/env';

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`[AetherScribe Backend] Server listening at http://0.0.0.0:${config.port}`);
  console.log(`[AetherScribe Backend] Environment: ${config.nodeEnv}`);
});

process.on('unhandledRejection', (reason: Error) => {
  console.error('[Unhandled Rejection]', reason);
});

process.on('uncaughtException', (error: Error) => {
  console.error('[Uncaught Exception]', error);
  process.exit(1);
});

export default server;
