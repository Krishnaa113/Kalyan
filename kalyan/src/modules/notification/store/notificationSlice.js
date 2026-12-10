import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApi, putApi } from '../../../shared/services/api';

export const fetchNotifications = createAsyncThunk(
    'notification/fetchNotifications',
    async ({ page = 1, limit = 10, isRefresh = false } = {}, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';

            const queryParams = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString(),
            });

            const response = await getApi(`notifications/${userId}?${queryParams}`);
            console.log('Notifications thunk response ---> ', response?.data);
            return response?.data;
        } catch (error) {
            console.log('Notifications thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

export const markNotificationsSeen = createAsyncThunk(
    'notification/markNotificationsSeen',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { profile } = getState();
            const userId = profile?.user?._id;
            if (!userId) throw 'User ID not found';

            const response = await putApi(`notifications/mark-seen/${userId}`);
            console.log('Mark Seen response ---> ', response?.data);
            return response?.data;
        } catch (error) {
            console.log('Mark Seen error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    notifications: [],
    unseenCount: 0,
    loading: false,
    refreshing: false,
    loadingMore: false,
    error: null,
    pagination: null,
};

const notificationSlice = createSlice({
    name: 'notification',
    initialState,
    reducers: {
        setNotifications: (state, action) => {
            state.notifications = action.payload;
        },
        clearNotifications: (state) => {
            state.notifications = [];
            state.unseenCount = 0;
            state.loading = false;
            state.refreshing = false;
            state.loadingMore = false;
            state.error = null;
            state.pagination = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotifications.pending, (state, action) => {
                const { isRefresh, page } = action.meta.arg || {};
                if (isRefresh) {
                    state.refreshing = true;
                } else if (page > 1) {
                    state.loadingMore = true;
                } else {
                    state.loading = true;
                }
                state.error = null;
            })
            .addCase(fetchNotifications.fulfilled, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.loadingMore = false;

                const newNotifications = action.payload?.data || [];
                const page = action.meta.arg?.page || 1;

                if (page > 1) {
                    state.notifications = [...state.notifications, ...newNotifications];
                } else {
                    state.notifications = newNotifications;
                }

                state.pagination = action.payload?.pagination || null;
                state.unseenCount = action.payload?.unseenCount || 0;
                state.error = null;
            })
            .addCase(fetchNotifications.rejected, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.loadingMore = false;
                state.error = action.payload;
            })
            .addCase(markNotificationsSeen.fulfilled, (state) => {
                state.unseenCount = 0;
            });
    },
});

export const { clearNotifications, setNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
