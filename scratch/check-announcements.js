const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const { data: tableData, error: tableError } = await supabase
    .from('announcements')
    .select('*')
    .limit(1);
  
  console.log('Announcements Data:', tableData);
  console.log('Error:', tableError);
}

run();
