#!/usr/bin/env node

/**
 * Test if the app can read alerts (simulate what the app does)
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vuijjvzeesrvjlmelfjr.supabase.co';
const SUPABASE_KEY = 'REDACTED';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testAppQuery() {
  console.log('🧪 Testing app query (same as your React app uses)...\n');

  // This is EXACTLY what your app does
  try {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .order('severity_level', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      console.log('❌ Error:', error.message);
      console.log('   Code:', error.code);
      console.log('   Details:', error.details);
      console.log('\n💡 This means the app CANNOT read alerts due to RLS!');
      return;
    }

    if (!data || data.length === 0) {
      console.log('⚠️  Query succeeded but returned NO DATA');
      console.log('   This means RLS is blocking the app from reading alerts.\n');
      return;
    }

    console.log(`✅ SUCCESS! App can read ${data.length} alerts:\n`);
    data.forEach((alert, i) => {
      console.log(`${i + 1}. [${alert.alert_type}] ${alert.title}`);
    });

    console.log('\n🎉 The app SHOULD be showing these alerts!');
    console.log('\n📋 If you still don\'t see them in the UI:');
    console.log('   1. Open browser DevTools (F12)');
    console.log('   2. Go to Console tab');
    console.log('   3. Look for error messages');
    console.log('   4. Try hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)');
    console.log('   5. Check if you\'re on the Alerts page (/alerts)');

  } catch (err) {
    console.error('❌ Exception:', err.message);
  }
}

testAppQuery();
