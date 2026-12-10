import axios from 'axios';
import { getPay0Config } from '../utils/pay0.config.js';

class Pay0PaymentService {
    static getConfig() {
        const config = getPay0Config();
        if (!config.apiKey) {
            throw new Error('Pay0 API key not configured');
        }
        return config;
    }

    static async createOrder({ customerMobile, customerName, amount, orderId, redirectUrl, remark1, remark2 }) {
        const { baseUrl, apiKey, redirectUrl: defaultRedirectUrl } = this.getConfig();

        const payload = new URLSearchParams({
            customer_mobile: String(customerMobile || '').trim(),
            customer_name: String(customerName || 'KalyanBoss User').trim(),
            user_token: apiKey,
            amount: String(amount),
            order_id: String(orderId).trim(),
            redirect_url: String(redirectUrl || defaultRedirectUrl || 'https://kalyanapi.adexpert.online/api/v1').trim(),
        });

        if (remark1) payload.append('remark1', String(remark1).trim());
        if (remark2) payload.append('remark2', String(remark2).trim());

        try {
            const response = await axios.post(`${baseUrl}/create-order`, payload.toString(), {
                timeout: 15000,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            });

            const body = response.data;
            if (body?.status === false) {
                return {
                    success: false,
                    statusCode: 400,
                    message: body?.message || 'Pay0 order creation failed',
                    data: body,
                };
            }

            return {
                success: true,
                statusCode: response.status,
                data: body,
            };
        } catch (error) {
            console.error('[Pay0Payment] Create Order Error:', error?.response?.data || error.message);
            throw {
                success: false,
                statusCode: error?.response?.status || 500,
                message: error?.response?.data?.message || error.message || 'Failed to create Pay0 order',
                data: error?.response?.data,
            };
        }
    }

    static async checkOrderStatus({ orderId }) {
        const { baseUrl, apiKey } = this.getConfig();

        const payload = new URLSearchParams({
            user_token: apiKey,
            order_id: String(orderId).trim(),
        });

        try {
            const response = await axios.post(`${baseUrl}/check-order-status`, payload.toString(), {
                timeout: 15000,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            });

            return {
                success: true,
                statusCode: response.status,
                data: response.data,
            };
        } catch (error) {
            console.error('[Pay0Payment] Check Order Status Error:', error?.response?.data || error.message);
            throw {
                success: false,
                statusCode: error?.response?.status || 500,
                message: error?.response?.data?.message || error.message || 'Failed to check Pay0 order status',
                data: error?.response?.data,
            };
        }
    }
}

export default Pay0PaymentService;
