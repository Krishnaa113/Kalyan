import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApi } from '../../../shared/services/api';

export const fetchGames = createAsyncThunk(
    'game/fetchGames',
    async (_, { rejectWithValue }) => {
        try {
            const response = await getApi('games');
            console.log('Games thunk response ---> ', response?.data);
            return response?.data?.data || [];
        } catch (error) {
            console.log('Games thunk error ---> ', error);
            return rejectWithValue(error);
        }
    }
);

const initialState = {
    games: [],
    loading: false,
    error: null,
};

const gameSlice = createSlice({
    name: 'game',
    initialState,
    reducers: {
        setGames: (state, action) => {
            state.games = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchGames.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchGames.fulfilled, (state, action) => {
                state.loading = false;
                state.games = action.payload;
            })
            .addCase(fetchGames.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { setGames } = gameSlice.actions;
export default gameSlice.reducer;
