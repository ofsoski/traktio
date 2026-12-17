import pkg from '../package.json' with { type: 'json' };

export const { version } = pkg;

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env var ${name} (see .env.example)`);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 7070),
  baseUrl: (process.env.BASE_URL ?? 'http://localhost:7070').replace(/\/$/, ''),
  dataDir: process.env.DATA_DIR ?? './data',
  traktClientId: required('TRAKT_CLIENT_ID'),
};
