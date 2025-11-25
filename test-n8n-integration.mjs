#!/usr/bin/env node

/**
 * n8n Integration Test Script
 * 
 * This script tests the integration between n8n workflow and your app
 * by inserting test sensor data and checking if alerts are generated.
 */

import { createClient } from '@supabase/supabase-js';

// Load environment variables
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://vuijjvzeesrvjlmelfjr.supabase.co';
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_KEY) {
  console.error('❌ VITE_SUPABASE_ANON_KEY not found in environment');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Test sensor data with threshold violations
const testSensorData = [
  {
    sensor_id: 'TEST-AQI-001',
    sensor_type: 'aqi',
    location: 'Downtown Test Area',
    area: 'Test District',
    value: 250, // Critical AQI level (>200)
    unit: 'AQI',
    metadata: {
      pm25: 180,
      pm10: 220,
      test: true
    },
    timestamp: new Date().toISOString()
  },
  {
    sensor_id: 'TEST-NOISE-001',
    sensor_type: 'noise',
    location: 'Market Street Test',
    area: 'Commercial Test',
    value: 95, // Critical noise level (>90 dB)
    unit: 'dB',
    metadata: {
      peak: 102,
      test: true
    },
    timestamp: new Date().toISOString()
  },
  {
    sensor_id: 'TEST-TRAFFIC-001',
    sensor_type: 'traffic',
    location: 'Main Boulevard Test',
    area: 'City Center Test',
    value: 85, // Warning level traffic
    unit: 'vehicles/min',
    metadata: {
      congestion: 'high',
      test: true
    },
    timestamp: new Date().toISOString()
  }
];

async function runTests() {
  console.log('🧪 n8n Integration Test Suite\n');
  console.log('================================\n');

  // Test 1: Check database connection
  console.log('Test 1: Checking database connection...');
  try {
    const { data, error } = await supabase.from('sensor_data').select('count').single();
    if (error) throw error;
    console.log('✅ Database connection successful\n');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }

  // Test 2: Check if tables exist
  console.log('Test 2: Checking required tables...');
  const tables = ['sensor_data', 'alerts', 'alert_thresholds', 'n8n_workflow_logs'];
  let allTablesExist = true;

  for (const table of tables) {
    try {
      const { error } = await supabase.from(table).select('*').limit(1);
      if (error) throw error;
      console.log(`  ✅ Table '${table}' exists`);
    } catch (error) {
      console.log(`  ❌ Table '${table}' not found or inaccessible`);
      allTablesExist = false;
    }
  }

  if (!allTablesExist) {
    console.error('\n❌ Some tables are missing. Please run the database migration first.');
    process.exit(1);
  }
  console.log();

  // Test 3: Check alert thresholds
  console.log('Test 3: Checking alert thresholds...');
  try {
    const { data, error } = await supabase
      .from('alert_thresholds')
      .select('*')
      .eq('is_active', true);

    if (error) throw error;
    
    if (data && data.length > 0) {
      console.log(`✅ Found ${data.length} active thresholds:`);
      data.forEach(t => {
        console.log(`  - ${t.metric_type}: critical=${t.critical_threshold}, warning=${t.warning_threshold}`);
      });
    } else {
      console.log('⚠️  No active thresholds found. n8n may not generate alerts.');
    }
    console.log();
  } catch (error) {
    console.error('❌ Failed to fetch thresholds:', error.message);
  }

  // Test 4: Get initial alert count
  console.log('Test 4: Getting initial alert count...');
  let initialAlertCount = 0;
  try {
    const { count, error } = await supabase
      .from('alerts')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', new Date(Date.now() - 60000).toISOString());

    if (error) throw error;
    initialAlertCount = count || 0;
    console.log(`✅ Current alerts (last 1 min): ${initialAlertCount}\n`);
  } catch (error) {
    console.error('❌ Failed to get alert count:', error.message);
  }

  // Test 5: Insert test sensor data
  console.log('Test 5: Inserting test sensor data...');
  try {
    const { data, error } = await supabase
      .from('sensor_data')
      .insert(testSensorData)
      .select();

    if (error) throw error;
    console.log(`✅ Inserted ${data.length} test sensor records\n`);

    data.forEach((sensor, i) => {
      console.log(`  ${i + 1}. ${sensor.sensor_type.toUpperCase()}: ${sensor.value} ${sensor.unit} (${sensor.location})`);
    });
    console.log();
  } catch (error) {
    console.error('❌ Failed to insert sensor data:', error.message);
    process.exit(1);
  }

  // Test 6: Check workflow logs
  console.log('Test 6: Checking n8n workflow status...');
  try {
    const { data, error } = await supabase
      .from('n8n_workflow_logs')
      .select('*')
      .order('executed_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    if (data) {
      const lastRun = new Date(data.executed_at);
      const minutesAgo = Math.floor((Date.now() - lastRun.getTime()) / 60000);
      
      console.log(`✅ Last workflow execution:`);
      console.log(`  - Time: ${lastRun.toLocaleString()} (${minutesAgo} min ago)`);
      console.log(`  - Status: ${data.status}`);
      console.log(`  - Alerts generated: ${data.alerts_generated || 0}`);
      console.log(`  - Sensors processed: ${data.sensors_processed || 0}`);

      if (minutesAgo > 2) {
        console.log('\n  ⚠️  Workflow hasn\'t run recently. Make sure n8n is active.');
      }
    } else {
      console.log('⚠️  No workflow executions found. n8n may not be running yet.');
    }
    console.log();
  } catch (error) {
    console.error('❌ Failed to check workflow logs:', error.message);
  }

  // Test 7: Wait and check for new alerts
  console.log('Test 7: Waiting for n8n to process data (60 seconds)...');
  console.log('   n8n runs every 30 seconds, so this might take a moment...\n');

  await new Promise(resolve => setTimeout(resolve, 60000));

  try {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .gte('created_at', new Date(Date.now() - 120000).toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;

    const newAlerts = (data?.length || 0) - initialAlertCount;

    if (newAlerts > 0) {
      console.log(`✅ SUCCESS! ${newAlerts} new alert(s) generated:\n`);
      
      data?.slice(0, newAlerts).forEach((alert, i) => {
        console.log(`  ${i + 1}. [${alert.alert_type.toUpperCase()}] ${alert.title}`);
        console.log(`     Category: ${alert.category}`);
        console.log(`     Area: ${alert.area}`);
        console.log(`     Status: ${alert.status}`);
        if (alert.ai_analysis) {
          console.log(`     AI Analysis: ${alert.ai_analysis.substring(0, 100)}...`);
        }
        console.log();
      });

      console.log('🎉 Integration test PASSED!');
      console.log('Your n8n workflow is successfully generating alerts.\n');
    } else {
      console.log('⚠️  No new alerts generated.');
      console.log('\nPossible reasons:');
      console.log('  1. n8n workflow is not active');
      console.log('  2. Thresholds are not configured correctly');
      console.log('  3. n8n encountered an error (check n8n logs)');
      console.log('  4. Test values didn\'t exceed thresholds\n');
    }
  } catch (error) {
    console.error('❌ Failed to check for new alerts:', error.message);
  }

  // Test 8: Cleanup
  console.log('Test 8: Cleaning up test data...');
  try {
    const { error } = await supabase
      .from('sensor_data')
      .delete()
      .in('sensor_id', testSensorData.map(s => s.sensor_id));

    if (error) throw error;
    console.log('✅ Test sensor data cleaned up\n');
  } catch (error) {
    console.log('⚠️  Could not clean up test data:', error.message);
  }

  console.log('================================');
  console.log('Test suite completed!\n');
}

// Run tests
runTests().catch(error => {
  console.error('\n❌ Test suite failed:', error);
  process.exit(1);
});
