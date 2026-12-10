import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();
const key = process.env.TRUSTOPE_API_KEY;
const paramsList = [
  { market_name: 'ALL' },
  { market_name: 'KALYAN', include_schedule: 1 },
  { market_name: 'KALYAN', with_timing: 1 },
  { list: 'markets' },
  { action: 'markets' },
];
for (const params of paramsList) {
  const res = await axios.get('https://result.trustope.com/api/results', {
    params: { ...params, api_key: key },
    headers: { 'X-API-Key': key },
    timeout: 15000,
    validateStatus: () => true,
  });
  const body = typeof res.data === 'string' ? res.data.slice(0, 150) : JSON.stringify(res.data).slice(0, 400);
  console.log(JSON.stringify(params), '->', res.status, body);
}
