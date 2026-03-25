// src/hooks/useGhostPattern.js
// Ghost Order Protection — Custom Hook
// Drop into: QueueUp/src/hooks/useGhostPattern.js
//
// Handles: fetching, auto-refresh on window expiry, error states, polling.
// Soham uses this hook in BOTH OrderTrackerScreen and StallOrderDetailScreen.

import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchGhostPattern, msUntilNextWindow } from '../api/ghostOrder';
import socketService from '../services/socket';

// ─── Socket event contract ────────────────────────────────────────────────────
// Backend emits this when an order is marked collected.
// Payload: { orderId: string, status: 'collected' }
// Must match what the backend emits in order.controller.js — do NOT rename.
export const GHOST_COLLECTED_EVENT = 'order:collected';

/**
 * useGhostPattern(orderId, orderStatus)
 *
 * Usage in OrderTrackerScreen.js (customer):
 *   const { pattern, centerCode, expired, loading, error } = useGhostPattern(order.id, order.status);
 *
 * Usage in StallOrderDetailScreen.js (stall owner):
 *   const { pattern, centerCode, expired, loading, error } = useGhostPattern(order.id, order.status);
 *
 * Returns:
 *   pattern      {object|null}   — rings array for GhostPattern component
 *   centerCode   {string}        — 3-char code shown in center
 *   expired      {boolean}       — true if order collected (410 from server)
 *   loading      {boolean}       — true on first fetch
 *   error        {string|null}   — human readable error message
 *   refresh      {function}      — manually trigger a re-fetch
 */
const useGhostPattern = (orderId, orderStatus) => {
  const [pattern, setPattern]       = useState(null);
  const [centerCode, setCenterCode] = useState('---');
  const [expired, setExpired]       = useState(false);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  const refreshTimer = useRef(null);
  const mounted = useRef(true);

  const clearTimer = () => {
    if (refreshTimer.current) {
      clearTimeout(refreshTimer.current);
      refreshTimer.current = null;
    }
  };

  const fetchPattern = useCallback(async () => {
    // Only fetch when order is in 'ready' state
    if (!orderId || orderStatus !== 'ready') {
      setLoading(false);
      return;
    }

    try {
      const data = await fetchGhostPattern(orderId);

      if (!mounted.current) return;

      setPattern(data.pattern);
      setCenterCode(data.pattern.code);
      setExpired(false);
      setError(null);
      setLoading(false);

      // Schedule auto-refresh just after the window expires
      // so both screens always show the current window's pattern
      const msLeft = msUntilNextWindow(data.expiresAt);
      clearTimer();
      refreshTimer.current = setTimeout(() => {
        if (mounted.current) fetchPattern();
      }, msLeft + 150); // +150ms buffer to ensure server is in new window

    } catch (err) {
      if (!mounted.current) return;

      setLoading(false);

      // 410 → order collected, pattern invalidated by server
      if (err?.response?.status === 410) {
        setExpired(true);
        setError(null);
        clearTimer(); // No more refreshes needed
        return;
      }

      // 409 → order not ready yet, poll every 3s until it is
      if (err?.response?.status === 409) {
        setError(null);
        clearTimer();
        refreshTimer.current = setTimeout(() => {
          if (mounted.current) fetchPattern();
        }, 3000);
        return;
      }

      // Network or server error — retry in 5s
      setError('Could not load verification pattern. Retrying...');
      clearTimer();
      refreshTimer.current = setTimeout(() => {
        if (mounted.current) fetchPattern();
      }, 5000);
    }
  }, [orderId, orderStatus]);

  useEffect(() => {
    mounted.current = true;
    setLoading(true);
    setExpired(false);
    setError(null);
    fetchPattern();

    return () => {
      mounted.current = false;
      clearTimer();
    };
  }, [fetchPattern]);

  // ─── Socket listener: order:collected ──────────────────────────────────────
  // Listens directly on the socket so the pattern self-destructs immediately
  // when the backend marks the order collected — no Redux round-trip latency.
  useEffect(() => {
    const handleCollected = (payload) => {
      if (payload?.orderId !== orderId) return; // guard: ignore other orders
      setExpired(true);
      clearTimer();
    };

    socketService.on(GHOST_COLLECTED_EVENT, handleCollected);
    return () => socketService.off(GHOST_COLLECTED_EVENT, handleCollected);
  }, [orderId]);

  // Fallback: if Redux slice updates order.status before socket fires (or socket misses)
  useEffect(() => {
    if (orderStatus === 'collected') {
      setExpired(true);
      clearTimer();
    }
  }, [orderStatus]);

  return { pattern, centerCode, expired, loading, error, refresh: fetchPattern };
};

export default useGhostPattern;
