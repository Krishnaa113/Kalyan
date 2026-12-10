import AsyncStorage from '@react-native-async-storage/async-storage'

/**
 * ASYNC STORAGE ADAPTER FOR REDUX-PERSIST
 * Replaces MMKV with AsyncStorage for better compatibility
 */

export const mmkvStorage = {
    /**
     * Set a value (must be string for redux-persist)
     */
    setItem(key, value) {
        try {
            return AsyncStorage.setItem(key, value)
        } catch (error) {
            console.error('[AsyncStorage setItem] error:', error)
            return Promise.reject(error)
        }
    },

    /**
     * Get a string value by key
     */
    getItem(key) {
        try {
            return AsyncStorage.getItem(key).then((value) => value ?? null)
        } catch (error) {
            console.error('[AsyncStorage getItem] error:', error)
            return Promise.reject(error)
        }
    },

    /**
     * Remove item by key
     */
    removeItem(key) {
        try {
            return AsyncStorage.removeItem(key)
        } catch (error) {
            console.error('[AsyncStorage removeItem] error:', error)
            return Promise.reject(error)
        }
    },
}
