import { createContext, useContext, useState, ReactNode } from 'react';

export interface LocationOption {
  id: string;
  label: string;
  children?: LocationOption[];
}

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
