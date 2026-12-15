import http from 'node:http';
import { loadConfig } from './src/config.js';
import { createApp } from './src/app.js';

const config = loadConfig();
const app = createApp(config);
const server = http.createServer(app);
server.requestTimeout = 180_000;
server.headersTimeout = 30_000;
server.listen(config.port, () => {
  console.log(`Music in Style server on port ${config.port}`);
  if (!config.publicBaseUrl) console.warn('PUBLIC_BASE_URL is not set: stem separation and chord recognition will stay off.');
});
const stop = () => { app.close(); server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 5000).unref(); };
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
