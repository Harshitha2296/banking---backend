import { createSlice } from '@reduxjs/toolkit';
 
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('access_token') || null,
    isAuthenticated: !!localStorage.getItem('access_token'),
    role: localStorage.getItem('role') || null,
  },
  reducers: {
    setCredentials: (state, action) => {
      const { access_token, refresh_token, role } = action.payload;
      state.token = access_token;
      state.isAuthenticated = true;
      state.role = role;
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      localStorage.setItem('role', role);
    },
    logout: (state) => {
      state.token = null;
      state.isAuthenticated = false;
      state.user = null;
      state.role = null;
      localStorage.clear();
    }
  }
});
 
export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
