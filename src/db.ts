import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from './config.ts';
import type { TraktUser } from './trakt.ts';
import { DEFAULT_SETTINGS, type PublicList, type Row, type Settings } from './types.ts';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface User extends Tokens {
  id: string;
  traktSlug: string;
  rows: Row[];
  lists: PublicList[];
  settings: Settings;
  updatedAt: number;
}

interface UserRow {
  id: string;
  trakt_slug: string;
  access_token: string;
  refresh_token: string;
  expires_at: number;
  rows: string;
  lists: string;
  settings: string;
  updated_at: number;
}

mkdirSync(config.dataDir, { recursive: true });
const db = new DatabaseSync(join(config.dataDir, 'traktio.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    trakt_slug TEXT NOT NULL UNIQUE,
    trakt_uuid TEXT NOT NULL UNIQUE,
    access_token TEXT NOT NULL,
    refresh_token TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    "rows" TEXT NOT NULL DEFAULT '[]',
    settings TEXT NOT NULL DEFAULT '{}',
    updated_at INTEGER NOT NULL
  )
`);

const columns = db.prepare('PRAGMA table_info(users)').all() as { name: string }[];
if (!columns.some((column) => column.name === 'lists')) {
  db.exec(`ALTER TABLE users ADD COLUMN lists TEXT NOT NULL DEFAULT '[]'`);
}

const statements = {
  byId: db.prepare('SELECT * FROM users WHERE id = ?'),
  byTraktUuid: db.prepare('SELECT id FROM users WHERE trakt_uuid = ?'),
  updateTraktUser: db.prepare(
    'UPDATE users SET trakt_slug = ?, trakt_uuid = ?, access_token = ?, refresh_token = ?, expires_at = ? WHERE id = ?',
  ),
  insert: db.prepare(
    `INSERT INTO users (id, trakt_slug, trakt_uuid, access_token, refresh_token, expires_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ),
  saveTokens: db.prepare('UPDATE users SET access_token = ?, refresh_token = ?, expires_at = ? WHERE id = ?'),
  saveRows: db.prepare('UPDATE users SET "rows" = ?, updated_at = ? WHERE id = ?'),
  saveLists: db.prepare('UPDATE users SET lists = ?, updated_at = ? WHERE id = ?'),
  saveSettings: db.prepare('UPDATE users SET settings = ?, updated_at = ? WHERE id = ?'),
  delete: db.prepare('DELETE FROM users WHERE id = ?'),
};

function parseSettings(json: string): Settings {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(json) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function parseArray<T>(json: string): T[] {
  try {
    const value = JSON.parse(json);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function toUser(row: UserRow): User {
  return {
    id: row.id,
    traktSlug: row.trakt_slug,
    accessToken: row.access_token,
    refreshToken: row.refresh_token,
    expiresAt: row.expires_at,
    rows: parseArray<Row>(row.rows),
    lists: parseArray<PublicList>(row.lists),
    settings: parseSettings(row.settings),
    updatedAt: row.updated_at,
  };
}

export function getUser(id: string): User | undefined {
  const row = statements.byId.get(id) as UserRow | undefined;
  return row && toUser(row);
}

/** Reconnecting the same Trakt account keeps its id, so the installed addon URL stays valid. */
export function upsertUser(traktUser: TraktUser, tokens: Tokens): User {
  const existing = statements.byTraktUuid.get(traktUser.uuid) as { id: string } | undefined;
  const id = existing?.id ?? randomUUID();
  if (existing) {
    statements.updateTraktUser.run(
      traktUser.slug,
      traktUser.uuid,
      tokens.accessToken,
      tokens.refreshToken,
      tokens.expiresAt,
      id,
    );
  } else {
    statements.insert.run(
      id,
      traktUser.slug,
      traktUser.uuid,
      tokens.accessToken,
      tokens.refreshToken,
      tokens.expiresAt,
      Date.now(),
    );
  }
  return getUser(id)!;
}

export function saveTokens(id: string, tokens: Tokens): void {
  statements.saveTokens.run(tokens.accessToken, tokens.refreshToken, tokens.expiresAt, id);
}

export function saveRows(id: string, rows: Row[]): void {
  statements.saveRows.run(JSON.stringify(rows), Date.now(), id);
}

export function saveLists(id: string, lists: PublicList[]): void {
  statements.saveLists.run(JSON.stringify(lists), Date.now(), id);
}

export function saveSettings(id: string, settings: Settings): void {
  statements.saveSettings.run(JSON.stringify(settings), Date.now(), id);
}

export function deleteUser(id: string): void {
  statements.delete.run(id);
}

if ((db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version === 0) {
  for (const { id, rows } of db.prepare('SELECT id, "rows" FROM users').all() as Pick<UserRow, 'id' | 'rows'>[]) {
    const renamed = JSON.stringify(
      parseArray<Row>(rows).map((row) => {
        const owner = row.source.kind === 'list' ? ` (${row.source.user})` : '';
        return owner && row.name.endsWith(owner) ? { ...row, name: row.name.slice(0, -owner.length) } : row;
      }),
    );
    if (renamed !== rows) db.prepare('UPDATE users SET "rows" = ? WHERE id = ?').run(renamed, id);
  }
  db.exec('PRAGMA user_version = 1');
}

/** Throws if the database can't be read. */
export function checkDb(): void {
  db.prepare('SELECT 1').get();
}

export function closeDb(): void {
  db.close();
}
