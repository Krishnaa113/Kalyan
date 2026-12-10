import NetInfo from '@react-native-community/netinfo'
import axios from 'axios'
import { ENV, getApiBaseUrl, isLocalApiUrl } from '../config/env'
import { getSecureItem } from './storage/keychain'
import store from '../../store/store'

const API_BASE_URL = getApiBaseUrl()

console.log('[API] baseURL =', API_BASE_URL, '(env:', ENV.API_URL, ')')

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15 * 1000,
    headers: {
        "Content-Type": 'application/json'
    }
})


api.interceptors.request.use(
    async config => {
        const state = await NetInfo.fetch()
        // USB adb reverse to localhost works without real internet; don't block dev API calls.
        const isOnline = isLocalApiUrl(API_BASE_URL)
            ? state.isConnected !== false
            : state.isConnected && state.isInternetReachable !== false
        if (!isOnline) throw { message: 'No internet available' }


        const secureData = await getSecureItem({ service: 'ACCESS_TOKEN' })
        if (secureData?.value) {
            config.headers.Authorization = `Bearer ${secureData.value}`
        }

        config.metadata = { startTime: new Date() }
        return config
    },
    error => {
        return Promise.reject(error)
    }

)

api.interceptors.response.use(
    response => {
        const endTime = new Date()
        const startTime = response.config.metadata.startTime
        const duration = endTime - startTime

        // Adding requested timing keys
        response.api_call_time_ms = duration
        response.api_end_time = endTime.toISOString()

        if (response?.data?.cache) {
            // store.dispatch(setCacheData(response.data.cache))
        }
        // console.log('API INTERCEPTORS RESPONSE : ', response)
        return response
    },
    error => {
        const endTime = new Date()
        if (error?.config?.metadata?.startTime) {
            const duration = endTime - error.config.metadata.startTime
            error.api_call_time_ms = duration
            error.api_end_time = endTime.toISOString()
        }

        console.log('API INTERCEPTORS ERROR : ', error)
        let errorMessage

        const state = store.getState()
        const cacheData = state.auth.cacheData

        if (cacheData?.maintenanceStatus) return Promise.reject('Server under maintenance')

        // if (error?.response?.data === ERRORS.notfound && error.status === 404) {
        //     store.dispatch(setCacheData({ maintenanceStatus: true }))
        //     return Promise.reject('Server under maintenance')
        // }
        if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
            errorMessage = `Connection timeout. Check API: ${API_BASE_URL}`
        } else if (error?.message?.includes('Network Error') || error?.request?._response?.includes('Failed to connect')) {
            errorMessage = `Cannot reach server at ${API_BASE_URL}. USB: run "adb reverse tcp:5001 tcp:5001"`
        } else if (error.status === 404) {
            errorMessage = 'Requested resource not found'
        } else {
            errorMessage = error?.response?.data?.message || error?.response?.data?.error || error?.request?._response || error?.message || 'Something went wrong.'
        }
        return Promise.reject(errorMessage)
    }
)

export const getApi = async (endpoint, params) => {
    try {
        return await api.get(endpoint, params)
    } catch (error) {
        throw error
    }
}


export const postApi = async (endpoint, data) => {
    try {
        return await api.post(endpoint, data)
    } catch (error) {
        throw error
    }
}

export const postMediaApi = async (endpoint, data) => {
    try {
        return await api.post(endpoint, data, {
            headers: {
                "Content-Type": 'multipart/form-data'
            }
        })
    } catch (error) {
        throw error
    }
}

export const putApi = async (endpoint, data) => {
    try {
        return await api.put(endpoint, data)
    } catch (error) {
        throw error
    }
}

export const putMediaApi = async (endpoint, data) => {
    try {
        return await api.put(endpoint, data, {
            headers: {
                "Content-Type": 'multipart/form-data'
            }
        })
    } catch (error) {
        throw error
    }
}

export const deleteApi = async (endpoint) => {
    try {
        return await api.delete(endpoint)
    } catch (error) {
        throw error
    }
}

export const verifyUTR = async ({ utrNumber, txnRef, amount, userId, isPending }) => {
    try {
        const payload = {
            utrNumber,
            txnRef,
            amount,
            userId,
            isPending,
        };
        console.log('verifyUTR payload:', payload);
        const response = await postApi('/verify-utr', payload);
        console.log('verifyUTR response:', response.data);
        return response.data;
    } catch (error) {
        console.log('verifyUTR error:', error);
        throw error;
    }
}