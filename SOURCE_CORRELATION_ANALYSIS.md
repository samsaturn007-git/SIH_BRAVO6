# Pollution Source Correlation Analysis - Enhanced

## Overview
The Source Identification page has been **enhanced** with comprehensive **correlation analysis** between all pollution sources. All original features remain intact (map, station list, detailed views), with new correlation graphs added as a toggleable section. Users can now see scatter plots showing relationships between different pollutants across all monitoring stations.

## Key Features

### 0. **Toggle Correlation View**
- **Show/Hide Button**: Click "Show Correlations" to reveal the analysis section
- **Smooth Animation**: Correlation section expands/collapses smoothly
- **Non-Intrusive**: Original features remain fully functional
- **6th Stat Card**: New "Strong Correlations" metric in header

### 1. **Correlation Matrix View** (Toggleable)
- **15 Correlation Pairs**: All possible combinations of 6 pollutants (PM2.5, PM10, NO₂, SO₂, O₃, CO)
- **Scatter Plots**: Visual representation of relationships between pollutant pairs
- **Correlation Coefficient (r)**: Statistical measure of relationship strength (-1 to +1)
- **Color-Coded Strength**: Visual indicators for correlation strength

### 2. **Pollutant Averages Overview**
- **Bar Chart**: Shows average levels of all pollutants across all stations
- **Color-Coded**: Each pollutant has its unique color for easy identification
- **Units Displayed**: Shows proper units (μg/m³, ppb, ppm)

### 3. **Interactive Features**
- **Expand Charts**: Click maximize button to view any correlation in full screen
- **Grid/List Toggle**: Switch between grid and list view layouts
- **Live Data**: Real-time updates every 5 minutes
- **Hover Details**: Tooltip shows station name, AQI, and exact values

### 4. **Statistical Insights**
- **Correlation Strength**: Categorized as Very Strong, Strong, Moderate, Weak, Very Weak
- **Data Points**: Shows number of stations contributing to each correlation
- **Positive/Negative**: Indicates direction of relationship

## Correlation Strength Guide

| Strength | Range | Color | Meaning |
|----------|-------|-------|---------|
| Very Strong | \|r\| > 0.8 | Green | Very strong relationship |
| Strong | 0.6 < \|r\| ≤ 0.8 | Blue | Strong relationship |
| Moderate | 0.4 < \|r\| ≤ 0.6 | Orange | Moderate relationship |
| Weak | 0.2 < \|r\| ≤ 0.4 | Red | Weak relationship |
| Very Weak | \|r\| ≤ 0.2 | Gray | Very weak/no relationship |

## Understanding Correlations

### Positive Correlation (r > 0)
- Both pollutants increase together
- Example: PM2.5 and PM10 often show strong positive correlation
- Suggests common sources or related formation processes

### Negative Correlation (r < 0)
- One pollutant increases as the other decreases
- Example: O₃ might decrease when NO₂ increases (titration effect)
- Indicates competing chemical processes

### No Correlation (r ≈ 0)
- No linear relationship between pollutants
- Independent sources or formation mechanisms

## Layout Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│ Header: Delhi-NCR Pollution Source Identification                  │
│ Stats: Total | Active | Avg AQI | Critical | Good | Correlations   │
│ Buttons: [Live Data] [Show/Hide Correlations] [Export Report]      │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ 🔽 CORRELATION ANALYSIS SECTION (Toggleable - Click to Show/Hide)  │
├─────────────────────────────────────────────────────────────────────┤
│ Average Pollutant Levels (Bar Chart)                                │
│ Shows: PM2.5, PM10, NO₂, SO₂, O₃, CO averages                      │
├─────────────────────────────────────────────────────────────────────┤
│ ┌──────────────┬──────────────┬──────────────┐                     │
│ │ PM2.5 vs PM10│ PM2.5 vs NO₂ │ PM2.5 vs SO₂ │                     │
│ │ Scatter Plot │ Scatter Plot │ Scatter Plot │                     │
│ │ r = 0.XXX    │ r = 0.XXX    │ r = 0.XXX    │                     │
│ ├──────────────┼──────────────┼──────────────┤                     │
│ │ ... (15 total correlation pairs)            │                     │
│ └──────────────┴──────────────┴──────────────┘                     │
├─────────────────────────────────────────────────────────────────────┤
│ Correlation Strength Guide & Legend                                 │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ Interactive Map with Heatmap & Buffer Rings                         │
└─────────────────────────────────────────────────────────────────────┘

┌──────────────┬────────────────────────────────┬──────────────────┐
│ Left Sidebar │ Center: Station List           │ Right: Details   │
├──────────────┼────────────────────────────────┼──────────────────┤
│ • Search     │ Grid of Station Cards          │ Selected Station │
│ • Pollutant  │ - AQI Badge                    │ - AQI Display    │
│ • Time Range │ - Sparkline                    │ - Pollutants     │
│ • Map Layers │ - Quick Stats                  │ - Environment    │
│ • Network    │ - Click to Select              │ - Station Info   │
└──────────────┴────────────────────────────────┴──────────────────┘
```

## Technical Implementation

### Data Processing
```typescript
// Calculate Pearson correlation coefficient
const calculateCorrelation = (x: number[], y: number[]): number => {
  // Statistical formula for correlation
  // Returns value between -1 and +1
}

// Generate all pollutant pairs
for (let i = 0; i < POLLUTANTS.length; i++) {
  for (let j = i + 1; j < POLLUTANTS.length; j++) {
    // Create scatter plot data
    // Calculate correlation coefficient
  }
}
```

### Visualization
- **Library**: Recharts (ScatterChart, BarChart)
- **Responsive**: Adapts to screen size
- **Animated**: Smooth transitions with Framer Motion
- **Interactive**: Tooltips, expand/collapse, hover effects

## Use Cases

### 1. **Identify Common Sources**
- Strong positive correlations suggest shared emission sources
- Example: PM2.5 and PM10 from construction dust

### 2. **Understand Chemical Processes**
- Negative correlations reveal chemical reactions
- Example: O₃ formation vs NO₂ consumption

### 3. **Prioritize Interventions**
- Target pollutants with strong correlations
- Reducing one may reduce others

### 4. **Monitor Trends**
- Track how correlations change over time
- Identify seasonal patterns

### 5. **Validate Data Quality**
- Expected correlations confirm sensor accuracy
- Unexpected patterns may indicate issues

## What's New (Added Features)

| Feature | Description |
|---------|-------------|
| **Toggle Button** | Show/Hide correlation analysis without losing context |
| **6th Stat Card** | "Strong Correlations" count in header |
| **Bar Chart** | Average pollutant levels across all stations |
| **15 Scatter Plots** | All pollutant pair correlations |
| **Correlation Coefficients** | Statistical r values (-1 to +1) |
| **Expand/Collapse** | Full-screen view for any correlation chart |
| **Color-Coded Strength** | Visual indicators for correlation strength |
| **Correlation Guide** | Educational legend explaining interpretation |

## Original Features (Preserved)

| Feature | Status |
|---------|--------|
| **Interactive Map** | ✅ Fully functional with heatmap & buffer rings |
| **Station List** | ✅ Grid view with enhanced cards |
| **Search & Filter** | ✅ Search by name, location, district |
| **Pollutant Selector** | ✅ Choose which pollutant to visualize on map |
| **Time Range** | ✅ Live, 1h, 6h, 24h options |
| **Layer Controls** | ✅ Toggle heatmap and coverage rings |
| **Station Details** | ✅ Right sidebar with full station info |
| **Environmental Data** | ✅ Temperature, humidity, wind speed/direction |
| **Radial Progress** | ✅ Visual pollutant level indicators |
| **Network Status** | ✅ Coverage area, accuracy, update frequency |

## Performance

- **Data Points**: Up to 40 stations × 15 pairs = 600 data points
- **Update Frequency**: Every 5 minutes
- **Rendering**: Optimized with useMemo for calculations
- **Smooth Animations**: Framer Motion with staggered delays

## Future Enhancements

1. **Time-Series Correlations**: Show how correlations change over time
2. **Regional Analysis**: Filter correlations by district/area
3. **Export Data**: Download correlation matrices as CSV
4. **Heatmap View**: Alternative visualization of correlation matrix
5. **Predictive Models**: Use correlations for pollution forecasting
6. **Source Attribution**: Link correlations to specific emission sources

## Accessibility

- Color-blind friendly palette
- Text labels for all data points
- Keyboard navigation support
- Screen reader compatible
- High contrast mode available

---

**Last Updated**: December 8, 2025
**Version**: 2.0
**Status**: Production Ready
