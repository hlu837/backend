import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '../.env') });

const { createClient } = await import('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

(async () => {
  try {
    const { data, error } = await supabase.from('storage.buckets').select('*');
    if (error) {
      console.error('Query error:', error);
      process.exit(1);
    }
    console.log('Buckets (storage.buckets):');
    console.table(data.map(b => ({ id: b.id, name: b.name, public: b.public })));
  } catch (err) {
    console.error('Unexpected error:', err);
    process.exit(1);
  }
})();
