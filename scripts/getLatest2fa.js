import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '../.env') });

const { createClient } = await import('@supabase/supabase-js');
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Missing Supabase configuration in backend/.env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

const email = process.argv[2];
if (!email) {
  console.error('Usage: node getLatest2fa.js <email>');
  process.exit(1);
}

(async () => {
  const { data, error } = await supabase
    .from('two_factor_codes')
    .select('*')
    .eq('email', email)
    .order('created_at', { ascending: false })
    .limit(5);

  if (error) {
    console.error('Query error:', error);
    process.exit(1);
  }

  console.log('Latest 2FA codes for', email);
  console.table(data.map(d => ({ id: d.id, code: d.code, code_type: d.code_type, created_at: d.created_at, used: d.used })));
  process.exit(0);
})();
