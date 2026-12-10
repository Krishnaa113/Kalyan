import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { postApi } from '../../../shared/services/api';
import { deleteSecureItem, setSecureItem } from '../../../shared/services/storage/keychain';
import { clearProfile } from '../../profile/store/profileSlice';

export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async (data, { rejectWithValue }) => {
        try {
            const response = await postApi('auth/send-otp', data);
            console.log('Login user thunk response ---> ', response.data)
            if (response?.data?.success) {
                return response?.data;
            } else {
                throw response?.data?.message;
            }
        } catch (error) {
            console.log('Login user thunk error --->', error)
            return rejectWithValue(error);
        }
    }
);

export const verifyOtp = createAsyncThunk(
    'auth/verifyOtp',
    async (data, { rejectWithValue, dispatch }) => {
        try {
            const response = await postApi('auth/verify-otp', data);
            console.log('Verify OTP thunk response ---> ', response.data)
            const { token, user } = response?.data?.data || {};
            if (!token && !user) throw 'Invalid authentication response';
            await setSecureItem({ service: 'ACCESS_TOKEN', username: user?._id, value: token });
            return { token, user, success: response.data?.success, message: response.data?.message };
        } catch (error) {
            console.log('Verify OTP thunk error --->', error)
            return rejectWithValue(error);
        }
    }
);

export const logoutUser = createAsyncThunk(
    'auth/logoutUser',
    async (data, { dispatch, rejectWithValue }) => {
        try {
            const response = await postApi('auth/logout', data);
            console.log('Logout user thunk response ---> ', response.data)
            await deleteSecureItem({ service: 'ACCESS_TOKEN' });
            dispatch(clearProfile());
            return response?.data;
        } catch (error) {
            console.log('Logout user thunk error --->', error)
            // Even if API fails, we should clear local data
            await deleteSecureItem({ service: 'ACCESS_TOKEN' });
            dispatch(clearProfile());
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    isAuthenticated: false,
    loading: false,
    error: null,
    otpSent: false,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setAuthenticated: (state, action) => {
            state.isAuthenticated = action.payload;
        },
        resetAuthState: (state) => {
            state.loading = false;
            state.error = null;
            state.otpSent = false;
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state) => {
                state.loading = false;
                state.otpSent = true;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(verifyOtp.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(verifyOtp.fulfilled, (state) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(verifyOtp.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(logoutUser.pending, (state) => {
                state.loading = true;
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.loading = false;
                state.isAuthenticated = false;
            })
            .addCase(logoutUser.rejected, (state) => {
                state.loading = false;
                state.isAuthenticated = false;
            });
    },
});


export const { resetAuthState, setAuthenticated } = authSlice.actions;
export default authSlice.reducer;

