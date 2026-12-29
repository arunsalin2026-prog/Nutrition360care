/**
 * Small per-IP limit inside the function. It is a second line: on Vercel the main limit is a
 * Firewall rule (see README). Each server copy keeps its own count in memory, for a few minutes.
 * IPs are only kept as a hash in memory, never logged or stored.
 */
import { createHash } from 'node:crypto';

const hits = new Map<string, number[]>();

export function allow(ip: string | undefined, max = 5, windowMs = 10 * 60_000, now = Date.now()) {
  const key = createHash('sha256').update(ip || 'unknown').digest('base64url').slice(0, 16);
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) { hits.set(key, recent); return false; }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return true;
}

/** For tests. */
export const resetRateLimit = () => hits.clear();
