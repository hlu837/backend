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

(async () => {
  try {
    const bucketName = 'marketplace-images';
    const { data, error } = await supabase.storage.from(bucketName).list('', { limit: 1 });
    if (error) {
      console.error(`Bucket "${bucketName}" list error:`, error);
    } else {
      console.log(`Bucket "${bucketName}" exists and is accessible. Sample items:`);
      console.table(data.map(d => ({ name: d.name, id: d.id, updated_at: d.updated_at })));
    }
  } catch (err) {
    console.error('Unexpected error listing bucket:', err);
  }
  process.exit(0);
})();
