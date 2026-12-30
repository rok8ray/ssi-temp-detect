import { getStore } from '@netlify/blobs';

export default async (req, context) => {
  const store = getStore('pi-temp');

  // 1. Raspberry Pi sends temperature here (POST)
  if (req.method === 'POST') {
    try {
      const body = await req.json();
      const temp = body.temp;

      if (temp === undefined) {
        return new Response(JSON.stringify({ error: 'Missing temp field' }), { status: 400 });
      }

      const payload = {
        temp: temp,
        updatedAt: new Date().toISOString()
      };

      // Save it permanently in Netlify Blobs
      await store.setJSON('latest', payload);

      return new Response(JSON.stringify({ status: 'saved', data: payload }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 });
    }
  }

  // 2. Your index.html fetches the temperature here (GET)
  if (req.method === 'GET') {
    const data = await store.get('latest', { type: 'json' });
    return new Response(JSON.stringify(data || { temp: null, updatedAt: null }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response('Method Not Allowed', { status: 405 });
};
