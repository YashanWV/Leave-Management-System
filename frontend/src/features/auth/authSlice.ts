import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';

export type Role = 'ADMIN' | 'EMPLOYEE' | null;

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  username: string | null;
  role: Role;
  loading: boolean;
  error: string | null;
}

// ✅ Step 1: Rehydrate from localStorage at startup
const persistedAuth = localStorage.getItem('auth');
const initialState: AuthState = persistedAuth
  ? JSON.parse(persistedAuth)
  : {
      isAuthenticated: false,
      token: null,
      username: null,
      role: null,
      loading: false,
      error: null,
    };

// Async thunk for /api/login
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: { username: string; password: string }, thunkAPI) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      return await res.json(); // { token, username, role }
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearSession(state) {
      Object.assign(state, {
        isAuthenticated: false,
        token: null,
        username: null,
        role: null,
        error: null,
      });
      localStorage.removeItem('auth');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.username = action.payload.username;
        state.role = action.payload.role;
        // ✅ Step 2: Save current state in localStorage
        localStorage.setItem(
          'auth',
          JSON.stringify({
            isAuthenticated: true,
            token: state.token,
            username: state.username,
            role: state.role,
          })
        );
      })
      .addCase(loginUser.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
      });
  },
});

export const { clearSession } = authSlice.actions;
export default authSlice.reducer;