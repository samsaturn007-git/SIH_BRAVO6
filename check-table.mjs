#!/usr/bin/env node

/**
 * Check n8n_workflow_logs table structure
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vuijjvzeesrvjlmelfjr.supabase.co';
const SUPABASE_KEY = 'REDACTED';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function checkTable() {
  console.log('Checking n8n_workflow_logs table structure...\n');
  
  const { data, error } = await supabase
    .from('n8n_workflow_logs')
    .select('*')
    .limit(1);
  
  if (error) {
    console.log('❌ Error:', error.message);
    console.log('\n💡 The table might not exist yet, which is fine.');
    console.log('   Just run the SAFE migration SQL.\n');
  } else {
    console.log('✅ Table exists!');
    if (data && data.length > 0) {
      console.log('\nColumns in the table:');
      console.log(Object.keys(data[0]));
    } else {
      console.log('\nTable exists but is empty.');
    }
  }
}

checkTable();
