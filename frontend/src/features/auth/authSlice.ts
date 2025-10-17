import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type Role = 'ADMIN' | 'EMPLOYEE' | null;

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
    userId: string | null;
  role: Role;
}

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
    userId: null,
  role: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setSession: (state, action: PayloadAction<{ token: string; username: string; role: Role }>) => {
            state.isAuthenticated = true;
            state.token = action.payload.token;
            state.userId = action.payload.username;
            state.role = action.payload.role;
        },
        clearSession: (state) => {  
            state.isAuthenticated = false;
            state.token = null;
            state.userId = null;
            state.role = null;
        },
    },
});

export const { setSession, clearSession } = authSlice.actions;

export default authSlice.reducer;

