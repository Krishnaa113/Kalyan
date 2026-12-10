import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApi } from '../../../shared/services/api';

export const fetchLeaderboard = createAsyncThunk(
    'leaderboard/fetchLeaderboard',
    async (period = 'today', { rejectWithValue }) => {
        try {
            const response = await getApi(`leaderboard/get-leaderboard?period=${period}`);
            console.log(`Leaderboard (${period}) thunk response ---> `, response?.data);
            return response?.data;
        } catch (error) {
            console.log(`Leaderboard (${period}) thunk error ---> `, error);
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    leaderboard: [],
    loading: false,
    error: null,
};

const leaderboardSlice = createSlice({
    name: 'leaderboard',
    initialState,
    reducers: {
        clearLeaderboard: (state) => {
            state.leaderboard = [];
            state.loading = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchLeaderboard.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLeaderboard.fulfilled, (state, action) => {
                state.loading = false;
                state.leaderboard = action.payload?.data || [];
                state.error = null;
            })
            .addCase(fetchLeaderboard.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearLeaderboard } = leaderboardSlice.actions;
export default leaderboardSlice.reducer;
