const SWEEP_INTERVAL_MS = 10 * 60 * 1000;

/** Every few minutes, drops entries older than `ttlMs`, so caches keyed by user, title or address don't grow forever. */
export function sweepExpired<V>(map: Map<string, V>, ttlMs: number, at: (value: V) => number): void {
  setInterval(() => {
    const cutoff = Date.now() - ttlMs;
    for (const [key, value] of map) if (at(value) < cutoff) map.delete(key);
  }, SWEEP_INTERVAL_MS).unref();
}
