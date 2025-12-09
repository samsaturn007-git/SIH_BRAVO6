export interface SecurityData {
  current: {
    activeAlerts: number;
    activeCameras: number;
    incidentCount: number;
    timestamp: string;
  };
  hourly: Array<{
    hour: string;
    alertCount: number;
    incidentCount: number;
  }>;
  zones: Array<{
    name: string;
    activeCameras: number;
    alertCount: number;
    incidentCount: number;
    riskLevel: 'Low' | 'Medium' | 'High';
  }>;
  incidentTypes: Array<{
    type: string;
    count: number;
  }>;
}

const ZONES: Record<string, string[]> = {
  "Thane": ["Central", "Station", "Market", "Lake City"],
  "Borivali": ["National Park", "Station", "Market", "IC Colony"],
  "Kalyan": ["Station Complex", "Market", "Residential", "Business"]
};

const INCIDENT_TYPES = [
  "Suspicious Activity",
  "Traffic Violation",
  "Public Safety",
  "Emergency",
  "Infrastructure Issue",
  "Crowd Management"
];


const generateHourlyData = (baseCount: number) => {
  return Array.from({ length: 24 }, (_, hour) => {
    let multiplier = 1;

    
    if (hour >= 8 && hour <= 10) multiplier = 1.5;
    if (hour >= 17 && hour <= 19) multiplier = 1.8;
    
    if (hour >= 1 && hour <= 4) multiplier = 0.3;
    
    
    const randomFactor = 0.7 + Math.random() * 0.6;
    
    
    const baseAlertCount = Math.round(baseCount * multiplier * randomFactor);
    const baseIncidentCount = Math.round(baseAlertCount * 0.4); 

    return {
      hour: `${hour.toString().padStart(2, '0')}:00`,
      alertCount: baseAlertCount,
      incidentCount: baseIncidentCount
    };
  });
};


const calculateRiskLevel = (incidentCount: number, totalCameras: number, activeCameras: number): SecurityData['zones'][0]['riskLevel'] => {
  const incidentRisk = incidentCount > 5 ? 2 : incidentCount > 2 ? 1 : 0;
  const cameraRisk = (activeCameras / totalCameras) < 0.8 ? 1 : 0;
  const totalRisk = incidentRisk + cameraRisk;

  if (totalRisk >= 2) return 'High';
  if (totalRisk === 1) return 'Medium';
  return 'Low';
};


const generateMockData = (location: string, timestamp: Date): SecurityData => {
  const baseAlertCount = 8; 
  const hourlyData = generateHourlyData(baseAlertCount);
  
  
  const currentHourData = hourlyData[timestamp.getHours()];
  
  
  const locationZones = ZONES[location] || ZONES["Thane"];
  const zones = locationZones.map(zoneName => {
    const totalCameras = 30 + Math.floor(Math.random() * 10);
    const activeCameras = totalCameras - Math.floor(Math.random() * 5); 
    const incidentCount = Math.floor(Math.random() * 6);
    const alertCount = incidentCount + Math.floor(Math.random() * 3);

    return {
      name: `${zoneName} Zone`,
      activeCameras,
      alertCount,
      incidentCount,
      riskLevel: calculateRiskLevel(incidentCount, totalCameras, activeCameras)
    };
  });

  
  const totalIncidents = zones.reduce((sum, zone) => sum + zone.incidentCount, 0);
  const incidentTypes = INCIDENT_TYPES.map(type => ({
    type,
    count: Math.floor(Math.random() * (totalIncidents / 2)) + 1
  })).sort((a, b) => b.count - a.count);

  return {
    current: {
      activeAlerts: currentHourData.alertCount,
      activeCameras: zones.reduce((sum, zone) => sum + zone.activeCameras, 0),
      incidentCount: currentHourData.incidentCount,
      timestamp: timestamp.toISOString()
    },
    hourly: hourlyData,
    zones,
    incidentTypes
  };
};

export const fetchSecurityData = async (city?: string): Promise<SecurityData> => {
  try {
    const timestamp = new Date();
    const location = city || "Thane";

    
    await new Promise(resolve => setTimeout(resolve, 500));

    return generateMockData(location, timestamp);
  } catch (error) {
    console.error('Error generating security data:', error);
    throw new Error('Failed to fetch security data');
  }
};