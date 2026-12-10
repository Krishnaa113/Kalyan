import { combineReducers } from '@reduxjs/toolkit';
import authReducer from '../modules/auth/store/authSlice';
import homeReducer from '../modules/home/store/homeSlice';
import profileReducer from '../modules/profile/store/profileSlice';
import walletReducer from '../modules/wallet/store/walletSlice';
import transactionReducer from '../modules/history/store/transactionSlice';
import companyReducer from './slices/companySlice';
import bankReducer from '../modules/bank/store/bankSlice';
import gameReducer from '../modules/games/store/gameSlice';
import matchReducer from '../modules/matches/store/matchSlice';
import notificationReducer from '../modules/notification/store/notificationSlice';
import leaderboardReducer from '../modules/leaderboard/store/leaderboardSlice';

const rootReducer = combineReducers({
    auth: authReducer,
    company: companyReducer,
    home: homeReducer,
    profile: profileReducer,
    wallet: walletReducer,
    transaction: transactionReducer,
    bank: bankReducer,
    game: gameReducer,
    match: matchReducer,
    notification: notificationReducer,
    leaderboard: leaderboardReducer,
});

export default rootReducer;

