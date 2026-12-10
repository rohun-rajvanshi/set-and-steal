// When the server last heard from each player, kept in memory (same idea as the Cloudflare room's presence).
// The game uses it to show "Ben's internet looks slow" when everyone is waiting on a player who has gone quiet.
const seen = new Map(); // room code -> Map(player id -> time)

export function touch(code, playerId) {
  if (!seen.has(code)) seen.set(code, new Map());
  seen.get(code).set(playerId, Date.now());
}

/** Milliseconds since each player (by name) was last heard from; null if not since the server started. */
export function presenceFor(code, players) {
  const now = Date.now(), room = seen.get(code) || new Map(), out = {};
  for (const p of players) { const t = room.get(p.id); out[p.name] = t ? now - t : null; }
  return out;
}

// Forget rooms nobody has touched for a day.
setInterval(() => {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const [code, room] of seen) if (Math.max(0, ...room.values()) < cutoff) seen.delete(code);
}, 60 * 60 * 1000).unref();
