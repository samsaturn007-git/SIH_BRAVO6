import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://vuijjvzeesrvjlmelfjr.supabase.co',
  'REDACTED'
);

console.log('Testing database connection...\n');

// Test 1: Basic query
console.log('1. Testing basic query...');
const { data: allAlerts, error: allError } = await supabase
  .from('alerts')
  .select('*');

if (allError) {
  console.log('❌ Error:', allError.message);
} else {
  console.log(`✅ Found ${allAlerts.length} total alerts`);
}

// Test 2: Query with filters (same as app)
console.log('\n2. Testing with app filters (status in active/acknowledged/resolved)...');
const { data: filteredAlerts, error: filterError } = await supabase
  .from('alerts')
  .select('*')
  .in('status', ['active', 'acknowledged', 'resolved'])
  .order('severity_level', { ascending: true })
  .order('created_at', { ascending: false });

if (filterError) {
  console.log('❌ Error:', filterError.message);
} else {
  console.log(`✅ Found ${filteredAlerts.length} alerts with app filters`);
  if (filteredAlerts.length > 0) {
    console.log('\nFirst alert:');
    console.log('  Title:', filteredAlerts[0].title);
    console.log('  Status:', filteredAlerts[0].status);
    console.log('  Type:', filteredAlerts[0].alert_type);
  }
}

// Test 3: Check alert statuses
console.log('\n3. Checking alert statuses...');
const { data: statusCheck, error: statusError } = await supabase
  .from('alerts')
  .select('id, title, status');

if (!statusError && statusCheck) {
  const statusCounts = statusCheck.reduce((acc, alert) => {
    acc[alert.status] = (acc[alert.status] || 0) + 1;
    return acc;
  }, {});
  console.log('Status counts:', statusCounts);
}
