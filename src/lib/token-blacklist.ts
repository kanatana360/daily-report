/**
 * In-memory token blacklist for invalidated tokens after logout.
 * Uses a Set keyed by the JWT string. In production this should
 * be replaced with a shared store (e.g. Redis) across instances.
 */
const blacklist = new Set<string>();

export function addToBlacklist(token: string): void {
  blacklist.add(token);
}

export function isBlacklisted(token: string): boolean {
  return blacklist.has(token);
}
