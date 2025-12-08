# Region Data Reference

## Available Regions with Realistic Data

### Delhi Zones
| Region ID | AQI Base | CO2 (Gg) | Water (k m³) | Characteristics |
|-----------|----------|----------|--------------|-----------------|
| central-delhi | 135 | 465 | 120 | High traffic, commercial, government |
| north-delhi | 145 | 475 | 90 | Residential, industrial mix, high density |
| south-delhi | 115 | 445 | 95 | Residential, green cover, affluent |
| east-delhi | 155 | 485 | 80 | Industrial, high traffic, dense population |
| west-delhi | 130 | 460 | 85 | Mixed use, commercial, residential |
| new-delhi | 125 | 455 | 100 | Government, green cover, planned |

### NCR Cities
| Region ID | AQI Base | CO2 (Gg) | Water (k m³) | Characteristics |
|-----------|----------|----------|--------------|-----------------|
| noida | 140 | 470 | 110 | IT hub, planned, commercial |
| greater-noida | 135 | 465 | 105 | Planned, educational, developing |
| ghaziabad | 150 | 480 | 75 | Industrial, high density, pollution hotspot |
| gurugram | 145 | 475 | 115 | Corporate, high-rise, affluent |
| faridabad | 155 | 485 | 70 | Industrial, manufacturing, pollution hotspot |
| sonipat | 125 | 455 | 65 | Agricultural, developing, low density |
| meerut | 135 | 465 | 60 | Industrial, agricultural, traditional |

### Industrial Areas (High Pollution)
| Region ID | AQI Base | CO2 (Gg) | Water (k m³) | Characteristics |
|-----------|----------|----------|--------------|-----------------|
| mayapuri | 165 | 495 | 85 | Industrial, metal recycling, heavy pollution |
| naraina | 160 | 490 | 88 | Industrial, manufacturing, high pollution |
| bawana | 170 | 500 | 82 | Industrial, power plant, severe pollution |
| narela | 175 | 505 | 78 | Industrial, developing, severe pollution |
| wazirpur | 168 | 498 | 80 | Industrial, commercial, high pollution |
| okhla-industrial | 172 | 502 | 76 | Industrial, power plant, severe pollution |

### Landfills & Waste Zones (Hazardous)
| Region ID | AQI Base | CO2 (Gg) | Water (k m³) | Characteristics |
|-----------|----------|----------|--------------|-----------------|
| ghazipur-landfill | 185 | 515 | 72 | Landfill, methane emissions, hazardous |
| bhalswa | 180 | 510 | 74 | Landfill, waste processing, hazardous |
| okhla-landfill | 182 | 512 | 73 | Landfill, waste-to-energy, hazardous |

### Traffic Corridors
| Region ID | AQI Base | CO2 (Gg) | Water (k m³) | Characteristics |
|-----------|----------|----------|--------------|-----------------|
| ring-road | 148 | 478 | 92 | Traffic corridor, high vehicles, pollution hotspot |
| outer-ring-road | 152 | 482 | 88 | Traffic corridor, commercial, high pollution |
| nh-48 | 155 | 485 | 95 | Highway, heavy vehicles, pollution hotspot |
| dnd-flyway | 145 | 475 | 98 | Expressway, high speed, moderate pollution |
| ito-ashram | 150 | 480 | 90 | Traffic corridor, congestion, high pollution |
| dhaula-kuan-airport | 143 | 473 | 100 | Airport corridor, commercial, moderate pollution |

## AQI Categories

| AQI Range | Category | Health Impact |
|-----------|----------|---------------|
| 0-50 | Good | Air quality is satisfactory |
| 51-100 | Satisfactory | Acceptable for most people |
| 101-150 | Moderate | Sensitive groups may experience effects |
| 151-200 | Unhealthy | Everyone may begin to experience effects |
| 201-300 | Very Unhealthy | Health alert for everyone |
| 301-500 | Hazardous | Emergency conditions |

## Time-Based Variations

### Rush Hours (7-9 AM, 5-7 PM)
- AQI multiplier: **1.3x**
- CO2 multiplier: **1.3x**
- Reason: High traffic volume

### Night Time (12-5 AM)
- AQI multiplier: **0.7x**
- CO2 multiplier: **0.7x**
- Reason: Reduced traffic and industrial activity

### Weekends
- Overall multiplier: **0.85x**
- Reason: Less commercial activity and traffic

## Seasonal Variations

### Winter (November - February)
- AQI multiplier: **1.4x** (severe pollution)
- Temperature: **-5°C** adjustment
- Humidity: **-10%** adjustment
- Reason: Temperature inversion, crop burning, firecracker season

### Spring/Summer (March - May)
- AQI multiplier: **1.1x**
- Temperature: **+5°C** adjustment
- Humidity: **-15%** adjustment
- Reason: Dust storms, heat

### Monsoon (June - September)
- AQI multiplier: **0.7x** (rain clears pollution)
- Temperature: **+2°C** adjustment
- Humidity: **+20%** adjustment
- Reason: Rain washes away pollutants

### Autumn (October)
- AQI multiplier: **1.2x** (pollution rising)
- Temperature: **0°C** adjustment
- Humidity: **0%** adjustment
- Reason: Stubble burning begins

## Data Sources Priority

1. **Google Air Quality API** (Primary)
   - Most comprehensive pollutant data
   - Real-time updates
   - Requires API key

2. **OpenWeather API** (Secondary)
   - Weather data (temperature, humidity, wind)
   - AQI data (1-5 scale, converted to 0-500)
   - Requires API key

3. **World Air Quality Index** (Tertiary)
   - Global coverage
   - Community-driven
   - Requires API key

4. **Realistic Simulation** (Fallback)
   - Region-specific baselines
   - Time and seasonal adjustments
   - No API required
   - Still provides meaningful, realistic data
