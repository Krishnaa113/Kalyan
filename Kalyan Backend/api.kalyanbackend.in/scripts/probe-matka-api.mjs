import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();
const key = process.env.TRUSTOPE_API_KEY;
const urls = [
  ['POST', 'https://matka-api.com/api/v1/mapping-list', { token: key }],
  ['POST', 'https://matka-api.com/api/v1/mapping-list', { token: key, domain: 'result.trustope.com' }],
  ['POST', 'https://matka-api.com/api/v1/mapping-list', { token: key, domain_key: 'result.trustope.com' }],
  ['POST', 'https://matka-api.com/api/v1/market-list', { token: key }],
  ['POST', 'https://matka-api.com/api/v1/markets', { token: key }],
  ['GET', 'https://matka-api.com/api/v1/mapping-list', null],
];

for (const [method, url, body] of urls) {
  try {
    const res = method === 'POST'
      ? await axios.post(url, body, { timeout: 15000, validateStatus: () => true })
      : await axios.get(url, { params: { token: key }, timeout: 15000, validateStatus: () => true });
    const text = typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
    console.log(method, url, 'status', res.status, 'len', text.length, 'preview', text.slice(0, 200));
  } catch (e) {
    console.log('ERR', url, e.message);
  }
}
