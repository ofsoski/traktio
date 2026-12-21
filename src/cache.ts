const SWEEP_INTERVAL_MS = 10 * 60 * 1000;

/** Every few minutes, drops entries older than `ttlMs`, so caches keyed by user, title or address don't grow forever. */
export function sweepExpired<V>(map: Map<string, V>, ttlMs: number, at: (value: V) => number): void {
  setInterval(() => {
    const cutoff = Date.now() - ttlMs;
    for (const [key, value] of map) if (at(value) < cutoff) map.delete(key);
  }, SWEEP_INTERVAL_MS).unref();
}

export function promiseCache<T>(ttlMs: number) {
  const hits = new Map<string, { at: number; value: Promise<T> }>();
  sweepExpired(hits, ttlMs, (hit) => hit.at);
  return {
    get(key: string, load: () => Promise<T>): Promise<T> {
      const hit = hits.get(key);
      if (hit && Date.now() - hit.at < ttlMs) return hit.value;
      const value = load();
      value.catch(() => hits.delete(key));
      hits.set(key, { at: Date.now(), value });
      return value;
    },
    forget: (key: string) => hits.delete(key),
  };
}
