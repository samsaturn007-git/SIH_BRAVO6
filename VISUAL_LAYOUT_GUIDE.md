# 📐 Visual Layout Guide - Source Identification Page

## 🎨 Complete Page Layout

```
╔═══════════════════════════════════════════════════════════════════════╗
║                         HEADER SECTION                                ║
╠═══════════════════════════════════════════════════════════════════════╣
║  🔵 Delhi-NCR Pollution Source Identification                        ║
║  Real-time air quality monitoring • 40 Active Monitoring Stations    ║
║                                                                       ║
║  [🟢 Live Data] [🔬 Show Correlations] [📥 Export Report]           ║
╠═══════════════════════════════════════════════════════════════════════╣
║  ┌─────────┬─────────┬─────────┬─────────┬─────────┬─────────┐     ║
║  │ Total   │ Active  │ Avg AQI │Critical │  Good   │ Strong  │     ║
║  │ Stations│ Stations│         │Stations │ Quality │  Corr   │     ║
║  │   40    │   38    │   156   │    8    │    5    │   12    │     ║
║  └─────────┴─────────┴─────────┴─────────┴─────────┴─────────┘     ║
╚═══════════════════════════════════════════════════════════════════════╝

╔═══════════════════════════════════════════════════════════════════════╗
║              🆕 CORRELATION ANALYSIS (Toggleable)                     ║
╠═══════════════════════════════════════════════════════════════════════╣
║  📊 Average Pollutant Levels Across All Stations                     ║
║  ┌─────────────────────────────────────────────────────────────────┐ ║
║  │                                                                   │ ║
║  │  200│                                                             │ ║
║  │     │     ██                                                      │ ║
║  │  150│     ██        ██                                            │ ║
║  │     │     ██        ██                                            │ ║
║  │  100│     ██        ██        ██                                  │ ║
║  │     │     ██        ██        ██        ██                        │ ║
║  │   50│     ██        ██        ██        ██        ██        ██    │ ║
║  │     │     ██        ██        ██        ██        ██        ██    │ ║
║  │    0└─────┴─────────┴─────────┴─────────┴─────────┴─────────┴──  │ ║
║  │        PM2.5     PM10      NO₂       SO₂       O₃        CO      │ ║
║  └─────────────────────────────────────────────────────────────────┘ ║
╠═══════════════════════════════════════════════════════════════════════╣
║  🔬 Pollutant Correlation Analysis                    15 Pairs       ║
║  ┌─────────────────┬─────────────────┬─────────────────┐            ║
║  │ PM2.5 vs PM10   │ PM2.5 vs NO₂    │ PM2.5 vs SO₂    │            ║
║  │ r = 0.850 🟢    │ r = 0.620 🔵    │ r = 0.450 🟠    │            ║
║  │ Very Strong     │ Strong          │ Moderate        │            ║
║  │                 │                 │                 │            ║
║  │    •  •         │      •          │   •             │            ║
║  │  •      •       │    •   •        │     •  •        │            ║
║  │    •  •  •      │  •       •      │ •       •       │            ║
║  │  •        •     │    •     •      │   •   •         │            ║
║  │    •    •       │      •   •      │     •           │            ║
║  │                 │                 │                 │            ║
║  │ 38 stations [⛶] │ 38 stations [⛶] │ 38 stations [⛶] │            ║
║  └─────────────────┴─────────────────┴─────────────────┘            ║
║  ┌─────────────────┬─────────────────┬─────────────────┐            ║
║  │ PM2.5 vs O₃     │ PM2.5 vs CO     │ PM10 vs NO₂     │            ║
║  │ r = -0.320 🔴   │ r = 0.710 🔵    │ r = 0.780 🔵    │            ║
║  │ Weak Negative   │ Strong          │ Strong          │            ║
║  │                 │                 │                 │            ║
║  │  •    •         │    •  •         │      •          │            ║
║  │    •            │  •      •       │    •   •        │            ║
║  │      •  •       │    •  •  •      │  •       •      │            ║
║  │    •            │  •        •     │    •     •      │            ║
║  │  •      •       │    •    •       │      •   •      │            ║
║  │                 │                 │                 │            ║
║  │ 38 stations [⛶] │ 38 stations [⛶] │ 38 stations [⛶] │            ║
║  └─────────────────┴─────────────────┴─────────────────┘            ║
║  ... (9 more correlation pairs in same format)                       ║
╠═══════════════════════════════════════════════════════════════════════╣
║  📚 Correlation Strength Guide                                       ║
║  ┌──────────┬──────────┬──────────┬──────────┬──────────┐           ║
║  │🟢 Very   │🔵 Strong │🟠 Moderate│🔴 Weak   │⚪ Very   │           ║
║  │  Strong  │          │          │          │  Weak    │           ║
║  │ |r| > 0.8│0.6-0.8   │0.4-0.6   │0.2-0.4   │< 0.2     │           ║
║  └──────────┴──────────┴──────────┴──────────┴──────────┘           ║
║  ℹ️ Positive (r>0): Pollutants increase together                     ║
║     Negative (r<0): One increases as other decreases                ║
╚═══════════════════════════════════════════════════════════════════════╝

╔═══════════════════════════════════════════════════════════════════════╗
║                      INTERACTIVE MAP                                  ║
╠═══════════════════════════════════════════════════════════════════════╣
║  ┌─────────────────────────────────────────────────────────────────┐ ║
║  │                                                                   │ ║
║  │                    🗺️ Delhi-NCR Region                           │ ║
║  │                                                                   │ ║
║  │         📍 Station 1 (AQI: 156)                                  │ ║
║  │                                                                   │ ║
║  │                    📍 Station 2 (AQI: 142)                       │ ║
║  │                                                                   │ ║
║  │    📍 Station 3 (AQI: 189)                                       │ ║
║  │                                                                   │ ║
║  │                         📍 Station 4 (AQI: 201)                  │ ║
║  │                                                                   │ ║
║  │  [Heatmap overlay showing pollution concentration]               │ ║
║  │  [Buffer rings around each station]                              │ ║
║  │                                                                   │ ║
║  └─────────────────────────────────────────────────────────────────┘ ║
╚═══════════════════════════════════════════════════════════════════════╝

╔═══════════════════════════════════════════════════════════════════════╗
║                    MAIN CONTENT (3-Column Layout)                     ║
╠═══════════╦═══════════════════════════════════════╦═══════════════════╣
║  LEFT     ║         CENTER                        ║      RIGHT        ║
║  SIDEBAR  ║      STATION LIST                     ║   STATION DETAIL  ║
╠═══════════╬═══════════════════════════════════════╬═══════════════════╣
║ 🔍 Search ║  📍 Monitoring Stations    38 of 40   ║  📍 Selected      ║
║ ┌───────┐ ║  ┌──────────┬──────────┐              ║  Station          ║
║ │ [___] │ ║  │ Station 1│ Station 2│              ║                   ║
║ └───────┘ ║  │ AQI: 156 │ AQI: 142 │              ║  Anand Vihar     ║
║           ║  │ 🟠 Moderate│ 🟠 Moderate│            ║  East Delhi      ║
║ 🎨 Select ║  │ ▁▂▃▄▅▆▇█ │ ▁▂▃▄▅▆▇█ │              ║                   ║
║ Pollutant ║  └──────────┴──────────┘              ║  ┌─────────────┐ ║
║ ┌───────┐ ║  ┌──────────┬──────────┐              ║  │     156     │ ║
║ │PM2.5 ✓│ ║  │ Station 3│ Station 4│              ║  │  Moderate   │ ║
║ │PM10   │ ║  │ AQI: 189 │ AQI: 201 │              ║  └─────────────┘ ║
║ │NO₂    │ ║  │ 🔴 Unhealthy│ 🔴 V.Unhealthy│       ║                   ║
║ │SO₂    │ ║  │ ▁▂▃▄▅▆▇█ │ ▁▂▃▄▅▆▇█ │              ║  Pollutants:     ║
║ │O₃     │ ║  └──────────┴──────────┘              ║  ◉ PM2.5: 85     ║
║ │CO     │ ║  ┌──────────┬──────────┐              ║  ◉ PM10: 142     ║
║ └───────┘ ║  │ Station 5│ Station 6│              ║  ◉ NO₂: 45       ║
║           ║  │ AQI: 98  │ AQI: 112 │              ║  ◉ SO₂: 12       ║
║ ⏱️ Time   ║  │ 🟡 Moderate│ 🟡 Moderate│            ║  ◉ O₃: 38        ║
║ Range     ║  │ ▁▂▃▄▅▆▇█ │ ▁▂▃▄▅▆▇█ │              ║  ◉ CO: 1.2       ║
║ ┌───────┐ ║  └──────────┴──────────┘              ║                   ║
║ │Live  ✓│ ║  ... (more stations)                  ║  Environment:    ║
║ │1 Hour │ ║                                        ║  🌡️ Temp: 28°C   ║
║ │6 Hours│ ║                                        ║  💧 Humidity: 65%║
║ │24Hours│ ║                                        ║  💨 Wind: 3.2m/s ║
║ └───────┘ ║                                        ║  🧭 Dir: 245°    ║
║           ║                                        ║                   ║
║ 🗺️ Map   ║                                        ║  Station Info:   ║
║ Layers    ║                                        ║  Code: DL-001    ║
║ ☑ Heatmap ║                                        ║  Type: Urban     ║
║ ☑ Rings   ║                                        ║  Coverage: 5km   ║
║           ║                                        ║  Updated: 2:45PM ║
║ ℹ️ Network║                                        ║                   ║
║ Status    ║                                        ║  [Download CSV]  ║
║ Area:25k² ║                                        ║                   ║
║ Acc: 98.5%║                                        ║                   ║
║ Freq: 5min║                                        ║                   ║
╚═══════════╩═══════════════════════════════════════╩═══════════════════╝
```

## 🎯 Section Breakdown

### 1. Header Section (Always Visible)
```
┌─────────────────────────────────────────┐
│ Title + Description                     │
│ [Live] [Show/Hide Corr] [Export]       │
│ [6 Stat Cards in Row]                  │
└─────────────────────────────────────────┘
Height: ~200px
```

### 2. Correlation Section (Toggleable)
```
┌─────────────────────────────────────────┐
│ Bar Chart (320px height)                │
├─────────────────────────────────────────┤
│ Scatter Plots Grid (3 columns)         │
│ - Row 1: 3 plots                        │
│ - Row 2: 3 plots                        │
│ - Row 3: 3 plots                        │
│ - Row 4: 3 plots                        │
│ - Row 5: 3 plots                        │
├─────────────────────────────────────────┤
│ Correlation Guide (150px height)       │
└─────────────────────────────────────────┘
Height: ~2,200px (when expanded)
Height: 0px (when collapsed)
```

### 3. Interactive Map (Always Visible)
```
┌─────────────────────────────────────────┐
│                                         │
│         Mapbox Map                      │
│    with Heatmap + Markers               │
│                                         │
└─────────────────────────────────────────┘
Height: 600px
```

### 4. Main Content (Always Visible)
```
┌──────┬────────────────┬──────────┐
│ Left │    Center      │  Right   │
│ 25%  │      50%       │   25%    │
│      │                │          │
│ Ctrl │   Stations     │ Details  │
│      │                │          │
└──────┴────────────────┴──────────┘
Height: Dynamic (min 800px)
```

## 📱 Responsive Breakpoints

### Desktop (1920px+)
```
Header: Full width, 6 cards in row
Correlations: 3-column grid
Map: Full width
Content: 25% | 50% | 25%
```

### Laptop (1280-1920px)
```
Header: Full width, 6 cards in row
Correlations: 3-column grid (smaller)
Map: Full width
Content: 25% | 50% | 25%
```

### Tablet (768-1280px)
```
Header: Full width, 3 cards per row (2 rows)
Correlations: 2-column grid
Map: Full width
Content: Stacked (Left, Center, Right)
```

### Mobile (<768px)
```
Header: Full width, 2 cards per row (3 rows)
Correlations: 1-column (full width)
Map: Full width
Content: Stacked (Left, Center, Right)
```

## 🎨 Color Coding

### AQI Severity
```
🟢 Good (0-50)         Green
🟡 Moderate (51-100)   Yellow
🟠 Unhealthy (101-150) Orange
🔴 Unhealthy (151-200) Red
🟣 Very Unhealthy (201-300) Purple
🟤 Hazardous (301+)    Maroon
```

### Correlation Strength
```
🟢 Very Strong (|r| > 0.8)    Green
🔵 Strong (0.6-0.8)           Blue
🟠 Moderate (0.4-0.6)         Orange
🔴 Weak (0.2-0.4)             Red
⚪ Very Weak (< 0.2)          Gray
```

### Pollutants
```
🔴 PM2.5  Red (#FF6B6B)
🟠 PM10   Orange (#FFA500)
🔵 NO₂    Cyan (#4ECDC4)
🟡 SO₂    Yellow (#FFE66D)
🟢 O₃     Green (#A8E6CF)
🔷 CO     Teal (#95E1D3)
```

## 🔄 State Transitions

### Show Correlations
```
1. User clicks "Show Correlations"
2. Button text changes to "Hide Correlations"
3. Button background changes to purple
4. Correlation section expands (0 → 2200px)
5. Bar chart fades in
6. Scatter plots fade in (staggered)
7. Guide fades in
Duration: 500ms
```

### Hide Correlations
```
1. User clicks "Hide Correlations"
2. Button text changes to "Show Correlations"
3. Button background changes to slate
4. Correlation section collapses (2200px → 0)
5. Content fades out
Duration: 500ms
```

### Expand Chart
```
1. User clicks maximize icon
2. Chart expands to full width (33% → 100%)
3. Other charts hide temporarily
4. Chart height increases (320px → 600px)
5. Axes and labels scale up
Duration: 300ms
```

## 📐 Spacing & Padding

```
Page Padding: 24px (1.5rem)
Section Gap: 32px (2rem)
Card Padding: 24px (1.5rem)
Grid Gap: 24px (1.5rem)
Element Gap: 16px (1rem)
Small Gap: 8px (0.5rem)
```

## 🎯 Z-Index Layers

```
Layer 10: Tooltips
Layer 9:  Expanded charts
Layer 8:  Modals
Layer 7:  Dropdowns
Layer 6:  Sticky headers
Layer 5:  Map markers
Layer 4:  Map overlay
Layer 3:  Cards
Layer 2:  Background patterns
Layer 1:  Base background
```

## 🖱️ Interactive Elements

### Hover States
- Cards: Border color change + shadow
- Buttons: Background color change
- Chart points: Tooltip appears
- Links: Color change + underline

### Click States
- Buttons: Scale down (0.95)
- Cards: Scale up (1.02)
- Chart expand: Smooth transition
- Toggle: Immediate state change

### Focus States
- Inputs: Ring color (blue)
- Buttons: Ring color (blue)
- Links: Outline visible
- Cards: Border highlight

## 📊 Data Visualization Specs

### Bar Chart
```
Width: 100%
Height: 320px
Bars: 6 (one per pollutant)
Bar Width: Auto (responsive)
Gap: 8px
Radius: 8px (top corners)
Grid: Horizontal lines
Axes: X (pollutants), Y (values)
```

### Scatter Plots
```
Width: 100% (of grid cell)
Height: 320px (default), 600px (expanded)
Points: 30-40 (stations)
Point Size: 50-400 (scaled by AQI)
Axes: X (pollutant 1), Y (pollutant 2)
Grid: Both axes
Labels: Pollutant names + units
```

## 🎨 Typography

```
Page Title: 36px, Bold, White
Section Title: 24px, Bold, White
Card Title: 18px, Bold, White
Body Text: 14px, Regular, Gray-300
Small Text: 12px, Regular, Gray-400
Labels: 11px, Medium, Gray-400
```

## ✨ Animation Timings

```
Fast: 150ms (hover, click)
Normal: 300ms (expand, collapse)
Slow: 500ms (section transitions)
Stagger: 50ms (list items)
```

---

**Use This Guide For**:
- Understanding page structure
- Planning modifications
- Debugging layout issues
- Responsive design reference
- Animation timing reference
