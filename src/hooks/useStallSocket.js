// src/hooks/useStallSocket.js
// Used by: StallDashboardScreen
//
// What it does:
//   1. Joins the stall's socket room on mount
//   2. Listens for new_order  → dispatches addOrder to Redux
//   3. Listens for order_status_update → dispatches updateOrderStatus to Redux
//   4. Listens for fraud_alert → stores locally for UI badge
//   5. Cleans up all listeners on unmount
//
// Usage:
//   const { connected, fraudAlerts } = useStallSocket(stallId);

import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import socketService from '../services/socket';
import { addOrder, updateOrderStatus } from '../store/slices/ordersSlice';

export default function useStallSocket(stallId) {
  const dispatch = useDispatch();
  const [connected, setConnected]   = useState(socketService.isConnected());
  const [fraudAlerts, setFraudAlerts] = useState([]);

  useEffect(() => {
    if (!stallId) return;

    // Connect if not already connected (safe to call multiple times)
    socketService.connect();

    // Give socket a tick to finish connecting before joining the room.
    // If already connected this fires immediately via the callback pattern.
    const tryJoin = () => {
      socketService.joinStallRoom(stallId);
      setConnected(true);
    };

    if (socketService.isConnected()) {
      tryJoin();
    } else {
      socketService.on('connect', tryJoin);
    }

    // --- Event: new order arrives at this stall ---
    // Payload from backend: full order object
    // { id, customer, table, items, count, status, trust, total, createdAt, ... }
    const handleNewOrder = (order) => {
      console.log('[Socket] new_order:', order.id);
      dispatch(addOrder(order));
    };

    // --- Event: an order's status changed ---
    // Payload: { orderId, status }
    const handleStatusUpdate = ({ orderId, status }) => {
      console.log('[Socket] order_status_update:', orderId, '→', status);
      dispatch(updateOrderStatus({ orderId, status }));
    };

    // --- Event: fraud / trust score alert ---
    // Payload: { orderId, reason, trustScore }
    const handleFraudAlert = (alert) => {
      console.warn('[Socket] fraud_alert:', alert);
      setFraudAlerts(prev => [alert, ...prev]);
    };

    socketService.on('new_order',           handleNewOrder);
    socketService.on('order_status_update', handleStatusUpdate);
    socketService.on('fraud_alert',         handleFraudAlert);

    return () => {
      socketService.off('connect',              tryJoin);
      socketService.off('new_order',            handleNewOrder);
      socketService.off('order_status_update',  handleStatusUpdate);
      socketService.off('fraud_alert',          handleFraudAlert);
      // Note: we do NOT disconnect here — socket stays alive for the session.
      // socketService.disconnect() is called on logout instead.
    };
  }, [stallId, dispatch]);

  return { connected, fraudAlerts };
}
