import { mmkvStorage } from '../shared/services/storage/mmkvStorage';

const persistConfig = {
    key: 'kalyanboss_persist',
    storage: mmkvStorage,
    whitelist: ['auth', 'company', 'profile', 'wallet', 'transaction', 'deposit'],
    blacklist: [''],
};

export default persistConfig;
