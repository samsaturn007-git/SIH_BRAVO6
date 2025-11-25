#!/usr/bin/env node

/**
 * Quick Fix: Insert Test Alerts
 * This creates sample alerts directly in your database so you can see them immediately
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vuijjvzeesrvjlmelfjr.supabase.co';
const SUPABASE_KEY = 'REDACTED';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const testAlerts = [
  {
    alert_type: 'critical',
    severity_level: 1,
    category: 'Environmental',
    title: 'Critical Air Quality - Downtown Area',
    description: 'Air Quality Index has reached critical levels (250 AQI) in Downtown area, exceeding safe thresholds.',
    ai_analysis: 'The current AQI reading of 250 indicates hazardous air quality conditions. This level is dangerous for all population groups and outdoor activities should be avoided. Primary pollutants include PM2.5 particles at 180 µg/m³, significantly above the WHO guidelines of 25 µg/m³. The situation is exacerbated by current weather conditions with low wind speed preventing pollutant dispersion.',
    recommendations: [
      'Avoid all outdoor activities',
      'Keep windows and doors closed',
      'Use air purifiers indoors',
      'Issue public health advisory',
      'Monitor vulnerable populations (elderly, children, asthma patients)',
      'Consider temporary traffic restrictions'
    ],
    area: 'Central District',
    location: 'Downtown Area',
    source: 'AQI-SENSOR-001',
    sensor_value: 250,
    threshold_value: 150,
    status: 'active',
    priority: 1,
    metadata: {
      pm25: 180,
      pm10: 220,
      pollutant: 'PM2.5',
      test_data: true
    }
  },
  {
    alert_type: 'critical',
    severity_level: 1,
    category: 'Traffic',
    title: 'Severe Traffic Congestion - Main Boulevard',
    description: 'Extreme traffic volume detected on Main Boulevard (3,500 vehicles/hour), causing major delays and gridlock.',
    ai_analysis: 'Traffic volume has exceeded critical threshold by 17%. Current flow rate of 3,500 vehicles/hour is causing significant congestion across multiple intersections. Average travel speed has reduced to 15 km/h from normal 45 km/h. Estimated delay for commuters: 25-30 minutes. Analysis suggests potential incident or road work contributing to bottleneck at 5th Street intersection.',
    recommendations: [
      'Activate dynamic traffic signal coordination',
      'Deploy traffic officers to key intersections',
      'Send mobile alerts suggesting alternate routes (Highway 101, Park Avenue)',
      'Consider temporary lane reversals if incident confirmed',
      'Monitor for accidents or breakdowns',
      'Update navigation apps with real-time conditions'
    ],
    area: 'City Center',
    location: 'Main Boulevard (3rd to 8th Street)',
    source: 'TRAFFIC-CAM-045',
    sensor_value: 3500,
    threshold_value: 3000,
    status: 'active',
    priority: 1,
    metadata: {
      average_speed: 15,
      normal_speed: 45,
      affected_intersections: 5,
      estimated_delay_minutes: 27,
      test_data: true
    }
  },
  {
    alert_type: 'warning',
    severity_level: 2,
    category: 'Environmental',
    title: 'High Noise Levels - Market Street',
    description: 'Noise levels reaching 95 dB in Commercial Zone, above safe limits for extended exposure.',
    ai_analysis: 'Sustained noise levels of 95 dB detected in the Market Street commercial area over the past 2 hours. This exceeds OSHA workplace safety standards (90 dB for 8-hour exposure) and may cause hearing discomfort for pedestrians and workers. Peak levels reached 102 dB during rush hours. Likely sources include construction activity, heavy truck traffic, and outdoor entertainment venues.',
    recommendations: [
      'Investigate and identify primary noise sources',
      'Issue notices to establishments violating noise ordinances',
      'Consider temporary noise barriers near construction sites',
      'Monitor compliance with commercial noise regulations',
      'Schedule noise audits for nearby businesses',
      'Evaluate traffic routing options'
    ],
    area: 'Commercial Zone',
    location: 'Market Street (100-300 block)',
    source: 'NOISE-SENSOR-012',
    sensor_value: 95,
    threshold_value: 85,
    status: 'active',
    priority: 2,
    metadata: {
      peak_db: 102,
      duration_minutes: 120,
      time_of_day: 'evening_peak',
      test_data: true
    }
  },
  {
    alert_type: 'warning',
    severity_level: 2,
    category: 'Environmental',
    title: 'High Temperature Alert - Park Area',
    description: 'Temperature has reached 38°C with 85% humidity in Recreation area, creating dangerous heat conditions.',
    ai_analysis: 'Heat index combining 38°C temperature and 85% humidity creates a "feels like" temperature of approximately 45°C. This poses significant heat stress risks, particularly for outdoor workers, athletes, and vulnerable populations. Current conditions exceed the threshold for heat advisory. UV index is also elevated at level 9 (very high). Conditions expected to persist for next 3-4 hours.',
    recommendations: [
      'Issue heat advisory through emergency alert system',
      'Open public cooling centers and extend hours',
      'Increase park patrol frequency for welfare checks',
      'Ensure all public water fountains are operational',
      'Alert elderly care facilities and schools',
      'Advise postponing outdoor events',
      'Deploy mobile water distribution units'
    ],
    area: 'Recreation District',
    location: 'Central Park and surrounding areas',
    source: 'WEATHER-STATION-008',
    sensor_value: 38,
    threshold_value: 35,
    status: 'active',
    priority: 2,
    metadata: {
      humidity: 85,
      heat_index: 45,
      uv_index: 9,
      wind_speed: 5,
      test_data: true
    }
  },
  {
    alert_type: 'info',
    severity_level: 3,
    category: 'Infrastructure',
    title: 'Parking Capacity High - Shopping District',
    description: 'Parking occupancy at 82% in Shopping District. Approaching capacity limits.',
    ai_analysis: 'Current parking utilization has reached 82% across all public parking facilities in the Shopping District. While not critical, this indicates heavy usage during peak shopping hours. Overflow parking at Lot C is at 95% capacity. Based on historical patterns, capacity typically peaks at 88-92% during weekend afternoons. Recommend proactive visitor management to prevent saturation.',
    recommendations: [
      'Update parking availability on city website and apps',
      'Activate variable message signs for overflow lots',
      'Suggest Park & Ride options for visitors',
      'Coordinate with retail partners for employee parking',
      'Monitor for illegal parking in loading zones',
      'Consider temporary valet services for events'
    ],
    area: 'Shopping District',
    location: 'Commercial Parking Facilities',
    source: 'PARKING-SYSTEM-003',
    sensor_value: 82,
    threshold_value: 85,
    status: 'active',
    priority: 3,
    metadata: {
      total_spaces: 2400,
      occupied_spaces: 1968,
      lot_breakdown: {
        'Lot A': 78,
        'Lot B': 85,
        'Lot C': 95,
        'Street Parking': 72
      },
      test_data: true
    }
  }
];

async function insertTestAlerts() {
  console.log('🚨 Inserting Test Alerts...\n');

  try {
    // Check if alerts table exists
    const { error: checkError } = await supabase
      .from('alerts')
      .select('id')
      .limit(1);

    if (checkError) {
      console.log('❌ Error: alerts table does not exist!');
      console.log('   Message:', checkError.message);
      console.log('\n⚠️  You need to run the database migration first!');
      console.log('   See: URGENT_FIX_NO_ALERTS.md\n');
      return;
    }

    // Insert alerts
    const { data, error } = await supabase
      .from('alerts')
      .insert(testAlerts)
      .select();

    if (error) {
      console.log('❌ Error inserting alerts:', error.message);
      console.log('\nPossible issues:');
      console.log('  - Tables not created (run migration)');
      console.log('  - Permission issues');
      console.log('  - Database constraint violations\n');
      return;
    }

    console.log(`✅ Successfully inserted ${data.length} test alerts!\n`);
    
    data.forEach((alert, i) => {
      const icon = alert.alert_type === 'critical' ? '🔴' : 
                   alert.alert_type === 'warning' ? '🟠' : '🟢';
      console.log(`${icon} ${i + 1}. [${alert.alert_type.toUpperCase()}] ${alert.title}`);
      console.log(`   Category: ${alert.category} | Area: ${alert.area}`);
      console.log(`   Status: ${alert.status} | Created: ${new Date(alert.created_at).toLocaleString()}`);
      console.log();
    });

    console.log('🎉 Done! Now refresh your app to see the alerts.\n');
    console.log('📊 Alert Summary:');
    console.log(`   - Critical: 2`);
    console.log(`   - Warning: 2`);
    console.log(`   - Info: 1`);
    console.log(`   - Total: 5\n`);

  } catch (err) {
    console.log('❌ Unexpected error:', err.message);
  }
}

insertTestAlerts();
