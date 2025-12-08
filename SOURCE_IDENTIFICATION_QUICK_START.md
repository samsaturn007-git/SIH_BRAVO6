# Quick Start - Enhanced Source Identification Page

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd /Users/samueldsouza/Desktop/SIH_BRAVO6
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

### 3. Navigate to Source Identification
Open your browser and navigate to the Source Identification page from the app menu.

---

## 🗺️ Mapbox Configuration

Your Mapbox token is already configured in the component:
```
REDACTED
```

**Location**: `src/components/analytics/MapboxPollutionMap.tsx` (line 19)

---

## 🎨 New Features at a Glance

### **Interactive Map**
- **5 Map Styles**: Switch between Dark, Satellite, Streets, Outdoors, Navigation Night
- **3D Buildings**: Toggle 3D building visualization
- **Heatmap**: Pollution density overlay
- **Coverage Rings**: Station coverage radius
- **Animated Markers**: Pulse effects on active stations

### **Enhanced Station Cards**
- **Glass Morphism**: Semi-transparent cards with blur
- **Sparklines**: 24h trend visualization
- **Trend Indicators**: Improving/Worsening/Stable badges
- **Hover Effects**: Lift and scale animations
- **Color Coding**: Dynamic colors based on AQI severity

### **Detail Panel**
- **Radial Progress**: Circular charts for each pollutant
- **Environmental Cards**: Temperature, Humidity, Wind with icons
- **Station Info**: Complete metadata display
- **Export Button**: Download CSV reports

---

## 🎯 How to Use

### **Search Stations**
1. Type in the search bar at the top of the left panel
2. Results filter in real-time
3. Clear with the X button

### **Select Pollutant**
1. Click any pollutant button (PM2.5, PM10, NO₂, SO₂, O₃, CO)
2. Map markers update to show selected pollutant
3. Selected button glows with pollutant color

### **Change Time Range**
1. Click Live, 1 Hour, 6 Hours, or 24 Hours
2. Historical data loads (if available)
3. Live shows real-time with pulse indicator

### **Toggle Map Layers**
1. Use the toggle switches for:
   - Heatmap Overlay
   - Coverage Rings
2. Smooth animations show/hide layers

### **View Station Details**
1. **Click Map Marker** OR **Click Station Card**
2. Detail panel opens on the right
3. See complete information:
   - AQI with trend
   - All pollutant levels (radial charts)
   - Environmental conditions
   - Station metadata
4. Click X to close

### **Download Data**
1. Select a station
2. Click "Download CSV Report" button
3. CSV file downloads with all data

---

## 🎨 Customization

### **Change Map Style**
Edit `MapboxPollutionMap.tsx`:
```tsx
const [mapStyle, setMapStyle] = useState(MAP_STYLES.dark);
// Change to: satellite, streets, outdoors, navigationNight
```

### **Adjust Colors**
Edit pollutant colors in `SourceIdentificationPage.tsx`:
```tsx
const POLLUTANTS = [
  { id: 'pm25', name: 'PM2.5', unit: 'μg/m³', color: '#FF6B6B' },
  // Modify colors here
];
```

### **Modify Animations**
Edit animation durations in components:
```tsx
transition={{ duration: 0.3 }} // Adjust timing
```

---

## 📱 Responsive Behavior

### **Desktop (> 1024px)**
- 4-column grid layout
- Left sidebar: Controls
- Center: Station cards (2 columns)
- Right sidebar: Detail panel
- Full map at top

### **Tablet (640px - 1024px)**
- Stacked layout
- Controls at top
- 2-column station grid
- Detail panel below

### **Mobile (< 640px)**
- Single column
- Collapsible controls
- Single column cards
- Full-width detail panel

---

## 🔧 Troubleshooting

### **Map Not Loading**
1. Check internet connection
2. Verify Mapbox token is valid
3. Open browser console for errors
4. Try refreshing the page

### **Slow Performance**
1. Close other browser tabs
2. Disable browser extensions
3. Clear browser cache
4. Use Chrome or Firefox (recommended)

### **Data Not Showing**
1. Check CPCB data service status
2. Verify API endpoints in `cpcbPollution.ts`
3. Check browser console for fetch errors

### **Styling Issues**
1. Clear Tailwind build cache: `rm -rf .vite`
2. Restart dev server: `npm run dev`
3. Hard refresh browser: Ctrl+Shift+R (Cmd+Shift+R on Mac)

---

## 📊 Components Overview

### **Created Components**
```
src/components/
├── analytics/
│   ├── MapboxPollutionMap.tsx      # Main map component
│   └── EnhancedStationCard.tsx     # Station card with effects
└── visualizations/
    ├── RadialProgress.tsx           # Circular progress charts
    └── SparklineChart.tsx           # Mini line charts
```

### **Updated Pages**
```
src/pages/
└── SourceIdentificationPage.tsx    # Main page (redesigned)
```

---

## 🎯 Quick Tips

### **Performance**
- Use Live mode for real-time data
- Historical modes fetch additional data
- Close detail panel when not needed

### **Navigation**
- Use mouse wheel to zoom map
- Click and drag to pan map
- Double-click to zoom in quickly

### **Keyboard Shortcuts** (Coming Soon)
- `Esc`: Close detail panel
- `Space`: Toggle heatmap
- `1-5`: Select pollutant
- `/`: Focus search

---

## 📖 Additional Resources

- **Mapbox GL JS Docs**: https://docs.mapbox.com/mapbox-gl-js/
- **Framer Motion Docs**: https://www.framer.com/motion/
- **Tailwind CSS Docs**: https://tailwindcss.com/docs

---

## 💡 Pro Tips

1. **Best View**: Use Dark map style for optimal contrast
2. **Quick Compare**: Click multiple stations rapidly to compare
3. **Trend Analysis**: Use 24h view with sparklines
4. **Export Data**: Download CSV for offline analysis
5. **Mobile**: Use landscape mode for better map view

---

## 🎉 Enjoy Your Enhanced Dashboard!

The Source Identification Page now provides a **world-class** pollution monitoring experience with:
- ✨ Beautiful visualizations
- 🗺️ Interactive Mapbox integration
- 📊 Advanced data insights
- 🎨 Modern glass morphism design
- ⚡ Smooth animations

**Happy Monitoring! 🌍💨📈**
