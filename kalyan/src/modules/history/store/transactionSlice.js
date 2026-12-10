import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApi } from '../../../shared/services/api';

export const fetchTransactions = createAsyncThunk(
    'transaction/fetchTransactions',
    async ({ page = 1, limit = 10, isRefresh = false, type = '' }, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';

            const queryParams = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString(),
            });

            if (type) {
                queryParams.append('type', type);
            }

            const response = await getApi(`wallet/transactions/${userId}?${queryParams}`);
            console.log(`${type || 'All'} transactions thunk response ---> `, response?.data);
            return response?.data;
        } catch (error) {
            console.log(`${type || 'All'} transactions thunk error ---> `, error);
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    transactions: [],
    loading: false,
    refreshing: false,
    loadingMore: false,
    error: null,
    pagination: null,
};

const transactionSlice = createSlice({
    name: 'transaction',
    initialState,
    reducers: {
        setTransactions: (state, action) => {
            state.transactions = action.payload;
        },
        clearTransactions: (state) => {
            state.transactions = [];
            state.loading = false;
            state.refreshing = false;
            state.loadingMore = false;
            state.error = null;
            state.pagination = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTransactions.pending, (state, action) => {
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
            .addCase(fetchTransactions.fulfilled, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.loadingMore = false;

                const newTransactions = action.payload?.data || [];
                const page = action.meta.arg?.page || 1;

                if (page > 1) {
                    state.transactions = [...state.transactions, ...newTransactions];
                } else {
                    state.transactions = newTransactions;
                }

                state.pagination = action.payload?.pagination || null;
                state.error = null;
            })
            .addCase(fetchTransactions.rejected, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.loadingMore = false;
                state.error = action.payload;
            });
    },
});

export const { clearTransactions, setTransactions } = transactionSlice.actions;
export default transactionSlice.reducer;
