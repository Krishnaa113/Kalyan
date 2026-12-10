import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchUserProfile } from '../../profile/store/profileSlice';
import { fetchUserWallet } from '../../wallet/store/walletSlice';
import { getApi } from '../../../shared/services/api';
import { fetchGames } from '../../games/store/gameSlice';
import { fetchNotifications } from '../../notification/store/notificationSlice';

export const fetchMarkets = createAsyncThunk(
    'home/fetchMarkets',
    async (group = 'home', { rejectWithValue }) => {
        try {
            console.log('[fetchMarkets] Calling API for group:', group);
            const response = await getApi('markets', { params: { group } });
            console.log('[fetchMarkets] Full response:', response);
            const data = response?.data?.data;
            console.log('[fetchMarkets] Markets data:', data);
            return { data, group };
        } catch (error) {
            console.error('[fetchMarkets] Error:', error);
            return rejectWithValue(error);
        }
    }
);

export const fetchHomeData = createAsyncThunk(
    'home/fetchHomeData',
    async (params, { dispatch, rejectWithValue }) => {
        try {
            const results = await Promise.allSettled([
                dispatch(fetchUserProfile()).unwrap(),
                dispatch(fetchUserWallet()).unwrap(),
                dispatch(fetchMarkets('home')).unwrap(),
                dispatch(fetchGames()).unwrap(),
                dispatch(fetchNotifications()).unwrap(),
            ]);

            const failed = results.find((r) => r.status === 'rejected');
            if (failed) {
                console.log('Home thunk partial failure ---> ', failed.reason);
            }

            const marketsResult = results[2];
            if (marketsResult?.status === 'rejected') {
                return rejectWithValue(marketsResult.reason);
            }

            return true;
        } catch (error) {
            console.log('Home thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    markets: [],
    homeMarkets: [],
    disawarMarkets: [],
    starlineMarkets: [],
    loading: false,
    refreshing: false,
    marketsLoading: false,
    error: null,
};

const homeSlice = createSlice({
    name: 'home',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchHomeData.pending, (state, action) => {
                const isRefresh = action.meta.arg?.isRefresh;
                if (isRefresh) {
                    state.refreshing = true;
                } else {
                    state.loading = true;
                }
                state.error = null;
            })
            .addCase(fetchHomeData.fulfilled, (state) => {
                state.loading = false;
                state.refreshing = false;
                state.error = null;
            })
            .addCase(fetchHomeData.rejected, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.error = action.payload;
            })
            .addCase(fetchMarkets.pending, (state) => {
                state.marketsLoading = true;
            })
            .addCase(fetchMarkets.fulfilled, (state, action) => {
                state.marketsLoading = false;
                const { data, group } = action.payload;
                if (group === 'disawar') {
                    state.disawarMarkets = data || [];
                } else if (group === 'starline') {
                    state.starlineMarkets = data || [];
                } else {
                    state.homeMarkets = data || [];
                    state.markets = data || [];
                }
            })
            .addCase(fetchMarkets.rejected, (state) => {
                state.marketsLoading = false;
            });
    },
});

export default homeSlice.reducer;
