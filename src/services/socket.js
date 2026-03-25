// src/services/socket.js
// Socket.io singleton — one connection for the entire app lifetime.
// Import { socketService } anywhere you need to emit or check connection state.
// Hooks (useStallSocket, useOrderSocket) wrap this for component use.

import { io } from 'socket.io-client';
import { store } from '../store';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://10.0.2.2:3000';
// Same URL as api.js.
// Production: set REACT_APP_API_URL=https://your-backend.up.railway.app in .env

let socket = null;

const socketService = {
  /**
   * Call once after login (e.g. in RootNavigator after auth).
   * Attaches the JWT so the backend can authenticate the socket connection.
   */
  connect() {
    if (socket?.connected) return;

    const token = store.getState().auth.token;

    socket = io(BASE_URL, {
      auth: { token },
      transports: ['websocket'],   // skip long-polling, go straight to WS
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected:', socket.id);
    });

    socket.on('disconnect', reason => {
      console.log('[Socket] Disconnected:', reason);
    });

    socket.on('connect_error', err => {
      console.warn('[Socket] Connection error:', err.message);
    });
  },

  disconnect() {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },

  /** Stall owner joins their stall room to receive new_order + order_status_update events */
  joinStallRoom(stallId) {
    if (!socket?.connected) {
      console.warn('[Socket] joinStallRoom called before connect()');
      return;
    }
    socket.emit('join_stall', stallId);
    console.log('[Socket] Joined stall room:', stallId);
  },

  /** Customer joins their order room to receive order_status_update events */
  joinOrderRoom(orderId) {
    if (!socket?.connected) {
      console.warn('[Socket] joinOrderRoom called before connect()');
      return;
    }
    socket.emit('join_order', orderId);
    console.log('[Socket] Joined order room:', orderId);
  },

  on(event, handler) {
    socket?.on(event, handler);
  },

  off(event, handler) {
    socket?.off(event, handler);
  },

  isConnected() {
    return socket?.connected ?? false;
  },
};

export default socketService;
