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

export interface LeaveUpdatePayload {
  id: number;
  username: string;
  fromDate: string;
  toDate: string;
  reason: string;
}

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

export const updateMyLeave = createAsyncThunk(
  'leaves/updateMyLeave',
  async (payload: LeaveUpdatePayload, thunkAPI) => {
    try {
      const { id, username, fromDate, toDate, reason } = payload;
      const res = await api.put(`/leaves/${id}?username=${encodeURIComponent(username)}`, {
        fromDate,
        toDate,
        reason,
      });
      return res as Leave; // backend returns LeaveResponse
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to update leave');
    }
  }
);

export const deleteMyLeave = createAsyncThunk(
  'leaves/deleteMyLeave',
  async ({ id, username }: { id: number; username: string }, thunkAPI) => {
    try {
      await api.del(`/leaves/${id}?username=${encodeURIComponent(username)}`);
      return { id };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to delete leave');
    }
  }
);

export const deleteLeaveAsAdmin = createAsyncThunk(
  'leaves/deleteLeaveAsAdmin',
  async ({ id }: { id: number }, thunkAPI) => {
    try {
      await api.del(`/leaves/${id}`);
      return { id };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to delete leave');
    }
  }
);

export const approveLeave = createAsyncThunk(
  'leaves/approveLeave',
  async ({ id }: { id: number }, thunkAPI) => {
    try {
      const res = await api.put(`/leaves/${id}/approve`, {}); // backend returns updated LeaveResponse
      return res as Leave;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to approve leave');
    }
  }
);

export const rejectLeave = createAsyncThunk(
  'leaves/rejectLeave',
  async ({ id }: { id: number }, thunkAPI) => {
    try {
      const res = await api.put(`/leaves/${id}/reject`, {});
      return res as Leave;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to reject leave');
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

    builder
        .addCase(updateMyLeave.fulfilled, (state, action: PayloadAction<Leave>) => {
            // replace the updated row in items
            const idx = state.items.findIndex((l) => l.id === action.payload.id);
            if (idx >= 0) state.items[idx] = action.payload;
        })
        .addCase(updateMyLeave.rejected, (state, action: any) => {
            state.listError = action.payload || 'Update failed';
        });

    builder
        // employee delete
        .addCase(deleteMyLeave.fulfilled, (state, action: PayloadAction<{ id: number }>) => {
            state.items = state.items.filter((l) => l.id !== action.payload.id);
            // optional: state.pageMeta.totalElements = Math.max(0, state.pageMeta.totalElements - 1);
        })
        .addCase(deleteMyLeave.rejected, (state, action: any) => {
            state.listError = action.payload || 'Delete failed';
        })

        // admin delete
        .addCase(deleteLeaveAsAdmin.fulfilled, (state, action: PayloadAction<{ id: number }>) => {
            state.items = state.items.filter((l) => l.id !== action.payload.id);
            // optional: state.pageMeta.totalElements = Math.max(0, state.pageMeta.totalElements - 1);
        })
        .addCase(deleteLeaveAsAdmin.rejected, (state, action: any) => {
            state.listError = action.payload || 'Delete failed';
        });

    builder
        // approve
        .addCase(approveLeave.fulfilled, (state, action: PayloadAction<Leave>) => {
            const idx = state.items.findIndex(l => l.id === action.payload.id);
            if (idx >= 0) state.items[idx] = action.payload; // status becomes APPROVED
        })
        .addCase(approveLeave.rejected, (state, action: any) => {
            state.listError = action.payload || 'Approve failed';
        })

        // reject
        .addCase(rejectLeave.fulfilled, (state, action: PayloadAction<Leave>) => {
            const idx = state.items.findIndex(l => l.id === action.payload.id);
            if (idx >= 0) state.items[idx] = action.payload; // status becomes REJECTED
        })
        .addCase(rejectLeave.rejected, (state, action: any) => {
            state.listError = action.payload || 'Reject failed';
        });

  },
});

export const { resetCreate, addLocal } = leavesSlice.actions;
export default leavesSlice.reducer;