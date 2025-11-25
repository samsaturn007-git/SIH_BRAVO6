#!/usr/bin/env node

/**
 * Quick Diagnostic Script - Check why no alerts are showing
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vuijjvzeesrvjlmelfjr.supabase.co';
const SUPABASE_KEY = 'REDACTED';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function diagnose() {
  console.log('🔍 ALERT SYSTEM DIAGNOSTIC\n');
  console.log('=' .repeat(50));

  // 1. Check database connection
  console.log('\n1️⃣  Testing database connection...');
  try {
    const { data, error } = await supabase.from('alerts').select('count').limit(1);
    if (error) {
      console.log('❌ Database connection failed:', error.message);
      console.log('   → Check if Supabase project is active');
      console.log('   → Verify SUPABASE_URL and ANON_KEY in .env\n');
      return;
    }
    console.log('✅ Database connection successful\n');
  } catch (err) {
    console.log('❌ Error connecting to database:', err.message);
    return;
  }

  // 2. Check if alerts table exists and has data
  console.log('2️⃣  Checking alerts table...');
  try {
    const { data: alerts, error, count } = await supabase
      .from('alerts')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) {
      console.log('❌ Error querying alerts:', error.message);
      console.log('   → Table may not exist. Run database migration!\n');
      return;
    }

    console.log(`   Total alerts in database: ${count || 0}`);
    
    if (!alerts || alerts.length === 0) {
      console.log('⚠️  NO ALERTS FOUND in database!');
      console.log('\n   This is why your app shows no alerts.\n');
      console.log('   Solutions:');
      console.log('   1. Make sure n8n workflow is active and running');
      console.log('   2. Check if sensor_data table has recent data');
      console.log('   3. Insert test data (see below)\n');
    } else {
      console.log('✅ Found alerts! Here are the most recent:\n');
      alerts.forEach((alert, i) => {
        console.log(`   ${i + 1}. [${alert.alert_type.toUpperCase()}] ${alert.title}`);
        console.log(`      Status: ${alert.status} | Area: ${alert.area}`);
        console.log(`      Created: ${new Date(alert.created_at).toLocaleString()}`);
      });
      console.log('\n   → Alerts exist but may be filtered out in your app!');
      console.log('   → Check your filter settings in the UI\n');
    }
  } catch (err) {
    console.log('❌ Error:', err.message);
  }

  // 3. Check sensor_data
  console.log('3️⃣  Checking sensor_data table...');
  try {
    const { data, error, count } = await supabase
      .from('sensor_data')
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.log('⚠️  sensor_data table error:', error.message);
      console.log('   → Run database migration to create tables\n');
    } else {
      console.log(`   Total sensor records: ${count || 0}`);
      if (count === 0) {
        console.log('⚠️  No sensor data! n8n needs data to generate alerts.\n');
      } else {
        // Check recent data
        const { data: recentData } = await supabase
          .from('sensor_data')
          .select('*')
          .gte('timestamp', new Date(Date.now() - 5 * 60 * 1000).toISOString());
        
        console.log(`   Recent data (last 5 min): ${recentData?.length || 0} records`);
        if (!recentData || recentData.length === 0) {
          console.log('   ⚠️  No recent sensor data for n8n to process\n');
        } else {
          console.log('   ✅ Recent sensor data exists\n');
        }
      }
    }
  } catch (err) {
    console.log('⚠️  Error checking sensor_data:', err.message);
  }

  // 4. Check alert_thresholds
  console.log('4️⃣  Checking alert_thresholds...');
  try {
    const { data, error } = await supabase
      .from('alert_thresholds')
      .select('*')
      .eq('is_active', true);

    if (error) {
      console.log('⚠️  alert_thresholds error:', error.message);
      console.log('   → Run database migration!\n');
    } else if (!data || data.length === 0) {
      console.log('⚠️  No active thresholds configured!');
      console.log('   → n8n needs thresholds to know when to alert\n');
    } else {
      console.log(`✅ Found ${data.length} active thresholds:`);
      data.forEach(t => {
        console.log(`   - ${t.metric_type}: critical=${t.critical_threshold}, warning=${t.warning_threshold}`);
      });
      console.log();
    }
  } catch (err) {
    console.log('⚠️  Error:', err.message);
  }

  // 5. Check n8n workflow logs
  console.log('5️⃣  Checking n8n workflow status...');
  try {
    const { data, error } = await supabase
      .from('n8n_workflow_logs')
      .select('*')
      .order('executed_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.log('⚠️  n8n_workflow_logs error:', error.message);
      console.log('   → Table may not exist\n');
    } else if (!data) {
      console.log('⚠️  No n8n workflow executions found!');
      console.log('\n   ❌ n8n IS NOT RUNNING OR NOT CONFIGURED!\n');
      console.log('   This is likely the main issue.\n');
      console.log('   Steps to fix:');
      console.log('   1. Open your n8n instance');
      console.log('   2. Import the workflow from /n8n-smart-alert-workflow/');
      console.log('   3. Configure Supabase credentials (Service Role Key)');
      console.log('   4. Configure OpenAI credentials');
      console.log('   5. ACTIVATE the workflow (toggle switch)\n');
    } else {
      const lastRun = new Date(data.executed_at);
      const minutesAgo = Math.floor((Date.now() - lastRun.getTime()) / 60000);
      
      console.log('✅ n8n workflow is configured!');
      console.log(`   Last execution: ${lastRun.toLocaleString()} (${minutesAgo} min ago)`);
      console.log(`   Status: ${data.status}`);
      console.log(`   Alerts generated: ${data.alerts_generated || 0}`);
      console.log(`   Sensors processed: ${data.sensors_processed || 0}`);
      
      if (minutesAgo > 2) {
        console.log('\n   ⚠️  Workflow hasn\'t run recently!');
        console.log('   → Check if n8n workflow is ACTIVE (green toggle)\n');
      } else {
        console.log('\n   ✅ Workflow is running regularly\n');
      }
    }
  } catch (err) {
    console.log('⚠️  Error:', err.message);
  }

  // Summary and recommendations
  console.log('=' .repeat(50));
  console.log('\n📋 SUMMARY & NEXT STEPS:\n');
  
  const { count } = await supabase
    .from('alerts')
    .select('*', { count: 'exact', head: true });

  if (!count || count === 0) {
    console.log('❌ ROOT CAUSE: No alerts in database\n');
    console.log('🔧 QUICK FIX - Insert test data:\n');
    console.log('Run this SQL in Supabase SQL Editor:\n');
    console.log('---');
    console.log(`INSERT INTO sensor_data (sensor_id, sensor_type, location, area, value, unit, metadata, timestamp)
VALUES 
  ('TEST-AQI-001', 'aqi', 'Downtown Test', 'Central District', 250, 'AQI', '{"test": true}'::jsonb, NOW()),
  ('TEST-NOISE-001', 'noise', 'Market Street', 'Commercial', 95, 'dB', '{"test": true}'::jsonb, NOW()),
  ('TEST-TRAFFIC-001', 'traffic', 'Main Boulevard', 'City Center', 150, 'vehicles/min', '{"test": true}'::jsonb, NOW());`);
    console.log('---\n');
    console.log('Then wait 30-60 seconds for n8n to process.\n');
  } else {
    console.log('✅ Alerts exist in database!\n');
    console.log('🔧 Check your app:');
    console.log('   1. Look at the filter settings (Type, Status, Area)');
    console.log('   2. Check the date range filter');
    console.log('   3. Try clicking "Reset Filters" or "All" buttons');
    console.log('   4. Check browser console for errors (F12)\n');
  }
}

diagnose().catch(console.error);
