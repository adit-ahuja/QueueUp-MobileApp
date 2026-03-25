import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  stallId:   null,
  stallName: null,
  eventId:   null,
  items: [],        // [{ id, name, price, qty, customisation }]
  coupon: null,     // { code, discount }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action) {
      const {stallId, stallName, eventId, item} = action.payload;

      // If adding from a different stall, clear cart first
      if (state.stallId && state.stallId !== stallId) {
        state.items    = [];
        state.coupon   = null;
      }
      state.stallId   = stallId;
      state.stallName = stallName;
      state.eventId   = eventId;

      const existing = state.items.find(i => i.id === item.id);
      if (existing) {
        existing.qty += 1;
      } else {
        state.items.push({...item, qty: 1});
      }
    },
    removeItem(state, action) {
      const {id} = action.payload;
      const existing = state.items.find(i => i.id === id);
      if (!existing) return;
      if (existing.qty > 1) {
        existing.qty -= 1;
      } else {
        state.items = state.items.filter(i => i.id !== id);
      }
      if (state.items.length === 0) {
        state.stallId   = null;
        state.stallName = null;
        state.eventId   = null;
        state.coupon    = null;
      }
    },
    applyCoupon(state, action) {
      state.coupon = action.payload; // { code, discount }
    },
    removeCoupon(state) {
      state.coupon = null;
    },
    clearCart(state) {
      state.items     = [];
      state.stallId   = null;
      state.stallName = null;
      state.eventId   = null;
      state.coupon    = null;
    },
  },
});

export const {addItem, removeItem, applyCoupon, removeCoupon, clearCart} = cartSlice.actions;
export default cartSlice.reducer;

// Selectors
export const selectCartItems     = state => state.cart.items;
export const selectCartStallName = state => state.cart.stallName;
export const selectCartCount     = state => state.cart.items.reduce((acc, i) => acc + i.qty, 0);
export const selectCartSubtotal  = state => state.cart.items.reduce((acc, i) => acc + i.price * i.qty, 0);
export const selectCartCoupon    = state => state.cart.coupon;
export const selectCartTotal     = state => {
  const sub      = state.cart.items.reduce((acc, i) => acc + i.price * i.qty, 0);
  const discount = state.cart.coupon?.discount ?? 0;
  const gst      = Math.round((sub - discount) * 0.05);
  return Math.max(0, sub - discount + gst);
};
