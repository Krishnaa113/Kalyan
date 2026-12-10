import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();
const key = process.env.TRUSTOPE_API_KEY;
for (const name of ['KARNATAKA NIGHT', 'KARNATKA NIGHT', 'KARNATAKA NITE']) {
  const res = await axios.get('https://result.trustope.com/api/results', {
    params: { market_name: name, api_key: key },
    headers: { 'X-API-Key': key },
    validateStatus: () => true,
  });
  const rows = (res.data?.results || []).slice(0, 3);
  console.log(name, 'count', res.data?.results?.length, rows.map(r => r.aankdo_date + ' ' + r.jodi));
}
