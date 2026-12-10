import axios from 'axios';
import { ENV } from '../../config/env';

class TrustopeService {
    static getBaseUrl() {
        return ENV.TRUSTOPE_BASE_URL;
    }

    static getUserToken() {
        return String(ENV.TRUSTOPE_USER_TOKEN || '').trim();
    }

    static getTimeout() {
        return 15000;
    }

    static assertConfigured() {
        if (!TrustopeService.getUserToken()) {
            const error = new Error('Trustope is not configured. Missing TRUSTOPE_USER_TOKEN');
            error.statusCode = 500;
            throw error;
        }
    }

    static async createOrder({ customerMobile, amount, orderId, redirectUrl, remark1, remark2 }) {
        TrustopeService.assertConfigured();

        const payload = {
            customer_mobile: String(customerMobile).trim(),
            user_token: TrustopeService.getUserToken(),
            amount: String(amount),
            order_id: String(orderId).trim()
        };

        if (redirectUrl) payload.redirect_url = String(redirectUrl).trim();
        if (remark1) payload.remark1 = String(remark1).trim();
        if (remark2) payload.remark2 = String(remark2).trim();

        return TrustopeService.post('/create-order', payload);
    }

    static async checkOrderStatus({ orderId }) {
        TrustopeService.assertConfigured();

        return TrustopeService.post('/check-order-status', {
            user_token: TrustopeService.getUserToken(),
            order_id: String(orderId).trim()
        });
    }

    static async post(path, payload) {
        const url = `${TrustopeService.getBaseUrl()}${path}`;

        try {
            const response = await axios.post(url, payload, {
                timeout: TrustopeService.getTimeout()
            });

            return {
                statusCode: response.status,
                data: response.data
            };
        } catch (error) {
            if (error.response) {
                const requestError = new Error(error.response.data?.message || 'Trustope API request failed');
                requestError.statusCode = error.response.status;
                requestError.responseData = error.response.data;
                throw requestError;
            }

            throw error;
        }
    }
}

export const createTrustopePayment = async ({
    amount,
    mobileNumber,
    orderId,
}) => {
    try {
        const result = await TrustopeService.createOrder({
            customerMobile: mobileNumber,
            amount,
            orderId,
        });
        console.log('Trustope Payment Success Response:', result);
        return result.data;
    } catch (error) {
        console.log('Trustope Payment Error Response:', error?.responseData || error.message);
        throw {
            status: 'error',
            message: error?.responseData?.message || error.message || 'Payment initiation failed'
        };
    }
};

export default TrustopeService;
