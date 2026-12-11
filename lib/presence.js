// When the server last heard from each player, kept in memory (same idea as the Cloudflare room's presence).
// The game uses it to show "Ben's internet looks slow" when everyone is waiting on a player who has gone quiet.
const seen = new Map(); // room code -> Map(player id -> time)
const away = new Map(); // room code -> Set(player ids whose game is in the background)

export function touch(code, playerId) {
  if (!seen.has(code)) seen.set(code, new Map());
  seen.get(code).set(playerId, Date.now());
}

/** A player's game says whether it is in the background (another app, a locked phone). Away is not slow. */
export function setAway(code, playerId, isAway) {
  if (!away.has(code)) away.set(code, new Set());
  if (isAway) away.get(code).add(playerId); else away.get(code).delete(playerId);
}

/** Milliseconds since each player (by name) was last heard from; null if not since the server started; "away" if
    their game is in the background. */
export function presenceFor(code, players) {
  const now = Date.now(), room = seen.get(code) || new Map(), gone = away.get(code) || new Set(), out = {};
  for (const p of players) { const t = room.get(p.id); out[p.name] = gone.has(p.id) ? "away" : t ? now - t : null; }
  return out;
}

// Forget rooms nobody has touched for a day.
setInterval(() => {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const [code, room] of seen) if (Math.max(0, ...room.values()) < cutoff) { seen.delete(code); away.delete(code); }
}, 60 * 60 * 1000).unref();
