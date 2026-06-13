import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Load .env from backend folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '../.env') });

const userId = process.argv[2];
if (!userId) {
  console.error('Usage: node makeSuperAdmin.js <user-uuid>');
  process.exit(1);
}

(async () => {
  try {
    const { supabase } = await import('../src/config/supabase.js');

    // Check if user already has super_admin role
    const { data: existing, error: selectErr } = await supabase
      .from('user_roles')
      .select('*')
      .eq('user_id', userId)
      .eq('role', 'super_admin')
      .limit(1);

    if (selectErr) {
      console.error('Select error:', selectErr);
      process.exit(1);
    }

    if (existing && existing.length > 0) {
      console.log(`User ${userId} already has role super_admin`);
      process.exit(0);
    }

    const { data, error } = await supabase
      .from('user_roles')
      .insert([{ user_id: userId, role: 'super_admin' }]);

    if (error) {
      console.error('Insert error:', error);
      process.exit(1);
    }

    console.log('Insert result:', data);
    console.log(`User ${userId} has been given role super_admin`);
    process.exit(0);
  } catch (err) {
    console.error('Unexpected error:', err);
    process.exit(1);
  }
})();
