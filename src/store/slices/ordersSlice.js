// src/store/slices/ordersSlice.js
// Status values match Krishna's backend exactly:
// pending → paid → preparing → ready → collected → cancelled
import {createSlice} from '@reduxjs/toolkit';

export const ORDER_STATUS = {
  PENDING:    'pending',
  PAID:       'paid',
  PREPARING:  'preparing',
  READY:      'ready',
  COLLECTED:  'collected',
  CANCELLED:  'cancelled',
};

const initialState = {
  activeOrders: [],
  pastOrders:   [],
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    addOrder(state, action) {
      state.activeOrders.unshift(action.payload);
    },
    updateOrderStatus(state, action) {
      const {orderId, status} = action.payload;
      const order = state.activeOrders.find(o => o.id === orderId);
      if (!order) return;
      order.status = status;
      if (status === ORDER_STATUS.COLLECTED || status === ORDER_STATUS.CANCELLED) {
        state.activeOrders = state.activeOrders.filter(o => o.id !== orderId);
        state.pastOrders.unshift({...order, status});
      }
    },
    setActiveOrders(state, action) {
      state.activeOrders = action.payload;
    },
    setPastOrders(state, action) {
      state.pastOrders = action.payload;
    },
  },
});

export const {addOrder, updateOrderStatus, setActiveOrders, setPastOrders} = ordersSlice.actions;
export default ordersSlice.reducer;

export const selectActiveOrders = state => state.orders.activeOrders;
export const selectPastOrders   = state => state.orders.pastOrders;
