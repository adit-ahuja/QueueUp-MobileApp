// src/store/slices/authSlice.js
import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  isAuthenticated: false,
  role:  null,   // 'customer' | 'stall_owner' | 'organiser'
  token: null,
  user:  null,   // { id, name, phone, role }
  phone: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setRole(state, action) {
      state.role = action.payload;
    },
    setPhone(state, action) {
      state.phone = action.payload;
    },
    loginSuccess(state, action) {
      const {token, user, role} = action.payload;
      state.isAuthenticated = true;
      state.token = token;
      state.user  = user;
      state.role  = role;
    },
    logout(state) {
      state.isAuthenticated = false;
      state.token = null;
      state.user  = null;
      state.role  = null;
      state.phone = null;
    },
  },
});

export const {setRole, setPhone, loginSuccess, logout} = authSlice.actions;
export default authSlice.reducer;

export const selectIsAuthenticated = state => state.auth.isAuthenticated;
export const selectRole            = state => state.auth.role;
export const selectUser            = state => state.auth.user;
export const selectToken           = state => state.auth.token;
