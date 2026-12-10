export const getPay0Config = () => ({
    baseUrl: (process.env.PAY0_BASE_URL || 'https://api.pay0.shop/apiv1').replace(/\/+$/, ''),
    apiKey: process.env.PAY0_API_KEY || '',
    secret: process.env.PAY0_SECRET || '',
    redirectUrl: process.env.PAY0_REDIRECT_URL || process.env.API_PUBLIC_URL || '',
});
