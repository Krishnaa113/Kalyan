import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { deleteApi, getApi, postApi } from '../../../shared/services/api';

export const fetchBankAccounts = createAsyncThunk(
    'bank/fetchBankAccounts',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';

            const response = await getApi(`wallet/bank-accounts/${userId}`);
            console.log('Bank accounts thunk response ---> ', response?.data);
            return response?.data?.data;
        } catch (error) {
            console.log('Bank accounts thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

export const addBankAccount = createAsyncThunk(
    'bank/addBankAccount',
    async (data, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';

            const response = await postApi(`wallet/bank-accounts/add/${userId}`, data);
            console.log('Add bank account thunk response ---> ', response?.data);
            return response?.data;
        } catch (error) {
            console.log('Add bank account thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

export const deleteBankAccount = createAsyncThunk(
    'bank/deleteBankAccount',
    async (bankAccountId, { rejectWithValue }) => {
        try {
            const response = await deleteApi(`wallet/bank-accounts/${bankAccountId}`);
            console.log('Delete bank account thunk response ---> ', response?.data);
            return { bankAccountId, data: response?.data };
        } catch (error) {
            console.log('Delete bank account thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    bankAccounts: [],
    loading: false,
    refreshing: false,
    error: null,
};

const bankSlice = createSlice({
    name: 'bank',
    initialState,
    reducers: {
        clearBankAccounts: (state) => {
            state.bankAccounts = [];
            state.loading = false;
            state.refreshing = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchBankAccounts.pending, (state, action) => {
                if (action.meta.arg?.isRefresh) {
                    state.refreshing = true;
                } else {
                    state.loading = true;
                }
                state.error = null;
            })
            .addCase(fetchBankAccounts.fulfilled, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.bankAccounts = action.payload || [];
                state.error = null;
            })
            .addCase(fetchBankAccounts.rejected, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.error = action.payload;
            })
            .addCase(addBankAccount.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addBankAccount.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload?.data) {
                    state.bankAccounts = [...state.bankAccounts, action.payload.data];
                }
                state.error = null;
            })
            .addCase(addBankAccount.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(deleteBankAccount.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteBankAccount.fulfilled, (state, action) => {
                state.loading = false;
                state.bankAccounts = state.bankAccounts.filter(
                    (account) => account._id !== action.payload.bankAccountId
                );
                state.error = null;
            })
            .addCase(deleteBankAccount.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearBankAccounts } = bankSlice.actions;
export default bankSlice.reducer;
