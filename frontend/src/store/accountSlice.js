import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axiosInstance';
 
export const fetchAccounts = createAsyncThunk('account/fetchAll', async () => {
  const res = await api.get('/api/accounts/');
  return res.data;
});
 
const accountSlice = createSlice({
  name: 'account',
  initialState: { accounts: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccounts.pending, (state) => { state.loading = true; })
      .addCase(fetchAccounts.fulfilled, (state, action) => {
        state.loading = false;
        state.accounts = action.payload;
      })
      .addCase(fetchAccounts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  }
});
 
export default accountSlice.reducer;
