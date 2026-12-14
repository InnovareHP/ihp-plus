// Past this many keys a call sweeps out the ones whose window has passed, so memory stays bounded.
const SWEEP_AT = 1000

/** Allows `max` calls per key in a sliding window; per-process, so the cap is per replica. */
export function rateLimiter({ windowMs, max }: { windowMs: number; max: number }) {
  const hits = new Map<string, number[]>()
  const allow = (key: string, now = Date.now()) => {
    const times = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
    const allowed = times.length < max
    if (allowed) times.push(now)
    hits.set(key, times)
    if (hits.size > SWEEP_AT) {
      for (const [k, ts] of hits) if (!ts.some((t) => now - t < windowMs)) hits.delete(k)
    }
    return allowed
  }
  return Object.assign(allow, { keys: () => hits.size })
}

/** The caller's address; Railway's edge overwrites X-Real-IP, and the socket address is the proxy's. */
export function clientIp(req: { headers: Record<string, unknown>; ip?: string }) {
  return String(req.headers['x-real-ip'] ?? req.ip ?? 'unknown')
}
