import axios from 'axios';
import { getTrustopeConfig } from '../utils/trustope.config.js';

class TrustopePaymentService {
    static getConfig() {
        const config = getTrustopeConfig();
        if (!config.userToken) {
            throw new Error('Trustope user token not configured');
        }
        return config;
    }

    static async createOrder({ customerMobile, amount, orderId, redirectUrl, remark1, remark2 }) {
        const { baseUrl, userToken } = this.getConfig();

        const payload = {
            customer_mobile: String(customerMobile).trim(),
            user_token: userToken,
            amount: String(amount),
            order_id: String(orderId).trim(),
        };

        if (redirectUrl) payload.redirect_url = String(redirectUrl).trim();
        if (remark1) payload.remark1 = String(remark1).trim();
        if (remark2) payload.remark2 = String(remark2).trim();

        try {
            const response = await axios.post(`${baseUrl}/create-order`, payload, {
                timeout: 15000,
            });
            const body = response.data;
            if (body?.status === false) {
                return {
                    success: false,
                    statusCode: 400,
                    message: body?.message || 'Trustope order creation failed',
                    data: body,
                };
            }
            return {
                success: true,
                statusCode: response.status,
                data: body,
            };
        } catch (error) {
            console.error('[TrustopePayment] Create Order Error:', error?.response?.data || error.message);
            throw {
                success: false,
                statusCode: error?.response?.status || 500,
                message: error?.response?.data?.message || error.message || 'Failed to create Trustope order',
                data: error?.response?.data,
            };
        }
    }

    static async checkOrderStatus({ orderId }) {
        const { baseUrl, userToken } = this.getConfig();

        try {
            const response = await axios.post(`${baseUrl}/check-order-status`, {
                user_token: userToken,
                order_id: String(orderId).trim(),
            }, {
                timeout: 15000,
            });
            return {
                success: true,
                statusCode: response.status,
                data: response.data,
            };
        } catch (error) {
            console.error('[TrustopePayment] Check Order Status Error:', error?.response?.data || error.message);
            throw {
                success: false,
                statusCode: error?.response?.status || 500,
                message: error?.response?.data?.message || error.message || 'Failed to check Trustope order status',
                data: error?.response?.data,
            };
        }
    }
}

export default TrustopePaymentService;
