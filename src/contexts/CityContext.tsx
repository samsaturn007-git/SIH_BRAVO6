import { createContext, useContext, useState, ReactNode } from 'react';

export interface LocationOption {
  id: string;
  label: string;
  children?: LocationOption[];
}

// Coordinate mapping for all Delhi NCR locations
export const LOCATION_COORDINATES: Record<string, { lat: number; lng: number }> = {
  // Delhi Zones
  'central-delhi': { lat: 28.6304, lng: 77.2177 },
  'north-delhi': { lat: 28.7041, lng: 77.1025 },
  'south-delhi': { lat: 28.5355, lng: 77.2430 },
  'east-delhi': { lat: 28.6469, lng: 77.3166 },
  'west-delhi': { lat: 28.6692, lng: 77.1133 },
  'new-delhi': { lat: 28.6139, lng: 77.2090 },
  
  // NCR Cities
  'noida': { lat: 28.5355, lng: 77.3910 },
  'greater-noida': { lat: 28.4744, lng: 77.5040 },
  'ghaziabad': { lat: 28.6692, lng: 77.4538 },
  'gurugram': { lat: 28.4595, lng: 77.0266 },
  'faridabad': { lat: 28.4089, lng: 77.3178 },
  'sonipat': { lat: 28.9931, lng: 77.0151 },
  'meerut': { lat: 28.9845, lng: 77.7064 },
  
  // Industrial Areas
  'mayapuri': { lat: 28.6422, lng: 77.1144 },
  'naraina': { lat: 28.6280, lng: 77.1380 },
  'bawana': { lat: 28.7952, lng: 77.0382 },
  'narela': { lat: 28.8522, lng: 77.0934 },
  'wazirpur': { lat: 28.7037, lng: 77.1641 },
  'okhla-industrial': { lat: 28.5355, lng: 77.2744 },
  
  // Landfills & Waste Zones
  'ghazipur-landfill': { lat: 28.6469, lng: 77.3166 },
  'bhalswa': { lat: 28.7351, lng: 77.1648 },
  'okhla-landfill': { lat: 28.5355, lng: 77.2744 },
  
  // Traffic Corridors
  'ring-road': { lat: 28.6139, lng: 77.2090 },
  'outer-ring-road': { lat: 28.5469, lng: 77.2733 },
  'nh-48': { lat: 28.4595, lng: 77.0266 },
  'dnd-flyway': { lat: 28.5729, lng: 77.3152 },
  'ito-ashram': { lat: 28.6282, lng: 77.2422 },
  'dhaula-kuan-airport': { lat: 28.5952, lng: 77.1597 },
};

export const LOCATION_CATEGORIES: LocationOption[] = [
  {
    id: 'delhi-zones',
    label: 'Delhi Zones',
    children: [
      { id: 'central-delhi', label: 'Central Delhi' },
      { id: 'north-delhi', label: 'North Delhi' },
      { id: 'south-delhi', label: 'South Delhi' },
      { id: 'east-delhi', label: 'East Delhi' },
      { id: 'west-delhi', label: 'West Delhi' },
      { id: 'new-delhi', label: 'New Delhi' },
    ]
  },
  {
    id: 'ncr-cities',
    label: 'NCR Cities',
    children: [
      { id: 'noida', label: 'Noida' },
      { id: 'greater-noida', label: 'Greater Noida' },
      { id: 'ghaziabad', label: 'Ghaziabad' },
      { id: 'gurugram', label: 'Gurugram' },
      { id: 'faridabad', label: 'Faridabad' },
      { id: 'sonipat', label: 'Sonipat' },
      { id: 'meerut', label: 'Meerut' },
    ]
  },
  {
    id: 'industrial-areas',
    label: 'Industrial Areas',
    children: [
      { id: 'mayapuri', label: 'Mayapuri' },
      { id: 'naraina', label: 'Naraina' },
      { id: 'bawana', label: 'Bawana' },
      { id: 'narela', label: 'Narela' },
      { id: 'wazirpur', label: 'Wazirpur' },
      { id: 'okhla-industrial', label: 'Okhla Industrial Phase' },
    ]
  },
  {
    id: 'landfills',
    label: 'Landfills & Waste Zones',
    children: [
      { id: 'ghazipur-landfill', label: 'Ghazipur' },
      { id: 'bhalswa', label: 'Bhalswa' },
      { id: 'okhla-landfill', label: 'Okhla' },
    ]
  },
  {
    id: 'traffic-corridors',
    label: 'Traffic Corridors',
    children: [
      { id: 'ring-road', label: 'Ring Road' },
      { id: 'outer-ring-road', label: 'Outer Ring Road' },
      { id: 'nh-48', label: 'NH-48' },
      { id: 'dnd-flyway', label: 'DND Flyway' },
      { id: 'ito-ashram', label: 'ITO–Ashram Corridor' },
      { id: 'dhaula-kuan-airport', label: 'Dhaula Kuan–Airport Road' },
    ]
  }
];

interface CityContextType {
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  locationCategories: LocationOption[];
}

const CityContext = createContext<CityContextType | undefined>(undefined);

export function CityProvider({ children }: { children: ReactNode }) {
  const [selectedCity, setSelectedCity] = useState<string>('central-delhi');

  return (
    <CityContext.Provider value={{
      selectedCity,
      setSelectedCity,
      locationCategories: LOCATION_CATEGORIES
    }}>
      {children}
    </CityContext.Provider>
  );
}

export function useCity() {
  const context = useContext(CityContext);
  if (context === undefined) {
    throw new Error('useCity must be used within a CityProvider');
  }
  return context;
}
