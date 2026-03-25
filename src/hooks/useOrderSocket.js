// src/hooks/useOrderSocket.js
// Used by: OrderTrackerScreen
//
// What it does:
//   1. Joins the specific order's socket room on mount
//   2. Listens for order_status_update → dispatches updateOrderStatus to Redux
//      (OrderTrackerScreen already reads from Redux via selectActiveOrders,
//       so the UI updates automatically — no extra state needed here)
//   3. Cleans up on unmount
//
// Usage:
//   const { connected } = useOrderSocket(orderId);

import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import socketService from '../services/socket';
import { updateOrderStatus } from '../store/slices/ordersSlice';

export default function useOrderSocket(orderId) {
  const dispatch   = useDispatch();
  const [connected, setConnected] = useState(socketService.isConnected());

  useEffect(() => {
    if (!orderId) return;

    socketService.connect();

    const tryJoin = () => {
      socketService.joinOrderRoom(orderId);
      setConnected(true);
    };

    if (socketService.isConnected()) {
      tryJoin();
    } else {
      socketService.on('connect', tryJoin);
    }

    // --- Event: this order's status changed ---
    // Payload: { orderId, status }
    // When status becomes 'collected', ordersSlice moves it to pastOrders,
    // which causes useGhostPattern to see 'collected' and auto-expire the pattern.
    const handleStatusUpdate = ({ orderId: id, status }) => {
      if (id !== orderId) return; // safety check — room should filter this, but just in case
      console.log('[Socket] order_status_update (customer):', id, '→', status);
      dispatch(updateOrderStatus({ orderId: id, status }));
    };

    socketService.on('order_status_update', handleStatusUpdate);

    return () => {
      socketService.off('connect',              tryJoin);
      socketService.off('order_status_update',  handleStatusUpdate);
    };
  }, [orderId, dispatch]);

  return { connected };
}
