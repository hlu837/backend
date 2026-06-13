import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env');
  process.exit(1);
}

const apiUrl = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/buckets`;

(async () => {
  try {
    const res = await globalThis.fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
      },
    });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch(e) { console.error('Non-JSON response:', text); process.exit(1); }
    console.log('Status:', res.status);
    console.log('Response body:', JSON.stringify(data, null, 2));
    if (Array.isArray(data)) {
      console.log('Buckets:', data.map(b => ({ id: b.id, name: b.name, public: b.public })));
    }
  } catch (err) {
    console.error('Request error:', err);
    process.exit(1);
  }
})();
