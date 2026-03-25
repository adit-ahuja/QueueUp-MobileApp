// src/api/ghostOrder.js
// Ghost Order Protection — API Client
// Drop into: QueueUp/src/api/ghostOrder.js

import apiClient from '../utils/api';   // ← fixed: Soham's axios instance lives at src/utils/api.js

// Cached clock offset so we don't call /ghost/time on every pattern fetch
let _clockOffset = 0;
let _offsetSynced = false;

/**
 * Step 1: Call this ONCE when the app loads (in App.js or a root useEffect).
 * Calculates the difference between server time and device time.
 * All subsequent pattern requests use this offset to stay in the correct window.
 */
export const syncServerClock = async () => {
  try {
    const before = Date.now();
    const res = await apiClient.get('/ghost/time');
    const after = Date.now();
    const serverTime = res.data.data.serverTime;
    // Round-trip correction: estimate server time at the midpoint of the request
    const roundTrip = after - before;
    _clockOffset = serverTime - (before + roundTrip / 2);
    _offsetSynced = true;
    console.log(`[GhostOrder] Clock synced. Offset: ${Math.round(_clockOffset)}ms`);
  } catch (err) {
    console.warn('[GhostOrder] Clock sync failed, using device time:', err.message);
    _clockOffset = 0;
    _offsetSynced = true;
  }
};

/**
 * Returns the corrected "server-equivalent" timestamp for the current moment.
 * Used to stay in the correct time window even if device clock drifts.
 */
export const correctedNow = () => Date.now() + _clockOffset;

/**
 * Step 2: Call this to fetch the animated pattern for a given order.
 * Both customer AND stall owner call this — they get the same seed.
 *
 * Returns: { orderId, seed, pattern, windowMs, expiresAt, serverTime }
 * Throws:
 *   - 409 → order not ready yet (status !== 'ready')
 *   - 410 → order already collected, pattern invalidated
 */
export const fetchGhostPattern = async (orderId) => {
  const res = await apiClient.get(`/api/ghost/pattern/${orderId}`);
  return res.data.data;
};

/**
 * How many ms until the current pattern window expires.
 * Use this to schedule the auto-refresh on both screens.
 */
export const msUntilNextWindow = (expiresAt) => {
  return Math.max(0, expiresAt - correctedNow());
};
