import { getConnInfo } from '@hono/node-server/conninfo';
import type { Context, MiddlewareHandler } from 'hono';
import { sweepExpired } from './cache.ts';

/**
 * The visitor's address. Behind Cloudflare (a Tunnel or its proxy) every request arrives from
 * Cloudflare, so its header names the visitor; other reverse proxies set X-Forwarded-For.
 */
export function clientIp(c: Context): string {
  const forwarded = c.req.header('cf-connecting-ip') ?? c.req.header('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwarded) return forwarded;
  try {
    return getConnInfo(c).remote.address ?? 'unknown';
  } catch {
    return 'unknown';
  }
}

/** Allows `max` requests per address in each `windowMs`; more get a 429 until the window ends. */
export function rateLimit(max: number, windowMs: number): MiddlewareHandler {
  const windows = new Map<string, { at: number; count: number }>();
  sweepExpired(windows, windowMs, (window) => window.at);
  return async (c, next) => {
    const ip = clientIp(c);
    const now = Date.now();
    let window = windows.get(ip);
    if (!window || now - window.at >= windowMs) {
      window = { at: now, count: 0 };
      windows.set(ip, window);
    }
    window.count += 1;
    if (window.count > max) {
      c.header('Retry-After', String(Math.ceil((window.at + windowMs - now) / 1000)));
      return c.json({ error: 'Too many attempts. Try again in a few minutes.' }, 429);
    }
    await next();
  };
}
