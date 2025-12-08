# Map View Technical Implementation Guide

## Overview
This document provides technical implementation details for the Map View tab and page, including code snippets, styling patterns, and integration points.

---

## 1. Sidebar Navigation Implementation

### Navigation Item Configuration

**Location**: `/src/components/layout/enhanced/EnhancedSidebar.tsx` (Lines 161-192)

```typescript
const navigationItems = [
  { 
    icon: <FingerprintOutlinedIcon />, 
    label: 'Source Identification', 
    path: '/source-identification'
  },
  { 
    icon: <DashboardOutlinedIcon />, 
    label: 'Dashboard', 
    path: '/dashboard'
  },
  { 
    icon: <MapOutlinedIcon />,      // ← Map View Icon
    label: 'Map View',               // ← Map View Label
    path: '/map'                     // ← Route Path
  },
  // ... other items
];
```

### Styled Components

#### StyledDrawer (Sidebar Container)
```typescript
const StyledDrawer = styled(Drawer, {
  shouldForwardProp: (prop: string) => prop !== 'collapsed',
})<{ collapsed?: boolean }>(({ collapsed }) => ({
  width: collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH,
  flexShrink: 0,
  position: 'fixed',
  height: '100vh',
  zIndex: 1200,
  
  '& .MuiDrawer-paper': {
    width: collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH,
    boxSizing: 'border-box',
    
    // Glassmorphism effect
    background: 'rgba(108, 93, 211, 0.08)',
    backdropFilter: 'blur(24px)',
    borderRight: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '0 16px 16px 0',
    
    // Smooth transitions
    transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    
    // Performance optimizations
    overflowX: 'hidden',
    overflowY: 'auto',
    willChange: 'width, transform',
    
    // Multi-layered shadows
    boxShadow: '0 8px 32px rgba(108, 93, 211, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
    
    // Gradient overlay
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      background: `
        linear-gradient(135deg, 
          rgba(108, 93, 211, 0.25) 0%, 
          rgba(74, 62, 153, 0.15) 25%,
          rgba(61, 47, 127, 0.2) 50%,
          rgba(88, 75, 180, 0.18) 75%,
          rgba(108, 93, 211, 0.22) 100%
        )
      `,
      zIndex: -2,
      transition: 'opacity 0.3s ease',
    },
    
    // Floating orb animation
    '&::after': {
      content: '""',
      position: 'absolute',
      top: '15%', left: '15%',
      width: '60px', height: '60px',
      background: 'radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 40%, transparent 70%)',
      borderRadius: '50%',
      filter: 'blur(16px)',
      animation: 'float 6s ease-in-out infinite',
      zIndex: -1,
      willChange: 'transform',
    },
  },
  
  // Float animation keyframes
  '@keyframes float': {
    '0%, 100%': {
      transform: 'translateY(0px) translateX(0px) scale(1)',
      opacity: 0.8,
    },
    '33%': {
      transform: 'translateY(-15px) translateX(5px) scale(1.05)',
      opacity: 1,
    },
    '66%': {
      transform: 'translateY(10px) translateX(-3px) scale(0.95)',
      opacity: 0.9,
    },
  },
}));
```

#### StyledListItemButton (Navigation Item)
```typescript
const StyledListItemButton = styled(ListItemButton, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'collapsed',
})<{ active?: boolean; collapsed?: boolean }>(({ active, collapsed }) => ({
  borderRadius: collapsed ? '12px' : '10px',
  padding: collapsed ? '14px' : '12px 16px',
  minWidth: collapsed ? '44px' : 'auto',
  minHeight: '44px',
  
  // Active state styling
  backgroundColor: active 
    ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.12) 100%)' 
    : 'transparent',
  border: active ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid transparent',
  backdropFilter: active ? 'blur(8px)' : 'none',
  boxShadow: active 
    ? '0 4px 16px rgba(108, 93, 211, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)' 
    : 'none',
  
  // Smooth transitions
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  willChange: 'transform, background-color, border-color',
  
  // Active indicator bar
  '&::before': {
    content: '""',
    position: 'absolute',
    left: collapsed ? '50%' : '0',
    top: collapsed ? '0' : '50%',
    width: collapsed ? '4px' : '3px',
    height: collapsed ? '3px' : '20px',
    background: active 
      ? 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.8) 100%)' 
      : 'transparent',
    borderRadius: '2px',
    transform: collapsed ? 'translateX(-50%)' : 'translateY(-50%)',
    transition: 'all 0.3s ease',
    boxShadow: active ? '0 0 8px rgba(255, 255, 255, 0.5)' : 'none',
  },
  
  // Hover effects
  '&:hover': {
    backgroundColor: active 
      ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.16) 100%)'
      : 'rgba(255, 255, 255, 0.08)',
    transform: collapsed ? 'scale(1.12) translateY(-1px)' : 'translateX(6px) translateY(-1px)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(8px)',
    boxShadow: '0 8px 24px rgba(108, 93, 211, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
    
    // Icon animation on hover
    '& svg': {
      transform: 'scale(1.1) rotate(5deg)',
    },
    
    // Enhanced indicator on hover
    '&::before': {
      background: 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.9) 100%)',
      boxShadow: '0 0 12px rgba(255, 255, 255, 0.6)',
    },
  },
  
  // Active press effect
  '&:active': {
    transform: collapsed ? 'scale(0.98)' : 'translateX(3px)',
    transition: 'all 0.1s cubic-bezier(0.4, 0, 0.2, 1)',
  },
}));
```

### Active State Detection
```typescript
export function NavigationItem({ icon, label, path, isCollapsed = false }: NavigationItemProps) {
  const location = useLocation();
  const isActive = location.pathname === path;  // ← Detects if Map View is active

  return (
    <StyledListItem disablePadding collapsed={isCollapsed}>
      <Link to={path} style={{ textDecoration: 'none', width: '100%' }}>
        <Tooltip title={isCollapsed ? label : ''} placement="right">
          <StyledListItemButton active={isActive} collapsed={isCollapsed}>
            <StyledListItemIcon active={isActive} collapsed={isCollapsed}>
              {icon}
            </StyledListItemIcon>
            {!isCollapsed && (
              <StyledListItemText primary={label} active={isActive} />
            )}
          </StyledListItemButton>
        </Tooltip>
      </Link>
    </StyledListItem>
  );
}
```

---

## 2. Map View Page Implementation

### Route Configuration

**Location**: `/src/App.tsx` (Lines 67-76)

```typescript
<Route
  path="/map"
  element={
    <ProtectedRoute>
      <Layout>
        <MapView />
      </Layout>
    </ProtectedRoute>
  }
/>
```

### Component Structure

**Location**: `/src/components/analytics/MapView.tsx`

```typescript
import React from 'react';
import { EnvironmentalHealthMap } from './EnvironmentalHealthMap';

export function MapView() {
  return <EnvironmentalHealthMap />;
}
```

### Main Map Component

**Location**: `/src/components/analytics/EnvironmentalHealthMap.tsx`

```typescript
import { useState } from 'react';
import Map, { Source, Layer, Marker } from 'react-map-gl/mapbox';
import type { LayerProps } from 'react-map-gl/mapbox';
import { BarChart, Bar, XAxis, YAxis, LineChart, Line, AreaChart, Area } from 'recharts';
import { Cloud, Droplets, Wind } from 'lucide-react';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = 'REDACTED';

export function EnvironmentalHealthMap() {
  // Map view state
  const [viewState, setViewState] = useState({
    longitude: 77.22,    // Delhi NCR center
    latitude: 28.65,
    zoom: 10,
    pitch: 45,           // 3D perspective
    bearing: 0
  });

  // Tab selection state
  const [selectedTab, setSelectedTab] = useState('City');

  return (
    <div className="h-screen w-full bg-[#0a0a0a] text-white flex">
      {/* Three-column layout */}
      <LeftSidebar />
      <CenterMap />
      <RightSidebar />
    </div>
  );
}
```

---

## 3. Data Structures

### Region Data
```typescript
const regions = [
  { 
    id: 'north-west', 
    name: 'North West', 
    health: 95, 
    color: '#ef4444',  // Red (critical)
    coordinates: [[77.05, 28.75], [77.15, 28.75], [77.15, 28.85], [77.05, 28.85]] 
  },
  { 
    id: 'central', 
    name: 'Central', 
    health: 90, 
    color: '#ef4444',  // Red (critical)
    coordinates: [[77.15, 28.60], [77.25, 28.60], [77.25, 28.70], [77.15, 28.70]] 
  },
  { 
    id: 'north-east', 
    name: 'North East', 
    health: 88, 
    color: '#ef4444',  // Red (critical)
    coordinates: [[77.25, 28.70], [77.40, 28.70], [77.40, 28.80], [77.25, 28.80]] 
  },
  { 
    id: 'south-west', 
    name: 'South West', 
    health: 81, 
    color: '#3b82f6',  // Blue (good)
    coordinates: [[77.05, 28.45], [77.15, 28.45], [77.15, 28.60], [77.05, 28.60]] 
  },
  { 
    id: 'south-east', 
    name: 'South East', 
    health: 70, 
    color: '#eab308',  // Yellow (moderate)
    coordinates: [[77.25, 28.50], [77.40, 28.50], [77.40, 28.60], [77.25, 28.60]] 
  },
];
```

### Sensor Markers
```typescript
const sensors = [
  { id: 1, name: 'North West', lat: 28.80, lng: 77.10, color: '#ef4444' },
  { id: 2, name: 'Central', lat: 28.65, lng: 77.20, color: '#ef4444' },
  { id: 3, name: 'North East', lat: 28.75, lng: 77.32, color: '#ef4444' },
  { id: 4, name: 'South West', lat: 28.52, lng: 77.10, color: '#3b82f6' },
  { id: 5, name: 'South East', lat: 28.55, lng: 77.32, color: '#eab308' },
];
```

### Chart Data Examples

#### CO₂ Emissions
```typescript
const co2Data = [
  { name: 'Delhi-East', value: 55, category: 'Transportation' },
  { name: 'North West', value: 90, category: 'Buildings' },
  { name: 'Central', value: 45, category: 'Manufacturing' },
  { name: 'South-East', value: 75, category: 'Other' },
  { name: 'South West', value: 85, category: 'Other' },
];
```

#### Rain Forecast
```typescript
const rainForecastData = [
  { time: '06:00', value: 8 },
  { time: '09:00', value: 12 },
  { time: '12:00', value: 15 },
  { time: '15:00', value: 18 },
  { time: '18:00', value: 14 },
  { time: '21:00', value: 10 },
  { time: 'Now', value: 12 },
];
```

---

## 4. Mapbox Integration

### GeoJSON Generation
```typescript
const regionsGeoJSON: any = {
  type: 'FeatureCollection',
  features: regions.map(region => ({
    type: 'Feature',
    properties: {
      id: region.id,
      name: region.name,
      health: region.health,
      color: region.color
    },
    geometry: {
      type: 'Polygon',
      coordinates: [[...region.coordinates, region.coordinates[0]]]  // Close polygon
    }
  }))
};
```

### Layer Styling
```typescript
const regionLayerStyle: LayerProps = {
  id: 'regions',
  type: 'fill',
  paint: {
    'fill-color': ['get', 'color'],      // Dynamic color from properties
    'fill-opacity': 0.4,
    'fill-outline-color': ['get', 'color']
  }
};

const regionBorderStyle: LayerProps = {
  id: 'region-borders',
  type: 'line',
  paint: {
    'line-color': ['get', 'color'],
    'line-width': 2,
    'line-opacity': 0.8
  }
};
```

### Map Rendering
```typescript
<Map
  {...viewState}
  onMove={(evt: any) => setViewState(evt.viewState)}
  mapStyle="mapbox://styles/mapbox/dark-v11"
  mapboxAccessToken={MAPBOX_TOKEN}
  style={{ width: '100%', height: '100%' }}
>
  {/* Region overlays */}
  <Source id="regions" type="geojson" data={regionsGeoJSON}>
    <Layer {...regionLayerStyle} />
    <Layer {...regionBorderStyle} />
  </Source>

  {/* Sensor markers */}
  {sensors.map((sensor) => (
    <Marker key={sensor.id} longitude={sensor.lng} latitude={sensor.lat}>
      <div className="relative">
        {/* Pulsing outer ring */}
        <div className="absolute inset-0 animate-ping">
          <div className="w-8 h-8 rounded-full opacity-75" style={{ backgroundColor: sensor.color }} />
        </div>
        {/* Solid inner circle */}
        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: sensor.color }}>
          <div className="w-2 h-2 bg-white rounded-full" />
        </div>
        {/* Label tooltip */}
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap text-xs bg-black/80 px-2 py-1 rounded">
          {sensor.name}
        </div>
      </div>
    </Marker>
  ))}
</Map>
```

---

## 5. Chart Implementations

### Bar Chart (CO₂ Emissions)
```typescript
<div className="h-32">
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={co2Data}>
      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#666' }} />
      <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
</div>
```

### Area Chart (Rain Forecast)
```typescript
<div className="h-32">
  <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={rainForecastData}>
      <defs>
        <linearGradient id="rainGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
      <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#666' }} />
      <YAxis tick={{ fontSize: 10, fill: '#666' }} />
      <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#rainGradient)" />
      <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} />
    </AreaChart>
  </ResponsiveContainer>
</div>
```

### Horizontal Bar Chart (Pollutants)
```typescript
<div className="h-32">
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={pollutantsData} layout="horizontal">
      <XAxis type="number" tick={{ fontSize: 10, fill: '#666' }} />
      <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#666' }} width={50} />
      <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
    </BarChart>
  </ResponsiveContainer>
</div>
```

---

## 6. Interactive Elements

### Tab Navigation
```typescript
<div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10 flex gap-2 bg-[#1a1a1a]/80 backdrop-blur-sm rounded-lg p-1">
  {['City', 'District', 'Street', 'Building'].map((tab) => (
    <button
      key={tab}
      onClick={() => setSelectedTab(tab)}
      className={`px-4 py-2 rounded-md text-sm transition-colors ${
        selectedTab === tab
          ? 'bg-[#2a2a2a] text-white'
          : 'text-gray-400 hover:text-white'
      }`}
    >
      {tab}
    </button>
  ))}
</div>
```

### Zoom Controls
```typescript
<div className="absolute bottom-6 left-6 flex flex-col gap-2">
  <button 
    onClick={() => setViewState(prev => ({ ...prev, zoom: prev.zoom + 0.5 }))}
    className="w-10 h-10 bg-[#1a1a1a]/80 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-[#2a2a2a] transition-colors"
  >
    <span className="text-xl">+</span>
  </button>
  <button 
    onClick={() => setViewState(prev => ({ ...prev, zoom: prev.zoom - 0.5 }))}
    className="w-10 h-10 bg-[#1a1a1a]/80 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-[#2a2a2a] transition-colors"
  >
    <span className="text-xl">−</span>
  </button>
  <button className="w-10 h-10 bg-[#1a1a1a]/80 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-[#2a2a2a] transition-colors">
    <Wind className="w-5 h-5" />
  </button>
</div>
```

---

## 7. Context Integration

### MapViewContext
```typescript
// contexts/MapViewContext.tsx
import { createContext, useContext, useState } from 'react';

interface MapViewContextType {
  selectedSensor: string | null;
  setSelectedSensor: (id: string | null) => void;
  mapViewMode: '2D' | '3D';
  setMapViewMode: (mode: '2D' | '3D') => void;
}

const MapViewContext = createContext<MapViewContextType | undefined>(undefined);

export function MapViewProvider({ children }: { children: React.ReactNode }) {
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null);
  const [mapViewMode, setMapViewMode] = useState<'2D' | '3D'>('2D');

  return (
    <MapViewContext.Provider value={{ selectedSensor, setSelectedSensor, mapViewMode, setMapViewMode }}>
      {children}
    </MapViewContext.Provider>
  );
}

export function useMapView() {
  const context = useContext(MapViewContext);
  if (!context) throw new Error('useMapView must be used within MapViewProvider');
  return context;
}
```

---

## 8. Tailwind CSS Classes

### Common Patterns
```css
/* Dark backgrounds */
bg-[#0a0a0a]    /* Near black */
bg-[#111111]    /* Dark gray */
bg-[#1a1a1a]    /* Slightly lighter */
bg-[#2a2a2a]    /* Hover state */

/* Glassmorphism */
bg-[#1a1a1a]/80 backdrop-blur-sm

/* Text colors */
text-white              /* Primary text */
text-gray-400           /* Secondary text */
text-gray-500           /* Tertiary text */

/* Status colors */
text-red-500            /* Critical */
text-yellow-500         /* Moderate */
text-green-500          /* Excellent */
text-blue-500           /* Good */

/* Spacing */
space-y-6               /* Vertical spacing between sections */
gap-2                   /* Small gaps */
gap-4                   /* Medium gaps */
p-6                     /* Padding */

/* Layout */
h-screen                /* Full viewport height */
w-full                  /* Full width */
flex                    /* Flexbox */
overflow-y-auto         /* Scrollable */

/* Animations */
animate-ping            /* Pulsing effect */
transition-colors       /* Smooth color transitions */
```

---

## 9. Performance Considerations

### Optimization Techniques
```typescript
// 1. Memoize expensive computations
const regionsGeoJSON = useMemo(() => ({
  type: 'FeatureCollection',
  features: regions.map(region => ({ /* ... */ }))
}), [regions]);

// 2. Debounce map movements
const debouncedSetViewState = useMemo(
  () => debounce(setViewState, 100),
  []
);

// 3. Lazy load chart data
const [chartData, setChartData] = useState([]);
useEffect(() => {
  // Load data only when tab is active
  if (selectedTab === 'City') {
    loadChartData().then(setChartData);
  }
}, [selectedTab]);

// 4. Virtual scrolling for large lists
// (if adding more sensors or regions)
```

---

## 10. Testing Considerations

### Unit Tests
```typescript
// NavigationItem.test.tsx
describe('NavigationItem', () => {
  it('should highlight when active', () => {
    const { getByText } = render(
      <BrowserRouter>
        <NavigationItem icon={<MapIcon />} label="Map View" path="/map" />
      </BrowserRouter>
    );
    // Assert active styles
  });
  
  it('should navigate on click', () => {
    // Test navigation
  });
});

// EnvironmentalHealthMap.test.tsx
describe('EnvironmentalHealthMap', () => {
  it('should render all sensors', () => {
    const { getAllByRole } = render(<EnvironmentalHealthMap />);
    expect(getAllByRole('marker')).toHaveLength(5);
  });
  
  it('should update view state on zoom', () => {
    // Test zoom functionality
  });
});
```

---

## 11. Deployment Checklist

- [ ] Mapbox token configured in environment variables
- [ ] Dark theme CSS loaded
- [ ] Recharts library installed
- [ ] Lucide React icons available
- [ ] Protected route authentication working
- [ ] Context providers wrapped correctly
- [ ] Responsive breakpoints tested
- [ ] Performance optimizations applied
- [ ] Accessibility features implemented
- [ ] Error boundaries added

---

## 12. Future Enhancements

### Code Examples for Planned Features

#### Real-time Data Updates
```typescript
useEffect(() => {
  const ws = new WebSocket('wss://api.example.com/sensors');
  
  ws.onmessage = (event) => {
    const sensorData = JSON.parse(event.data);
    updateSensorMarkers(sensorData);
  };
  
  return () => ws.close();
}, []);
```

#### Region Click Handler
```typescript
<Source id="regions" type="geojson" data={regionsGeoJSON}>
  <Layer 
    {...regionLayerStyle} 
    onClick={(e) => {
      const feature = e.features[0];
      setSelectedRegion(feature.properties.id);
      // Filter data by region
    }}
  />
</Source>
```

#### Export Map as Image
```typescript
const exportMap = () => {
  const map = mapRef.current.getMap();
  const canvas = map.getCanvas();
  const dataURL = canvas.toDataURL('image/png');
  
  const link = document.createElement('a');
  link.download = 'map-export.png';
  link.href = dataURL;
  link.click();
};
```

---

## Conclusion

This technical guide provides all the implementation details needed to understand, maintain, and extend the Map View functionality. The code is well-structured, performant, and follows modern React best practices.

For questions or contributions, refer to the main project documentation.
