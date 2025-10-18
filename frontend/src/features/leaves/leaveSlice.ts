import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../lib/api';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Leave {
  id: number;                     // we changed backend to auto-increment Long
  employeeUsername: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: LeaveStatus;
}

interface LeavesState {
  items: Leave[];
  creating: boolean;
  createError: string | null;
}

const initialState: LeavesState = {
  items: [],
  creating: false,
  createError: null,
};

// CREATE LEAVE 
export const createLeave = createAsyncThunk(
  'leaves/createLeave',
  async (payload: { employeeUsername: string; fromDate: string; toDate: string; reason: string }, thunkAPI) => {
    try {
      // backend expects ISO yyyy-MM-dd strings for dates (already strings here)
      const res = await api.post('/leaves', payload);
      return res as Leave;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to create leave');
    }
  }
);

// (Scaffold) list thunks for later once backend endpoints are added
export const fetchMyLeaves = createAsyncThunk('leaves/fetchMyLeaves', async () => {
  // return await api.get('/leaves?mine=true') // placeholder once backend exists
  return [] as Leave[];
});

export const fetchAllLeaves = createAsyncThunk('leaves/fetchAllLeaves', async () => {
  // return await api.get('/leaves') // placeholder once backend exists
  return [] as Leave[];
});

const leavesSlice = createSlice({
  name: 'leaves',
  initialState,
  reducers: {
    // allow flush/reset later if needed
    resetCreate(state) {
      state.creating = false;
      state.createError = null;
    },
    // helpful when backend list exists; for now we allow pushing just-created row
    addLocal(state, action: PayloadAction<Leave>) {
      state.items.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createLeave.pending, (state) => {
        state.creating = true;
        state.createError = null;
      })
      .addCase(createLeave.fulfilled, (state, action) => {
        state.creating = false;
        state.items.unshift(action.payload);
      })
      .addCase(createLeave.rejected, (state, action: any) => {
        state.creating = false;
        state.createError = action.payload || 'Create failed';
      })
      .addCase(fetchMyLeaves.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(fetchAllLeaves.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export const { resetCreate, addLocal } = leavesSlice.actions;
export default leavesSlice.reducer;