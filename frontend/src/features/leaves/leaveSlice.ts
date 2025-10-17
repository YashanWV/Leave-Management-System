import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Leave {
    id: string;
    employeeName: string;
    fromDate: string;
    toDate: string;
    reason: string;
    status: LeaveStatus;
}

interface LeaveState {
    items: Leave[];
}

const initialState: LeaveState = {
    items: [],
};

const leaveSlice = createSlice({
    name: "leaves",
    initialState,
    reducers: {
        setLeaves: (state, action: PayloadAction<Leave[]>) => {
            state.items = action.payload;
        },
    },
});

export const { setLeaves } = leaveSlice.actions;

export default leaveSlice.reducer;