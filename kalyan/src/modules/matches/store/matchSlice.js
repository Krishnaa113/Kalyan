import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApi, postApi } from '../../../shared/services/api';

export const fetchBetHistory = createAsyncThunk(
    'match/fetchBetHistory',
    async ({ page = 1, limit = 10, status = '', isRefresh = false }, { getState, rejectWithValue, dispatch }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;

            if (!userId) {
                return rejectWithValue('User ID not found');
            }

            const params = {
                userId,
                ...(status && { status }),
                page,
                limit,
            };

            const response = await getApi(`bets/history`, { params });
            console.log('Bet History thunk response ---> ', response?.data);

            // Winnings are credited by the server when results are settled — never from the app.

            return response?.data;
        } catch (error) {
            console.log('Bet History thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

export const placeBet = createAsyncThunk(
    'match/placeBet',
    async (betData, { getState, dispatch, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;

            if (!userId) {
                return rejectWithValue('User ID not found');
            }

            const payload = {
                ...betData,
                userId,
            };

            const response = await postApi('bets/place', payload);
            console.log('Place Bet response ---> ', response?.data);

            // Success: Refresh bet history list
            dispatch(fetchBetHistory({ page: 1, isRefresh: true }));

            return response?.data;
        } catch (error) {
            console.log('Place Bet error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    betHistory: [],
    loading: false,
    refreshing: false,
    loadingMore: false,
    error: null,
    pagination: null,
    placeBetLoading: false,
};

const matchSlice = createSlice({
    name: 'match',
    initialState,
    reducers: {
        clearBetHistory: (state) => {
            state.betHistory = [];
            state.loading = false;
            state.refreshing = false;
            state.loadingMore = false;
            state.error = null;
            state.pagination = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Bet History
            .addCase(fetchBetHistory.pending, (state, action) => {
                const { isRefresh, page } = action.meta.arg;
                if (isRefresh) {
                    state.refreshing = true;
                } else if (page > 1) {
                    state.loadingMore = true;
                } else {
                    state.loading = true;
                }
                state.error = null;
            })
            .addCase(fetchBetHistory.fulfilled, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.loadingMore = false;

                const newHistory = action.payload?.data || [];
                const page = action.meta.arg?.page || 1;

                if (page > 1) {
                    state.betHistory = [...state.betHistory, ...newHistory];
                } else {
                    state.betHistory = newHistory;
                }

                state.pagination = action.payload?.pagination || null;
                state.error = null;
            })
            .addCase(fetchBetHistory.rejected, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.loadingMore = false;
                state.error = action.payload;
            })
            // Place Bet
            .addCase(placeBet.pending, (state) => {
                state.placeBetLoading = true;
                state.error = null;
            })
            .addCase(placeBet.fulfilled, (state) => {
                state.placeBetLoading = false;
                state.error = null;
            })
            .addCase(placeBet.rejected, (state, action) => {
                state.placeBetLoading = false;
                state.error = action.payload;
            });
    },
});

export const { clearBetHistory } = matchSlice.actions;
export default matchSlice.reducer;
