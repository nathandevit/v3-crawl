import axios from 'axios';
import { USER_AGENT } from '../../../../utils.js';

const WEB_URL = 'https://travel.com.vn';

function decodeToken(token) {
  try {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
  } catch {
    return undefined;
  }
}

function isTravelToken(token) {
  const payload = decodeToken(token);
  return payload?.n === 'web_travel' && String(payload?.w || '').includes('travel.com.vn');
}

export async function discoverAuth() {
  const { data: html } = await axios.get(`${WEB_URL}/tours`, {
    timeout: 30000,
    headers: { Accept: 'text/html', 'User-Agent': USER_AGENT }
  });

  const chunks = [...new Set([...html.matchAll(/\/_next\/static\/chunks\/[^"']+\.js/g)].map(([url]) => url))];

  for (const chunk of chunks) {
    const { data: js } = await axios.get(`${WEB_URL}${chunk}`, { timeout: 30000 });
    const token = (js.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g) || []).find(isTravelToken);
    if (token) {
      const payload = decodeToken(token);
      return { token, clientId: payload.c };
    }
  }

  throw new Error('Could not auto-detect Vietravel token.');
}
