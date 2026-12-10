import { serve } from '@hono/node-server';
import { app } from './app.ts';
import { config } from './config.ts';
import { closeDb } from './db.ts';

const server = serve({ fetch: app.fetch, port: config.port }, () => {
  console.log(`Traktio running at ${config.baseUrl}/configure`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code !== 'EADDRINUSE') throw err;
  console.error(`Port ${config.port} is already in use. Set PORT and BASE_URL in .env.`);
  process.exit(1);
});

const FORCE_EXIT_MS = 5000;

// external: https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md#handling-kernel-signals Node as PID 1 ignores SIGTERM without a handler
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(signal, () => {
    server.close(() => {
      closeDb();
      process.exit(0);
    });
    setTimeout(() => process.exit(0), FORCE_EXIT_MS).unref();
  });
}
