# Map View Layout Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                  ENVIRONMENTAL MONITORING SYSTEM                         │
│                                         Map View Page                                    │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌──────────────┬──────────────────────────────────────────────────────┬──────────────────┐
│              │                                                      │                  │
│  LEFT        │              CENTER MAP AREA                         │  RIGHT           │
│  SIDEBAR     │                                                      │  SIDEBAR         │
│  (320px)     │              (flex-1)                                │  (320px)         │
│              │                                                      │                  │
│ ┌──────────┐ │  ┌────────────────────────────────────────────────┐  │ ┌──────────────┐ │
│ │Environmental│  │  ┌──────────────────────────────────────┐     │  │ │Precipitation │ │
│ │  Health   │ │  │  │ [City][District][Street][Building]   │     │  │ │              │ │
│ │           │ │  │  └──────────────────────────────────────┘     │  │ │ ☁️  💧  🌬️  │ │
│ │  92%      │ │  │                                                │  │ │ 5   65%  1010│ │
│ │           │ │  │                                                │  │ └──────────────┘ │
│ │ • Central │ │  │         ╔═══════════════════════╗              │  │                  │
│ │ • SW      │ │  │         ║                       ║              │  │ ┌──────────────┐ │
│ │ • SE      │ │  │         ║   DELHI NCR MAP       ║              │  │ │Rain Forecast │ │
│ │ • NW      │ │  │         ║                       ║              │  │ │              │ │
│ │ • NE      │ │  │         ║    🔴 🔴 🔴          ║              │  │ │   12 mm      │ │
│ │           │ │  │         ║    🔵   🟡           ║              │  │ │              │ │
│ │ ┌───────┐ │ │  │         ║                       ║              │  │ │  ╱╲╱╲╱╲     │ │
│ │ │ Trend │ │ │  │         ║   Sensor Markers      ║              │  │ │ ╱  ╲  ╲    │ │
│ │ │ Chart │ │ │  │         ║   with Polygons       ║              │  │ └──────────────┘ │
│ │ └───────┘ │ │  │         ║                       ║              │  │                  │
│ └──────────┘ │  │         ╚═══════════════════════╝              │  │ ┌──────────────┐ │
│              │  │                                                │  │ │Air Quality   │ │
│ ┌──────────┐ │  │  ┌──┐                                          │  │ │              │ │
│ │CO₂       │ │  │  │+ │  Zoom Controls                           │  │ │    AQI       │ │
│ │Emissions │ │  │  │− │                                          │  │ │     49       │ │
│ │          │ │  │  │🧭│                                          │  │ │              │ │
│ │ 122.7 Gg │ │  │  └──┘                                          │  │ │ • Central    │ │
│ │          │ │  │                                                │  │ │ • North East │ │
│ │ ▂▃▅▄▆    │ │  │                                                │  │ │ • North West │ │
│ │ Bar Chart│ │  │                                                │  │ │ • South East │ │
│ └──────────┘ │  │                                                │  │ │ • South West │ │
│              │  └────────────────────────────────────────────────┘  │ └──────────────┘ │
│ ┌──────────┐ │                                                      │                  │
│ │Water     │ │                                                      │ ┌──────────────┐ │
│ │Consumption│ │                                                      │ │Pollutants    │ │
│ │          │ │                                                      │ │              │ │
│ │ 320k m³  │ │                                                      │ │ PM2.5  ████  │ │
│ │          │ │                                                      │ │ PM10   █████ │ │
│ │ ▂▃▅▄▆    │ │                                                      │ │ NO2    ███   │ │
│ │ Bar Chart│ │                                                      │ │ SO2    ██    │ │
│ └──────────┘ │                                                      │ │ CO     █████ │ │
│              │                                                      │ └──────────────┘ │
└──────────────┴──────────────────────────────────────────────────────┴──────────────────┘

SIDEBAR NAVIGATION ITEM - MAP VIEW:
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│  ┌──────────────────────────────────────────────────────┐     │
│  │ 🗺️  Map View                                    [●] │  ← Active State
│  └──────────────────────────────────────────────────────┘     │
│                                                                │
│  Features:                                                     │
│  • Glassmorphism background                                   │
│  • Purple gradient overlay                                    │
│  • White active indicator bar on left                         │
│  • Icon rotates 5° on hover                                   │
│  • Slides right 6px on hover                                  │
│  • Smooth 0.2s transitions                                    │
│                                                                │
└────────────────────────────────────────────────────────────────┘

COLOR LEGEND:
🔴 Red Markers    - Critical/Poor Health (North West, Central, North East)
🔵 Blue Markers   - Good Health (South West)
🟡 Yellow Markers - Moderate Health (South East)

DESIGN ELEMENTS:
• Background: #0a0a0a (Near black)
• Sidebar BG: #111111 (Dark gray)
• Glassmorphism: rgba(26, 26, 26, 0.8) with backdrop-blur
• Accent Color: #3b82f6 (Blue)
• Charts: Recharts library
• Map: Mapbox GL (dark-v11 style)
```

## Sidebar States Visualization

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SIDEBAR NAVIGATION STATES                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  DEFAULT STATE:                                                         │
│  ┌──────────────────────────────┐                                      │
│  │ 🗺️  Map View                │  • Transparent background            │
│  └──────────────────────────────┘  • Gray text (rgba 255,255,255,0.85)│
│                                    • No border                          │
│                                                                         │
│  HOVER STATE:                                                           │
│  ┌──────────────────────────────┐                                      │
│  │   🗺️  Map View              │  • Slides right 6px + up 1px         │
│  └──────────────────────────────┘  • Light background (rgba 255,255,255,0.08)│
│                                    • Icon scales 1.1x + rotates 5°     │
│                                    • Purple glow shadow                 │
│                                                                         │
│  ACTIVE STATE:                                                          │
│  ┌──────────────────────────────┐                                      │
│ ▐│ 🗺️  Map View                │  • White gradient background         │
│ ▐└──────────────────────────────┘  • Bold white text (600 weight)      │
│ ▐                                  • White indicator bar (left edge)    │
│ ▐ ← Active indicator               • Backdrop blur effect               │
│                                    • Purple + white glow                │
│                                                                         │
│  COLLAPSED STATE:                                                       │
│  ┌────┐                                                                 │
│  │ 🗺️ │  [Tooltip: Map View]      • Icon only (44x44px)               │
│  └────┘                            • Circular shape                     │
│                                    • Scales 1.12x on hover              │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## Map Interaction Flow

```
USER JOURNEY:
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Login   │ →  │ Sidebar  │ →  │   Map    │ →  │ Interact │
│   Page   │    │  Click   │    │  Loads   │    │   with   │
│          │    │ Map View │    │          │    │  Sensors │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
                     ↓
              ┌─────────────┐
              │ Navigation  │
              │ Item Active │
              │ State       │
              └─────────────┘

MAP LAYERS (Bottom to Top):
1. Base Map (Mapbox dark-v11)
2. Region Polygons (GeoJSON with 0.4 opacity)
3. Region Borders (2px colored lines)
4. Sensor Markers (Pulsing circles)
5. Marker Labels (Tooltips)
6. UI Controls (Tabs, Zoom buttons)
```

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      DATA SOURCES                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Environmental Data  →  ┌──────────────┐                   │
│  CO₂ Emissions      →  │ MapView      │  →  Left Sidebar  │
│  Water Consumption  →  │ Component    │                    │
│                         └──────────────┘                    │
│                                ↓                            │
│  Map Configuration  →  ┌──────────────┐                    │
│  Sensor Locations   →  │ Mapbox GL    │  →  Center Map    │
│  Region Polygons    →  │ Integration  │                    │
│                         └──────────────┘                    │
│                                ↓                            │
│  Weather Data       →  ┌──────────────┐                    │
│  Air Quality        →  │ Recharts     │  →  Right Sidebar │
│  Pollutants         →  │ Visualizations│                   │
│                         └──────────────┘                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘

STATE MANAGEMENT:
┌──────────────┐
│ MapViewContext│  ← Shared state for map views
└──────┬───────┘
       │
       ├─→ selectedSensor
       ├─→ mapViewMode (2D/3D)
       └─→ viewState (zoom, position, etc.)
```
