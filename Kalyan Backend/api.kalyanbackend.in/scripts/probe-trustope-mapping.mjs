import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const key = process.env.TRUSTOPE_API_KEY;
if (!key) {
    console.error('TRUSTOPE_API_KEY missing');
    process.exit(1);
}

const domain = process.env.MATKA_API_DOMAIN || 'kalyanapi.adexpert.online';
const candidates = [
    { label: 'matka-api token body', method: 'POST', url: 'https://matka-api.com/api/v1/mapping-list', body: { token: key } },
    { label: 'matkaapi market_api', method: 'GET', url: 'https://www.matkaapi.com/mapi/market_api.php', params: { market: 'all', api_key: key, domain: domain } },
    { label: 'matkaapi mapping', method: 'GET', url: 'https://www.matkaapi.com/mapi/mapping_api.php', params: { api_key: key, domain: domain } },
    { label: 'trustope KALYAN', method: 'GET', url: 'https://result.trustope.com/api/results', params: { market_name: 'KALYAN', api_key: key } },
];

for (const c of candidates) {
    try {
        const res = c.method === 'POST'
            ? await axios.post(c.url, c.body, { headers: c.headers, timeout: 15000, validateStatus: () => true })
            : await axios.get(c.url, { params: c.params, headers: { 'X-API-Key': key, ...(c.headers || {}) }, timeout: 15000, validateStatus: () => true });
        const data = res.data;
        const list = Array.isArray(data?.data) ? data.data : Array.isArray(data?.markets) ? data.markets : Array.isArray(data?.results) ? data.results : null;
        console.log(c.label, 'http', res.status, 'status_code=', data?.status_code, 'count=', list?.length ?? 'n/a');
        if (list?.[0]) {
            const sample = list[0];
            console.log('  sample keys:', Object.keys(sample).join(', '));
            console.log('  sample:', JSON.stringify(sample).slice(0, 320));
        } else {
            console.log('  body:', JSON.stringify(data).slice(0, 320));
        }
    } catch (e) {
        console.log('ERR', c.label, e.response?.status, JSON.stringify(e.response?.data || e.message).slice(0, 200));
    }
}
