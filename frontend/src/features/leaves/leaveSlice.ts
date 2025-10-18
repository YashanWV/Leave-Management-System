import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../lib/api';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Leave {
  id: number;                     
  employeeUsername: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: LeaveStatus;
}

export interface PageMeta {
  page: number;        
  size: number;
  totalPages: number;
  totalElements: number;
  sort?: string;       
}


interface LeavesState {
  items: Leave[];
  pageMeta: PageMeta;
  loadingList: boolean;
  listError: string | null;

  creating: boolean;
  createError: string | null;
}

const initialState: LeavesState = {
  items: [],
  pageMeta: { page: 0, size: 10, totalPages: 0, totalElements: 0, sort: 'id,desc' },
  loadingList: false,
  listError: null,

  creating: false,
  createError: null,
};

export const createLeave = createAsyncThunk(
  'leaves/createLeave',
  async (
    payload: { employeeUsername: string; fromDate: string; toDate: string; reason: string },
    thunkAPI
  ) => {
    try {
      const res = await api.post('/leaves', payload);
      return res as Leave;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to create leave');
    }
  }
);

export const fetchMyLeaves = createAsyncThunk(
  'leaves/fetchMyLeaves',
  async (
    args: { username: string; page?: number; size?: number; sort?: string },
    thunkAPI
  ) => {
    try {
      const state = (thunkAPI.getState() as any).leaves as LeavesState;
      const page = args.page ?? state.pageMeta.page ?? 0;
      const size = args.size ?? state.pageMeta.size ?? 10;
      const sort = args.sort ?? state.pageMeta.sort ?? 'id,desc';

      // backend expects "username" (your controller uses params={"username"})
      const res = await api.getPage('/leaves', {
        username: args.username,
        page,
        size,
        sort,
      });

      const content = res.content as Leave[];
      const meta: PageMeta = {
        page: res.number,
        size: res.size,
        totalPages: res.totalPages,
        totalElements: res.totalElements,
        sort,
      };
      return { content, meta };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to load my leaves');
    }
  }
);


export const fetchAllLeaves = createAsyncThunk(
  'leaves/fetchAllLeaves',
  async (
    args: { page?: number; size?: number; sort?: string } | undefined,
    thunkAPI
  ) => {
    try {
      const state = (thunkAPI.getState() as any).leaves as LeavesState;
      const page = args?.page ?? state.pageMeta.page ?? 0;
      const size = args?.size ?? state.pageMeta.size ?? 10;
      const sort = args?.sort ?? state.pageMeta.sort ?? 'id,desc';

      const res = await api.getPage('/leaves', { page, size, sort });

      // Spring Page structure
      const content = res.content as Leave[];
      const meta: PageMeta = {
        page: res.number,
        size: res.size,
        totalPages: res.totalPages,
        totalElements: res.totalElements,
        sort,
      };
      return { content, meta };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to load leaves');
    }
  }
);

const leavesSlice = createSlice({
  name: 'leaves',
  initialState,
  reducers: {
    resetCreate(state) {
      state.creating = false;
      state.createError = null;
    },
    addLocal(state, action: PayloadAction<Leave>) {
      state.items.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    // Create leave
    builder
      .addCase(createLeave.pending, (state) => {
        state.creating = true;
        state.createError = null;
      })
      .addCase(createLeave.fulfilled, (state, action: PayloadAction<Leave>) => {
        state.creating = false;
        state.items.unshift(action.payload);
      })
      .addCase(createLeave.rejected, (state, action: any) => {
        state.creating = false;
        state.createError = action.payload || 'Create failed';
      });

    // Employee list 
    builder
  .addCase(fetchMyLeaves.pending, (state) => {
    state.loadingList = true;
    state.listError = null;
  })
  .addCase(
    fetchMyLeaves.fulfilled,
    (state, action: PayloadAction<{ content: Leave[]; meta: PageMeta }>) => {
      state.loadingList = false;
      state.items = action.payload.content;
      state.pageMeta = action.payload.meta;
    }
  )
  .addCase(fetchMyLeaves.rejected, (state, action: any) => {
    state.loadingList = false;
    state.listError = action.payload || 'Failed to load';
  });

    // Admin list (paged)
    builder
      .addCase(fetchAllLeaves.pending, (state) => {
        state.loadingList = true;
        state.listError = null;
      })
      .addCase(
        fetchAllLeaves.fulfilled,
        (state, action: PayloadAction<{ content: Leave[]; meta: PageMeta }>) => {
          state.loadingList = false;
          state.items = action.payload.content;
          state.pageMeta = action.payload.meta;
        }
      )
      .addCase(fetchAllLeaves.rejected, (state, action: any) => {
        state.loadingList = false;
        state.listError = action.payload || 'Failed to load';
      });
  },
});

export const { resetCreate, addLocal } = leavesSlice.actions;
export default leavesSlice.reducer;