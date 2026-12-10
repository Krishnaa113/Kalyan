import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApi, postApi } from '../../../shared/services/api';

export const fetchUserWallet = createAsyncThunk(
    'wallet/fetchUserWallet',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';
            const response = await getApi(`wallet/${userId}`);
            console.log('Wallet thunk response ---> ', response?.data);
            return response?.data?.data;
        } catch (error) {
            console.log('Wallet thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

export const addMoneyToWallet = createAsyncThunk(
    'wallet/addMoneyToWallet',
    async (data, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';
            const response = await postApi(`wallet/add-money/${userId}`, data);
            console.log('Add money thunk response ---> ', response?.data);
            return response?.data;
        } catch (error) {
            console.log('Add money thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

export const withdrawMoney = createAsyncThunk(
    'wallet/withdrawMoney',
    async (data, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';
            const response = await postApi(`wallet/withdraw/${userId}`, data);
            console.log('Withdraw money thunk response ---> ', response?.data);
            return response?.data;
        } catch (error) {
            console.log('Withdraw money thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    wallet: null,
    loading: false,
    error: null,
};

const walletSlice = createSlice({
    name: 'wallet',
    initialState,
    reducers: {
        setWallet: (state, action) => {
            state.wallet = action.payload;
        },
        clearWallet: (state) => {
            state.wallet = null;
            state.loading = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchUserWallet.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUserWallet.fulfilled, (state, action) => {
                state.loading = false;
                state.wallet = action.payload;
                state.error = null;
            })
            .addCase(fetchUserWallet.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addMoneyToWallet.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addMoneyToWallet.fulfilled, (state, action) => {
                state.loading = false;
                // If the API returns updated wallet data, we can update it here
                if (action.payload?.data) {
                    state.wallet = action.payload.data;
                }
                state.error = null;
            })
            .addCase(addMoneyToWallet.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(withdrawMoney.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(withdrawMoney.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload?.data) {
                    state.wallet = action.payload.data;
                }
                state.error = null;
            })
            .addCase(withdrawMoney.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearWallet, setWallet } = walletSlice.actions;
export default walletSlice.reducer;
