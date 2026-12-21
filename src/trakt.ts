import { sweepExpired } from './cache.ts';
import { config, version } from './config.ts';
import { getUser, saveTokens, type Tokens, type User } from './db.ts';

const API = 'https://api.trakt.tv';
const AUTH = 'https://auth.trakt.tv';
const OUT_OF_BAND_REDIRECT_URI = 'urn:ietf:wg:oauth:2.0:oob';
const REFRESH_MARGIN_MS = 60 * 60 * 1000;
export const FETCH_TIMEOUT_MS = 15_000;
// external: https://trakt.docs.apiary.io Trakt sits behind Cloudflare, which rejects requests without a User-Agent
const USER_AGENT = `traktio/${version}`;

export class TraktError extends Error {
  status: number;

  constructor(status: number, path: string, body: string) {
    super(`Trakt responded ${status} to ${path}: ${body.slice(0, 200)}`);
    this.status = status;
  }
}

async function ensureOk(res: Response, path: string): Promise<Response> {
  if (!res.ok) throw new TraktError(res.status, path, await res.text());
  return res;
}

export type Trakt = <T>(path: string) => Promise<T>;

function postAuth(path: string, body: Record<string, string>): Promise<Response> {
  return fetch(AUTH + path, {
    method: 'POST',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { 'Content-Type': 'application/json', 'User-Agent': USER_AGENT },
    body: JSON.stringify({ ...body, client_id: config.traktClientId }),
  });
}

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  created_at: number;
  expires_in: number;
}

const toTokens = (token: TokenResponse): Tokens => ({
  accessToken: token.access_token,
  refreshToken: token.refresh_token,
  expiresAt: (token.created_at + token.expires_in) * 1000,
});

export interface DeviceCode {
  deviceCode: string;
  userCode: string;
  verificationUrl: string;
  expiresIn: number;
  interval: number;
}

/** Starts device sign-in: the user enters `userCode` at `verificationUrl` on any device. */
export async function startDeviceSignIn(): Promise<DeviceCode> {
  const res = await ensureOk(await postAuth('/oauth/device/code', {}), '/oauth/device/code');
  const code = (await res.json()) as {
    device_code: string;
    user_code: string;
    verification_url: string;
    expires_in: number;
    interval: number;
  };
  return {
    deviceCode: code.device_code,
    userCode: code.user_code,
    verificationUrl: code.verification_url,
    expiresIn: code.expires_in,
    interval: code.interval,
  };
}

export type DevicePoll =
  { status: 'done'; tokens: Tokens } | { status: 'pending' | 'slow_down' | 'expired' | 'denied' };

/** One poll of a device sign-in; Trakt answers with a status code per state. */
export async function pollDeviceSignIn(deviceCode: string): Promise<DevicePoll> {
  const res = await postAuth('/oauth/device/token', { code: deviceCode });
  if (res.status !== 200) await res.body?.cancel();
  switch (res.status) {
    case 200:
      return { status: 'done', tokens: toTokens((await res.json()) as TokenResponse) };
    case 400:
      return { status: 'pending' };
    case 429:
      return { status: 'slow_down' };
    case 418:
      return { status: 'denied' };
    case 404:
    case 409:
    case 410:
      return { status: 'expired' };
    default:
      throw new TraktError(res.status, '/oauth/device/token', '');
  }
}

/** Tells Trakt to drop this app's access; best effort, since the token may already be dead. */
export async function revokeToken(accessToken: string): Promise<void> {
  const res = await postAuth('/oauth/revoke', { token: accessToken });
  await res.body?.cancel();
}

async function refreshRequest(refreshToken: string): Promise<Tokens> {
  const res = await postAuth('/oauth/token', {
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
    redirect_uri: OUT_OF_BAND_REDIRECT_URI,
  });
  await ensureOk(res, '/oauth/token');
  return toTokens((await res.json()) as TokenResponse);
}

const apiHeaders = (accessToken: string) => ({
  'User-Agent': USER_AGENT,
  'trakt-api-version': '2',
  'trakt-api-key': config.traktClientId,
  Authorization: `Bearer ${accessToken}`,
});

async function get<T>(path: string, accessToken: string): Promise<T> {
  const res = await fetch(API + path, {
    headers: apiHeaders(accessToken),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  await ensureOk(res, path);
  return (await res.json()) as T;
}

async function write(method: 'POST' | 'DELETE', path: string, accessToken: string, body?: unknown): Promise<unknown> {
  const res = await fetch(API + path, {
    method,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { ...apiHeaders(accessToken), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  await ensureOk(res, path);
  return res.json().catch(() => null);
}

export interface TraktUser {
  slug: string;
  uuid: string;
}

export async function getTraktUser(accessToken: string): Promise<TraktUser> {
  const settings = await get<{ user: { ids: TraktUser } }>('/users/settings', accessToken);
  return settings.user.ids;
}

const refreshing = new Map<string, Promise<Tokens>>();
const REFRESH_RETRY_MS = 10 * 60 * 1000;
const refreshFailures = new Map<string, { at: number; error: unknown }>();
sweepExpired(refreshFailures, REFRESH_RETRY_MS, (failure) => failure.at);

function refreshTokens(user: User): Promise<Tokens> {
  const failure = refreshFailures.get(user.id);
  if (failure && Date.now() - failure.at < REFRESH_RETRY_MS) return Promise.reject(failure.error);
  let pending = refreshing.get(user.id);
  if (!pending) {
    pending = (async () => {
      const current = getUser(user.id) ?? user;
      if (current.expiresAt - Date.now() > REFRESH_MARGIN_MS) return current;
      const tokens = await refreshRequest(current.refreshToken);
      saveTokens(user.id, tokens);
      refreshFailures.delete(user.id);
      return tokens;
    })()
      .catch((error) => {
        if (error instanceof TraktError && error.status < 500) refreshFailures.set(user.id, { at: Date.now(), error });
        throw error;
      })
      .finally(() => refreshing.delete(user.id));
    refreshing.set(user.id, pending);
  }
  return pending;
}

async function accessToken(user: User): Promise<string> {
  if (user.expiresAt - Date.now() > REFRESH_MARGIN_MS) return user.accessToken;
  return (await refreshTokens(user)).accessToken;
}

export async function traktFor(user: User): Promise<Trakt> {
  const token = await accessToken(user);
  return <T>(path: string) => get<T>(path, token);
}

/** Writes to the user's Trakt account; the watchlist and rating buttons and liking a list use these. */
export async function traktPost<T = unknown>(user: User, path: string, body: unknown): Promise<T> {
  return (await write('POST', path, await accessToken(user), body)) as T;
}

export async function traktDelete(user: User, path: string): Promise<void> {
  await write('DELETE', path, await accessToken(user));
}
