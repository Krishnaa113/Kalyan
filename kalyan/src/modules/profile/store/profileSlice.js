import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApi, putMediaApi } from '../../../shared/services/api';

export const fetchUserProfile = createAsyncThunk(
    'profile/fetchUserProfile',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';
            const response = await getApi(`users/${userId}`);
            console.log('Profile thunk response ---> ', response?.data);
            return response?.data?.data;
        } catch (error) {
            console.log('Profile thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

export const updateUserProfile = createAsyncThunk(
    'profile/updateUserProfile',
    async (data, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';
            const response = await putMediaApi(`users/update/${userId}`, data);
            console.log('Profile update thunk response ---> ', response?.data);
            return response?.data;
        } catch (error) {
            console.log('Profile update thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    user: null,
    loading: false,
    error: null,
};

const profileSlice = createSlice({
    name: 'profile',
    initialState,
    reducers: {
        setProfile: (state, action) => {
            state.user = action.payload;
        },
        clearProfile: (state) => {
            state.user = null;
            state.loading = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchUserProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUserProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.error = null;
            })
            .addCase(fetchUserProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(updateUserProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateUserProfile.fulfilled, (state, action) => {
                state.loading = false;
                // If the update returns the updated user, update the state
                if (action.payload?.data) {
                    state.user = action.payload.data;
                }
                state.error = null;
            })
            .addCase(updateUserProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearProfile, setProfile } = profileSlice.actions;
export default profileSlice.reducer;