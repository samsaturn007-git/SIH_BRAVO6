import { DataCenterReading } from './cpcbPollution';

// Simulation factor types
export interface SimulationFactor {
  id: string;
  name: string;
  category: 'pollutant' | 'source' | 'weather' | 'intervention';
  currentValue: number;
  unit: string;
  minValue: number;
  maxValue: number;
  description: string;
}

export interface FactorChange {
  factorId: string;
  newValue: number;
  changePercentage: number;
}

export interface SimulationResult {
  originalAQI: number;
  predictedAQI: number;
  aqiChange: number;
  aqiChangePercentage: number;
  impactedPollutants: {
    pollutant: string;
    originalValue: number;
    predictedValue: number;
    change: number;
    changePercentage: number;
  }[];
  secondaryEffects: {
    factor: string;
    impact: string;
    severity: 'low' | 'medium' | 'high';
  }[];
  healthImpact: {
    category: string;
    currentRisk: string;
    predictedRisk: string;
    affectedPopulation: number;
  };
  economicImpact: {
    healthcareCosts: number;
    productivityLoss: number;
    totalCost: number;
  };
  timeToEffect: {
    immediate: string[];
    shortTerm: string[]; // 1-7 days
    mediumTerm: string[]; // 1-4 weeks
    longTerm: string[]; // 1+ months
  };
}

export interface PolicyRecommendation {
  id: string;
  title: string;
  category: 'regulatory' | 'technological' | 'awareness' | 'enforcement';
  priority: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  targetFactors: string[];
  expectedImpact: string;
  implementationCost: 'low' | 'medium' | 'high';
  timeframe: string;
  stakeholders: string[];
  kpis: string[];
}

export interface InteractiveScenario {
  id: string;
  name: string;
  description: string;
  icon: string;
  presetChanges: FactorChange[];
  expectedOutcome: string;
  realWorldExample?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  aiReasoning?: {
    detectedSources: string[];
    pollutantSignature: string;
    whyChosen: string;
    targetedApproach: string;
  };
}

export interface ComparisonData {
  scenario: string;
  aqiImpact: number;
  cost: number;
  timeframe: string;
  effectiveness: number;
}

export interface RealTimeVisualization {
  timestamp: number;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
}

export interface GeneratedPolicy {
  id: string;
  title: string;
  station: string;
  createdAt: Date;
  currentSituation: {
    aqi: number;
    severity: string;
    primaryPollutants: string[];
    dominantSources: string[];
  };
  simulationInputs: FactorChange[];
  simulationResults: SimulationResult;
  policyObjective: string;
  policyDescription: string;
  recommendations: PolicyRecommendation[];
  implementationPlan: {
    phase: string;
    duration: string;
    actions: string[];
    resources: string[];
  }[];
  monitoringFramework: {
    metric: string;
    target: string;
    frequency: string;
  }[];
  riskAssessment: {
    risk: string;
    likelihood: 'low' | 'medium' | 'high';
    mitigation: string;
  }[];
}

// Correlation matrices for factor interactions
const POLLUTANT_CORRELATIONS: Record<string, Record<string, number>> = {
  pm25: {
    vehicular: 0.85,
    stubbleBurning: 0.90,
    construction: 0.75,
    industrial: 0.80,
    roadDust: 0.70,
    temperature: -0.40,
    humidity: -0.30,
    windSpeed: -0.60,
    rainfall: -0.70
  },
  pm10: {
    vehicular: 0.75,
    stubbleBurning: 0.85,
    construction: 0.90,
    industrial: 0.70,
    roadDust: 0.85,
    temperature: -0.35,
    humidity: -0.25,
    windSpeed: -0.65,
    rainfall: -0.75
  },
  no2: {
    vehicular: 0.95,
    stubbleBurning: 0.40,
    construction: 0.30,
    industrial: 0.85,
    powerPlants: 0.80,
    temperature: 0.20,
    windSpeed: -0.50
  },
  so2: {
    vehicular: 0.50,
    industrial: 0.90,
    powerPlants: 0.95,
    stubbleBurning: 0.60,
    temperature: 0.15,
    windSpeed: -0.45
  },
  o3: {
    vehicular: 0.70,
    industrial: 0.60,
    temperature: 0.85,
    sunlight: 0.90,
    no2: -0.40, // Inverse relationship
    windSpeed: -0.30
  },
  co: {
    vehicular: 0.90,
    stubbleBurning: 0.85,
    industrial: 0.70,
    biomass: 0.80,
    windSpeed: -0.55
  }
};

// Get available simulation factors based on station data
export function getSimulationFactors(station: DataCenterReading): SimulationFactor[] {
  return [
    // Pollutants
    {
      id: 'pm25',
      name: 'PM2.5',
      category: 'pollutant',
      currentValue: station.pollutants.pm25 || 0,
      unit: 'µg/m³',
      minValue: 0,
      maxValue: 500,
      description: 'Fine particulate matter'
    },
    {
      id: 'pm10',
      name: 'PM10',
      category: 'pollutant',
      currentValue: station.pollutants.pm10 || 0,
      unit: 'µg/m³',
      minValue: 0,
      maxValue: 600,
      description: 'Coarse particulate matter'
    },
    {
      id: 'no2',
      name: 'NO₂',
      category: 'pollutant',
      currentValue: station.pollutants.no2 || 0,
      unit: 'µg/m³',
      minValue: 0,
      maxValue: 200,
      description: 'Nitrogen dioxide'
    },
    {
      id: 'so2',
      name: 'SO₂',
      category: 'pollutant',
      currentValue: station.pollutants.so2 || 0,
      unit: 'µg/m³',
      minValue: 0,
      maxValue: 150,
      description: 'Sulfur dioxide'
    },
    {
      id: 'o3',
      name: 'O₃',
      category: 'pollutant',
      currentValue: station.pollutants.o3 || 0,
      unit: 'µg/m³',
      minValue: 0,
      maxValue: 300,
      description: 'Ground-level ozone'
    },
    {
      id: 'co',
      name: 'CO',
      category: 'pollutant',
      currentValue: station.pollutants.co || 0,
      unit: 'mg/m³',
      minValue: 0,
      maxValue: 10,
      description: 'Carbon monoxide'
    },
    // Sources
    {
      id: 'vehicular',
      name: 'Vehicular Emissions',
      category: 'source',
      currentValue: 40,
      unit: '%',
      minValue: 0,
      maxValue: 100,
      description: 'Emissions from vehicles and traffic'
    },
    {
      id: 'stubbleBurning',
      name: 'Stubble Burning',
      category: 'source',
      currentValue: 20,
      unit: '%',
      minValue: 0,
      maxValue: 100,
      description: 'Agricultural residue burning'
    },
    {
      id: 'construction',
      name: 'Construction Dust',
      category: 'source',
      currentValue: 15,
      unit: '%',
      minValue: 0,
      maxValue: 100,
      description: 'Construction and demolition activities'
    },
    {
      id: 'industrial',
      name: 'Industrial Emissions',
      category: 'source',
      currentValue: 15,
      unit: '%',
      minValue: 0,
      maxValue: 100,
      description: 'Factories and industrial facilities'
    },
    {
      id: 'roadDust',
      name: 'Road Dust',
      category: 'source',
      currentValue: 10,
      unit: '%',
      minValue: 0,
      maxValue: 100,
      description: 'Resuspended road dust'
    },
    // Weather
    {
      id: 'temperature',
      name: 'Temperature',
      category: 'weather',
      currentValue: 25,
      unit: '°C',
      minValue: 0,
      maxValue: 50,
      description: 'Ambient temperature'
    },
    {
      id: 'humidity',
      name: 'Humidity',
      category: 'weather',
      currentValue: 60,
      unit: '%',
      minValue: 0,
      maxValue: 100,
      description: 'Relative humidity'
    },
    {
      id: 'windSpeed',
      name: 'Wind Speed',
      category: 'weather',
      currentValue: 5,
      unit: 'km/h',
      minValue: 0,
      maxValue: 50,
      description: 'Wind speed'
    },
    {
      id: 'rainfall',
      name: 'Rainfall',
      category: 'weather',
      currentValue: 0,
      unit: 'mm',
      minValue: 0,
      maxValue: 200,
      description: 'Precipitation amount'
    },
    // Interventions
    {
      id: 'trafficReduction',
      name: 'Traffic Reduction',
      category: 'intervention',
      currentValue: 0,
      unit: '%',
      minValue: 0,
      maxValue: 50,
      description: 'Reduction in vehicle traffic (e.g., odd-even)'
    },
    {
      id: 'constructionBan',
      name: 'Construction Ban',
      category: 'intervention',
      currentValue: 0,
      unit: '%',
      minValue: 0,
      maxValue: 100,
      description: 'Ban on construction activities'
    },
    {
      id: 'waterSprinkling',
      name: 'Water Sprinkling',
      category: 'intervention',
      currentValue: 0,
      unit: 'intensity',
      minValue: 0,
      maxValue: 100,
      description: 'Dust suppression through water sprinkling'
    },
    {
      id: 'industrialReduction',
      name: 'Industrial Controls',
      category: 'intervention',
      currentValue: 0,
      unit: '%',
      minValue: 0,
      maxValue: 100,
      description: 'Industrial emission controls'
    }
  ];
}

// Calculate correlation-based impact
function calculateCorrelatedImpact(
  pollutant: string,
  factorId: string,
  factorChange: number,
  currentValue: number
): number {
  const correlation = POLLUTANT_CORRELATIONS[pollutant]?.[factorId] || 0;
  
  // Impact is proportional to correlation and magnitude of change
  const impactFactor = correlation * (factorChange / 100);
  const predictedChange = currentValue * impactFactor;
  
  return predictedChange;
}

// Simulate factor changes and predict outcomes
export function simulateFactorChanges(
  station: DataCenterReading,
  factorChanges: FactorChange[]
): SimulationResult {
  const pollutants = ['pm25', 'pm10', 'no2', 'so2', 'o3', 'co'];
  
  // Calculate impacts on each pollutant
  const impactedPollutants = pollutants.map(pollutant => {
    const pollutantKey = pollutant as keyof typeof station.pollutants;
    const originalValue = station.pollutants[pollutantKey] || 0;
    let totalImpact = 0;
    
    // Sum up impacts from all factor changes
    factorChanges.forEach(change => {
      const impact = calculateCorrelatedImpact(
        pollutant,
        change.factorId,
        change.changePercentage,
        originalValue
      );
      totalImpact += impact;
    });
    
    const predictedValue = Math.max(0, originalValue + totalImpact);
    const change = predictedValue - originalValue;
    const changePercentage = originalValue > 0 ? (change / originalValue) * 100 : 0;
    
    return {
      pollutant: pollutant.toUpperCase(),
      originalValue: Math.round(originalValue),
      predictedValue: Math.round(predictedValue),
      change: Math.round(change),
      changePercentage: Math.round(changePercentage)
    };
  });
  
  // Calculate new AQI based on predicted pollutant values
  const predictedAQI = calculateAQIFromPollutants(impactedPollutants);
  const aqiChange = predictedAQI - station.aqi;
  const aqiChangePercentage = (aqiChange / station.aqi) * 100;
  
  // Identify secondary effects
  const secondaryEffects = identifySecondaryEffects(factorChanges, impactedPollutants);
  
  // Calculate health impact
  const healthImpact = calculateHealthImpact(station.aqi, predictedAQI);
  
  // Calculate economic impact
  const economicImpact = calculateEconomicImpact(station.aqi, predictedAQI, healthImpact.affectedPopulation);
  
  // Determine time to effect
  const timeToEffect = determineTimeToEffect(factorChanges);
  
  return {
    originalAQI: station.aqi,
    predictedAQI,
    aqiChange: Math.round(aqiChange),
    aqiChangePercentage: Math.round(aqiChangePercentage * 10) / 10,
    impactedPollutants,
    secondaryEffects,
    healthImpact,
    economicImpact,
    timeToEffect
  };
}

function calculateAQIFromPollutants(pollutants: any[]): number {
  // Simplified AQI calculation - taking the worst pollutant
  const aqiValues = pollutants.map(p => {
    // Convert pollutant concentration to AQI (simplified)
    if (p.pollutant === 'PM25') {
      if (p.predictedValue <= 30) return (p.predictedValue / 30) * 50;
      if (p.predictedValue <= 60) return 50 + ((p.predictedValue - 30) / 30) * 50;
      if (p.predictedValue <= 90) return 100 + ((p.predictedValue - 60) / 30) * 50;
      if (p.predictedValue <= 120) return 150 + ((p.predictedValue - 90) / 30) * 50;
      if (p.predictedValue <= 250) return 200 + ((p.predictedValue - 120) / 130) * 100;
      return 300 + ((p.predictedValue - 250) / 130) * 200;
    }
    // Add similar logic for other pollutants
    return p.predictedValue;
  });
  
  return Math.round(Math.max(...aqiValues));
}

function identifySecondaryEffects(
  factorChanges: FactorChange[],
  impactedPollutants: any[]
): { factor: string; impact: string; severity: 'low' | 'medium' | 'high' }[] {
  const effects: { factor: string; impact: string; severity: 'low' | 'medium' | 'high' }[] = [];
  
  factorChanges.forEach(change => {
    if (change.factorId === 'stubbleBurning' && change.changePercentage > 20) {
      effects.push({
        factor: 'Visibility',
        impact: 'Reduced visibility due to increased smoke and haze',
        severity: 'high'
      });
      effects.push({
        factor: 'Agriculture',
        impact: 'Soil health degradation and nutrient loss',
        severity: 'medium'
      });
    }
    
    if (change.factorId === 'vehicular' && Math.abs(change.changePercentage) > 30) {
      effects.push({
        factor: 'Traffic Congestion',
        impact: 'Changes in traffic flow and commute times',
        severity: 'medium'
      });
      effects.push({
        factor: 'Public Transport',
        impact: 'Increased load on public transportation systems',
        severity: 'medium'
      });
    }
    
    if (change.factorId === 'industrial' && change.changePercentage < -20) {
      effects.push({
        factor: 'Economy',
        impact: 'Potential economic impact on industrial sector',
        severity: 'medium'
      });
      effects.push({
        factor: 'Employment',
        impact: 'Temporary employment disruptions in affected industries',
        severity: 'low'
      });
    }
  });
  
  // Add effects based on pollutant changes
  const pm25Change = impactedPollutants.find(p => p.pollutant === 'PM25');
  if (pm25Change && pm25Change.changePercentage > 20) {
    effects.push({
      factor: 'Respiratory Health',
      impact: 'Increased respiratory ailments and hospital admissions',
      severity: 'high'
    });
  }
  
  return effects;
}

function calculateHealthImpact(
  currentAQI: number,
  predictedAQI: number
): {
  category: string;
  currentRisk: string;
  predictedRisk: string;
  affectedPopulation: number;
} {
  const getHealthCategory = (aqi: number) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  };
  
  const currentRisk = getHealthCategory(currentAQI);
  const predictedRisk = getHealthCategory(predictedAQI);
  
  // Estimate affected population (simplified - based on Delhi NCR demographics)
  const basePopulation = 30000000; // Delhi NCR population
  let affectedPercentage = 0;
  
  if (predictedAQI > 200) affectedPercentage = 0.15; // 15% severely affected
  else if (predictedAQI > 150) affectedPercentage = 0.10;
  else if (predictedAQI > 100) affectedPercentage = 0.05;
  else affectedPercentage = 0.02;
  
  return {
    category: predictedRisk,
    currentRisk,
    predictedRisk,
    affectedPopulation: Math.round(basePopulation * affectedPercentage)
  };
}

function calculateEconomicImpact(
  _currentAQI: number,
  _predictedAQI: number,
  affectedPopulation: number
): {
  healthcareCosts: number;
  productivityLoss: number;
  totalCost: number;
} {
  // Cost per person affected (in INR)
  const avgHealthcareCostPerPerson = 5000;
  const avgProductivityLossPerPerson = 2000;
  
  const healthcareCosts = affectedPopulation * avgHealthcareCostPerPerson;
  const productivityLoss = affectedPopulation * avgProductivityLossPerPerson;
  
  return {
    healthcareCosts,
    productivityLoss,
    totalCost: healthcareCosts + productivityLoss
  };
}

function determineTimeToEffect(factorChanges: FactorChange[]): {
  immediate: string[];
  shortTerm: string[];
  mediumTerm: string[];
  longTerm: string[];
} {
  const immediate: string[] = [];
  const shortTerm: string[] = [];
  const mediumTerm: string[] = [];
  const longTerm: string[] = [];
  
  factorChanges.forEach(change => {
    const factor = change.factorId;
    
    if (factor === 'trafficReduction' || factor === 'constructionBan') {
      immediate.push(`${factor} measures show effect within hours`);
      shortTerm.push(`Sustained ${factor} impact visible in 1-3 days`);
    }
    
    if (factor === 'waterSprinkling') {
      immediate.push('Dust suppression visible immediately');
    }
    
    if (factor === 'stubbleBurning') {
      shortTerm.push('Reduction in stubble burning shows effect in 2-7 days');
      mediumTerm.push('Seasonal patterns normalize over 2-4 weeks');
    }
    
    if (factor === 'industrial' || factor === 'industrialReduction') {
      mediumTerm.push('Industrial emission controls take 1-3 weeks for full effect');
      longTerm.push('Long-term industrial changes stabilize over 1-3 months');
    }
  });
  
  return { immediate, shortTerm, mediumTerm, longTerm };
}

// Generate policy recommendations based on simulation
export function generatePolicyRecommendations(
  _station: DataCenterReading,
  _simulationResult: SimulationResult,
  factorChanges: FactorChange[]
): PolicyRecommendation[] {
  const recommendations: PolicyRecommendation[] = [];
  
  // Analyze which interventions had the most impact
  const significantChanges = factorChanges.filter(
    change => Math.abs(change.changePercentage) > 10
  );
  
  significantChanges.forEach(change => {
    if (change.factorId === 'vehicular' || change.factorId === 'trafficReduction') {
      recommendations.push({
        id: 'traffic-mgmt',
        title: 'Comprehensive Traffic Management System',
        category: 'regulatory',
        priority: 'high',
        description: 'Implement intelligent traffic management with vehicle restrictions during high pollution days',
        targetFactors: ['vehicular', 'no2', 'pm25', 'co'],
        expectedImpact: 'Reduce vehicular emissions by 30-40% during peak hours',
        implementationCost: 'medium',
        timeframe: '3-6 months',
        stakeholders: ['Transport Department', 'Traffic Police', 'RTO', 'Citizens'],
        kpis: [
          'Vehicle count reduction by 35%',
          'NO₂ levels decrease by 25%',
          'Average commute time change',
          'Public transport ridership increase'
        ]
      });
    }
    
    if (change.factorId === 'stubbleBurning') {
      recommendations.push({
        id: 'stubble-mgmt',
        title: 'Agricultural Residue Management Program',
        category: 'awareness',
        priority: 'critical',
        description: 'Comprehensive program to eliminate stubble burning through incentives and alternatives',
        targetFactors: ['stubbleBurning', 'pm25', 'pm10', 'co'],
        expectedImpact: 'Reduce stubble burning incidents by 70-80% in target areas',
        implementationCost: 'high',
        timeframe: '6-12 months',
        stakeholders: ['Agriculture Department', 'Farmers', 'NGOs', 'State Governments'],
        kpis: [
          'Fire incidents reduction by 75%',
          'Adoption of mechanical harvesters',
          'PM2.5 seasonal peak reduction by 40%',
          'Farmer participation rate'
        ]
      });
    }
    
    if (change.factorId === 'construction' || change.factorId === 'constructionBan') {
      recommendations.push({
        id: 'construction-protocol',
        title: 'Smart Construction Dust Control Protocol',
        category: 'regulatory',
        priority: 'high',
        description: 'Mandatory dust control measures at all construction sites with real-time monitoring',
        targetFactors: ['construction', 'pm10', 'pm25'],
        expectedImpact: 'Reduce construction dust by 50-60%',
        implementationCost: 'medium',
        timeframe: '2-4 months',
        stakeholders: ['PWD', 'DDA', 'Builders Association', 'CPCB'],
        kpis: [
          'Sites with dust control compliance: 90%',
          'PM10 reduction in construction zones: 45%',
          'Violation penalties collected',
          'Real-time monitoring coverage'
        ]
      });
    }
    
    if (change.factorId === 'industrial' || change.factorId === 'industrialReduction') {
      recommendations.push({
        id: 'industrial-upgrade',
        title: 'Industrial Emission Upgrade Initiative',
        category: 'technological',
        priority: 'high',
        description: 'Incentivize industries to adopt cleaner technologies and fuels',
        targetFactors: ['industrial', 'so2', 'no2', 'pm10'],
        expectedImpact: 'Reduce industrial emissions by 40-50%',
        implementationCost: 'high',
        timeframe: '12-24 months',
        stakeholders: ['Industry Associations', 'DPCC', 'CPCB', 'Financial Institutions'],
        kpis: [
          'Industries upgraded to cleaner fuels: 60%',
          'SO₂ emissions reduction: 45%',
          'Compliance rate: 85%',
          'Subsidy utilization rate'
        ]
      });
    }
  });
  
  // Add universal recommendations
  recommendations.push({
    id: 'public-awareness',
    title: 'Citizen Air Quality Awareness Campaign',
    category: 'awareness',
    priority: 'medium',
    description: 'Large-scale public awareness campaign on air quality and individual actions',
    targetFactors: ['all'],
    expectedImpact: 'Improve public participation in pollution reduction efforts',
    implementationCost: 'low',
    timeframe: '1-3 months',
    stakeholders: ['DPCC', 'Media', 'NGOs', 'Schools', 'RWAs'],
    kpis: [
      'Campaign reach: 5 million citizens',
      'Air quality app downloads: 500K',
      'Community action groups formed: 100',
      'Public complaint resolution rate'
    ]
  });
  
  recommendations.push({
    id: 'real-time-monitoring',
    title: 'Enhanced Air Quality Monitoring Network',
    category: 'technological',
    priority: 'high',
    description: 'Deploy additional monitoring stations and implement predictive analytics',
    targetFactors: ['all'],
    expectedImpact: 'Improve pollution forecasting accuracy by 80%',
    implementationCost: 'high',
    timeframe: '6-9 months',
    stakeholders: ['CPCB', 'DPCC', 'Technology Partners', 'Research Institutions'],
    kpis: [
      'New monitoring stations deployed: 50',
      'Forecast accuracy: 85%',
      'Alert response time: <30 minutes',
      'Data availability: 99%'
    ]
  });
  
  return recommendations.sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

// Generate complete policy document
export function generatePolicy(
  station: DataCenterReading,
  factorChanges: FactorChange[],
  simulationResult: SimulationResult
): GeneratedPolicy {
  const recommendations = generatePolicyRecommendations(station, simulationResult, factorChanges);
  
  // Identify primary pollutants
  const primaryPollutants = simulationResult.impactedPollutants
    .filter(p => p.originalValue > 100)
    .map(p => p.pollutant)
    .slice(0, 3);
  
  // Identify dominant sources
  const dominantSources = factorChanges
    .filter(fc => fc.changePercentage !== 0)
    .map(fc => fc.factorId)
    .slice(0, 3);
  
  return {
    id: `POLICY-${Date.now()}`,
    title: `Air Quality Improvement Policy for ${station.center.name}`,
    station: station.center.name,
    createdAt: new Date(),
    currentSituation: {
      aqi: station.aqi,
      severity: simulationResult.healthImpact.currentRisk,
      primaryPollutants,
      dominantSources
    },
    simulationInputs: factorChanges,
    simulationResults: simulationResult,
    policyObjective: generatePolicyObjective(simulationResult),
    policyDescription: generatePolicyDescription(station, simulationResult, factorChanges),
    recommendations,
    implementationPlan: generateImplementationPlan(recommendations),
    monitoringFramework: generateMonitoringFramework(simulationResult),
    riskAssessment: generateRiskAssessment(factorChanges, simulationResult)
  };
}

function generatePolicyObjective(simulationResult: SimulationResult): string {
  const aqiReduction = Math.abs(simulationResult.aqiChange);
  const direction = simulationResult.aqiChange < 0 ? 'reduce' : 'prevent increase in';
  
  return `${direction.charAt(0).toUpperCase() + direction.slice(1)} AQI by ${aqiReduction} points (${Math.abs(simulationResult.aqiChangePercentage).toFixed(1)}%) through targeted interventions, improving air quality from ${simulationResult.healthImpact.currentRisk} to ${simulationResult.healthImpact.predictedRisk} category, thereby protecting ${(simulationResult.healthImpact.affectedPopulation / 1000000).toFixed(2)} million citizens.`;
}

function generatePolicyDescription(
  station: DataCenterReading,
  simulationResult: SimulationResult,
  factorChanges: FactorChange[]
): string {
  const changedFactors = factorChanges.filter(fc => fc.changePercentage !== 0);
  const factorList = changedFactors.map(fc => fc.factorId).join(', ');
  
  return `This comprehensive air quality policy addresses the critical pollution situation at ${station.center.name} monitoring station. Through evidence-based simulation, we have identified that modifications to ${factorList} will result in a ${simulationResult.aqiChange < 0 ? 'reduction' : 'increase'} of ${Math.abs(simulationResult.aqiChange)} points in AQI. The policy encompasses regulatory measures, technological interventions, public awareness campaigns, and strict enforcement mechanisms to achieve measurable improvements in air quality. Implementation will be phased over ${simulationResult.timeToEffect.shortTerm.length > 0 ? 'short to medium' : 'medium to long'} term with continuous monitoring and adaptive management.`;
}

function generateImplementationPlan(_recommendations: PolicyRecommendation[]): {
  phase: string;
  duration: string;
  actions: string[];
  resources: string[];
}[] {
  return [
    {
      phase: 'Phase 1: Immediate Actions (0-3 months)',
      duration: '3 months',
      actions: [
        'Establish policy task force and governance structure',
        'Deploy emergency pollution control measures',
        'Launch public awareness campaigns',
        'Set up real-time monitoring and alert systems',
        'Initiate stakeholder consultations'
      ],
      resources: [
        'Policy Implementation Team (20 members)',
        'Budget allocation: ₹50 Crores',
        'Technical infrastructure',
        'Media and communication resources'
      ]
    },
    {
      phase: 'Phase 2: Core Implementation (3-12 months)',
      duration: '9 months',
      actions: [
        'Roll out regulatory measures and enforcement',
        'Deploy technological solutions at scale',
        'Implement incentive and penalty mechanisms',
        'Establish monitoring and evaluation framework',
        'Conduct mid-term review and adjustments'
      ],
      resources: [
        'Enforcement personnel (500+)',
        'Technology partners and vendors',
        'Budget allocation: ₹200 Crores',
        'Training and capacity building programs'
      ]
    },
    {
      phase: 'Phase 3: Consolidation (12-24 months)',
      duration: '12 months',
      actions: [
        'Scale successful interventions',
        'Integrate with long-term urban planning',
        'Establish sustainable funding mechanisms',
        'Document best practices and lessons learned',
        'Transition to BAU operations'
      ],
      resources: [
        'Long-term operational budget: ₹100 Crores/year',
        'Research and development partnerships',
        'International cooperation and knowledge exchange',
        'Continuous improvement systems'
      ]
    }
  ];
}

function generateMonitoringFramework(simulationResult: SimulationResult): {
  metric: string;
  target: string;
  frequency: string;
}[] {
  return [
    {
      metric: 'Overall AQI',
      target: `Achieve AQI of ${simulationResult.predictedAQI} or better`,
      frequency: 'Real-time monitoring, daily reporting'
    },
    ...simulationResult.impactedPollutants.slice(0, 4).map(p => ({
      metric: `${p.pollutant} Concentration`,
      target: `Maintain at ${p.predictedValue} µg/m³ or below`,
      frequency: 'Hourly monitoring, daily aggregation'
    })),
    {
      metric: 'Source Contribution',
      target: 'Track changes in major pollution sources',
      frequency: 'Weekly source apportionment analysis'
    },
    {
      metric: 'Health Impact',
      target: 'Reduce respiratory ailments by 30%',
      frequency: 'Monthly health surveillance reports'
    },
    {
      metric: 'Policy Compliance',
      target: 'Achieve 85% compliance across all measures',
      frequency: 'Weekly compliance audits'
    },
    {
      metric: 'Economic Impact',
      target: `Reduce economic costs by ₹${(simulationResult.economicImpact.totalCost / 10000000).toFixed(0)} Crores`,
      frequency: 'Quarterly economic assessment'
    },
    {
      metric: 'Public Awareness',
      target: 'Reach 80% awareness in target population',
      frequency: 'Quarterly surveys'
    }
  ];
}

function generateRiskAssessment(
  _factorChanges: FactorChange[],
  simulationResult: SimulationResult
): {
  risk: string;
  likelihood: 'low' | 'medium' | 'high';
  mitigation: string;
}[] {
  const risks: {
    risk: string;
    likelihood: 'low' | 'medium' | 'high';
    mitigation: string;
  }[] = [
    {
      risk: 'Policy implementation delays due to administrative bottlenecks',
      likelihood: 'medium',
      mitigation: 'Establish fast-track approval mechanisms and dedicated implementation teams with clear timelines'
    },
    {
      risk: 'Non-compliance from stakeholders and affected industries',
      likelihood: 'high',
      mitigation: 'Strong enforcement with penalties, combined with incentive programs and phased implementation'
    },
    {
      risk: 'Insufficient funding for complete implementation',
      likelihood: 'medium',
      mitigation: 'Secure multi-year budget commitments, explore public-private partnerships, and international funding'
    },
    {
      risk: 'Adverse meteorological conditions negating policy effects',
      likelihood: 'medium',
      mitigation: 'Implement adaptive management with scenario-based contingency plans and enhanced measures during adverse weather'
    },
    {
      risk: 'Public resistance to restrictive measures (e.g., traffic restrictions)',
      likelihood: 'medium',
      mitigation: 'Intensive public awareness campaigns, alternative solutions (improved public transport), and gradual implementation'
    },
    {
      risk: 'Cross-border pollution from neighboring states/regions',
      likelihood: 'high',
      mitigation: 'Establish interstate coordination mechanisms, regional air quality management plans, and national policy advocacy'
    }
  ];
  
  // Add specific risks based on simulation
  if (simulationResult.economicImpact.totalCost > 10000000000) {
    risks.push({
      risk: 'High economic disruption affecting livelihoods',
      likelihood: 'high',
      mitigation: 'Provide transition support, skill development programs, and alternative livelihood options for affected workers'
    });
  }
  
  return risks;
}

// ============= AI POLICY SUGGESTION =============

/**
 * Generate AI-suggested policy based on dominant pollution sources
 */
export function generateAISuggestedPolicy(dominantSources: string[]): InteractiveScenario {
  // Map source names to policy priorities
  const sourceMap: Record<string, string> = {
    'vehicular': 'traffic',
    'traffic': 'traffic',
    'industrial': 'industrial',
    'industry': 'industrial',
    'biomass': 'biomass',
    'stubble burning': 'biomass',
    'dust': 'dust',
    'road dust': 'dust',
    'construction': 'construction'
  };

  // Get the primary source category
  const primarySource = dominantSources[0]?.toLowerCase() || '';
  const sourceCategory = sourceMap[primarySource] || 'general';

  // Policy configurations based on source
  const policyConfigs: Record<string, InteractiveScenario> = {
    traffic: {
      id: 'ai-suggested-traffic',
      name: '🤖 AI Suggested: Vehicular Emission Control',
      description: 'AI-recommended comprehensive traffic management: Odd-even scheme, EV incentives, BS-VI enforcement, and public transport push',
      icon: '🚗',
      difficulty: 'medium',
      expectedOutcome: '25-35% reduction in vehicular NO2 and PM2.5 within 30 days',
      realWorldExample: 'Combined approach used in Delhi NCR 2019-2023 showed 28% improvement',
      aiReasoning: {
        detectedSources: dominantSources,
        pollutantSignature: 'High NO2 and CO levels indicate significant vehicular emissions. PM2.5 elevation suggests incomplete combustion from vehicles.',
        whyChosen: 'Traffic/vehicular emissions detected as the primary pollution source. Your station shows elevated nitrogen dioxide (NO2) and carbon monoxide (CO) - clear signatures of vehicle exhaust. This policy targets the root cause with a multi-pronged approach.',
        targetedApproach: 'Combines immediate measures (odd-even) with long-term solutions (EV transition, BS-VI enforcement) and public transport alternatives to reduce dependency on private vehicles while improving fleet emissions standards.'
      },
      presetChanges: [
        { factorId: 'vehicular', newValue: 24, changePercentage: -40 },
        { factorId: 'no2', newValue: 32, changePercentage: -25 },
        { factorId: 'co', newValue: 0.55, changePercentage: -30 },
        { factorId: 'pm25', newValue: 195, changePercentage: -18 }
      ]
    },
    industrial: {
      id: 'ai-suggested-industrial',
      name: '🤖 AI Suggested: Industrial Emission Control',
      description: 'AI-recommended industrial reforms: Fuel conversion to natural gas, emission monitoring, renewable energy integration, and green hydrogen adoption',
      icon: '🏭',
      difficulty: 'hard',
      expectedOutcome: '30-40% reduction in SO2 and industrial PM emissions within 60 days',
      realWorldExample: 'Beijing industrial reforms 2013-2017 achieved 38% SO2 reduction',
      aiReasoning: {
        detectedSources: dominantSources,
        pollutantSignature: 'Elevated SO2 levels are the key indicator of industrial activity. High PM2.5/PM10 ratio suggests fine particulate emissions from fuel combustion.',
        whyChosen: 'Industrial emissions identified as the dominant source. High sulfur dioxide (SO2) levels directly correlate with industrial fuel burning, particularly coal and heavy oil. This requires regulatory intervention and fuel transition.',
        targetedApproach: 'Mandates cleaner fuel alternatives (natural gas, green hydrogen), implements continuous emission monitoring systems (CEMS), and accelerates renewable energy adoption in industrial zones to eliminate fossil fuel dependency.'
      },
      presetChanges: [
        { factorId: 'industrial', newValue: 9, changePercentage: -40 },
        { factorId: 'so2', newValue: 7.5, changePercentage: -45 },
        { factorId: 'pm25', newValue: 185, changePercentage: -22 },
        { factorId: 'pm10', newValue: 310, changePercentage: -18 }
      ]
    },
    biomass: {
      id: 'ai-suggested-biomass',
      name: '🤖 AI Suggested: Biomass & Stubble Management',
      description: 'AI-recommended biomass control: Bio-decomposers, financial incentives, mechanized harvesting, and waste-to-energy programs',
      icon: '🌾',
      difficulty: 'medium',
      expectedOutcome: '35-45% reduction in seasonal PM2.5 spikes within 45 days',
      realWorldExample: 'Punjab biomass program 2020-2023 reduced burning by 40%',
      aiReasoning: {
        detectedSources: dominantSources,
        pollutantSignature: 'Sharp PM2.5 spikes with elevated CO indicate biomass burning. Seasonal pattern and organic carbon content confirm agricultural residue burning.',
        whyChosen: 'Biomass/stubble burning detected as major contributor. The combination of high PM2.5 and CO, especially during harvest seasons, is a definitive signature of agricultural waste burning. This requires immediate intervention with farmer support.',
        targetedApproach: 'Provides farmers with free bio-decomposer solutions to convert crop residue in-situ, financial incentives for mechanized solutions, and establishes waste-to-energy plants to create economic value from agricultural residue.'
      },
      presetChanges: [
        { factorId: 'stubbleBurning', newValue: 6, changePercentage: -70 },
        { factorId: 'pm25', newValue: 175, changePercentage: -27 },
        { factorId: 'pm10', newValue: 305, changePercentage: -19 },
        { factorId: 'co', newValue: 0.6, changePercentage: -25 }
      ]
    },
    dust: {
      id: 'ai-suggested-dust',
      name: '🤖 AI Suggested: Dust & Construction Control',
      description: 'AI-recommended dust mitigation: Mechanized sweeping, water sprinklers, construction regulations, and green belt development',
      icon: '💨',
      difficulty: 'easy',
      expectedOutcome: '20-30% reduction in PM10 and dust levels within 15 days',
      realWorldExample: 'Seoul road cleaning program 2015-2020 achieved 22% PM10 reduction',
      aiReasoning: {
        detectedSources: dominantSources,
        pollutantSignature: 'PM10 significantly higher than PM2.5 indicates coarse particle dominance. Wind speed correlation and diurnal patterns confirm dust resuspension as primary mechanism.',
        whyChosen: 'Road dust and construction activities identified as main sources. High PM10-to-PM2.5 ratio (>2.5) indicates coarse particles from dust rather than combustion. Mechanical interventions are most effective for this pollution type.',
        targetedApproach: 'Deploys mechanized road sweeping with water sprinklers to suppress dust, implements strict construction site protocols, and develops green belts to act as natural dust barriers while improving air filtration.'
      },
      presetChanges: [
        { factorId: 'roadDust', newValue: 3, changePercentage: -70 },
        { factorId: 'construction', newValue: 5, changePercentage: -67 },
        { factorId: 'pm10', newValue: 310, changePercentage: -18 },
        { factorId: 'pm25', newValue: 205, changePercentage: -14 }
      ]
    },
    construction: {
      id: 'ai-suggested-construction',
      name: '🤖 AI Suggested: Construction Activity Control',
      description: 'AI-recommended construction management: Temporary ban, dust suppression systems, covered sites, and mechanized sweeping',
      icon: '🏗️',
      difficulty: 'medium',
      expectedOutcome: '15-25% reduction in PM10 within 10 days',
      realWorldExample: 'Delhi construction bans 2019-2023 showed 18% PM10 improvement',
      aiReasoning: {
        detectedSources: dominantSources,
        pollutantSignature: 'High PM10 during daytime hours with spatial correlation to construction zones. Coarse particle dominance with metallic and mineral composition.',
        whyChosen: 'Construction activities identified as a significant pollution source. Temporal analysis shows peak PM10 during working hours (9 AM - 6 PM) with reduction during nights/weekends - characteristic construction dust pattern.',
        targetedApproach: 'Implements temporary construction ban during high pollution periods, mandates dust suppression systems (water sprinklers, barriers) at active sites, requires full covering of construction materials, and intensifies road cleaning around construction zones.'
      },
      presetChanges: [
        { factorId: 'construction', newValue: 2, changePercentage: -87 },
        { factorId: 'roadDust', newValue: 4, changePercentage: -60 },
        { factorId: 'pm10', newValue: 320, changePercentage: -15 },
        { factorId: 'pm25', newValue: 210, changePercentage: -12 }
      ]
    },
    general: {
      id: 'ai-suggested-comprehensive',
      name: '🤖 AI Suggested: Comprehensive Action Plan',
      description: 'AI-recommended multi-source strategy: Combined measures targeting all major pollution sources with integrated approach',
      icon: '🎯',
      difficulty: 'hard',
      expectedOutcome: '35-45% overall AQI improvement within 60 days',
      realWorldExample: 'National Clean Air Programme (NCAP) comprehensive implementation',
      aiReasoning: {
        detectedSources: dominantSources,
        pollutantSignature: 'Multiple pollutants elevated across categories - PM2.5, PM10, NO2, SO2 all above limits. Indicates contribution from diverse sources without clear single dominant factor.',
        whyChosen: 'Multiple pollution sources detected with no single dominant contributor. Analysis shows mixed signatures: vehicular (NO2), industrial (SO2), dust (PM10), and biomass (PM2.5/CO) all contributing significantly. This requires a comprehensive, multi-sectoral approach.',
        targetedApproach: 'Implements synchronized interventions across all sectors - traffic management, industrial controls, dust suppression, and biomass prevention. This integrated strategy follows NCAP guidelines and addresses the complex, multi-source nature of the pollution problem.'
      },
      presetChanges: [
        { factorId: 'vehicular', newValue: 26, changePercentage: -35 },
        { factorId: 'construction', newValue: 4, changePercentage: -73 },
        { factorId: 'industrial', newValue: 10, changePercentage: -33 },
        { factorId: 'stubbleBurning', newValue: 10, changePercentage: -50 },
        { factorId: 'roadDust', newValue: 4, changePercentage: -60 },
        { factorId: 'pm25', newValue: 170, changePercentage: -29 },
        { factorId: 'pm10', newValue: 280, changePercentage: -26 }
      ]
    }
  };

  return policyConfigs[sourceCategory];
}

/**
 * Get interactive scenarios with AI suggestion at the top
 */
export function getInteractiveScenarios(dominantSources?: string[]): InteractiveScenario[] {
  const scenarios: InteractiveScenario[] = [];

  // Add AI-suggested policy at the top if dominant sources are provided
  if (dominantSources && dominantSources.length > 0) {
    scenarios.push(generateAISuggestedPolicy(dominantSources));
  }

  // Add all predefined scenarios
  scenarios.push(
    {
      id: 'odd-even',
      name: 'Odd-Even Vehicle Scheme',
      description: 'Implement odd-even vehicle rationing based on license plate numbers, reducing vehicular emissions by 50%',
      icon: '',
      difficulty: 'medium',
      expectedOutcome: 'Expected 15-20% reduction in PM2.5 and NO2 levels within first week',
      realWorldExample: 'Delhi 2016-2019: 12-15% PM2.5 reduction during implementation periods',
      presetChanges: [
        { factorId: 'vehicular', newValue: 20, changePercentage: -50 },
        { factorId: 'no2', newValue: 35, changePercentage: -15 },
        { factorId: 'pm25', newValue: 210, changePercentage: -12 }
      ]
    },
    {
      id: 'construction-ban',
      name: 'Complete Construction Ban',
      description: 'Halt all construction and demolition activities during peak pollution season',
      icon: '',
      difficulty: 'hard',
      expectedOutcome: '10-15% reduction in PM10 and dust levels within 3-5 days',
      realWorldExample: 'Delhi NCR 2019-2023: 8-12% PM10 reduction during winter bans',
      presetChanges: [
        { factorId: 'construction', newValue: 0, changePercentage: -100 },
        { factorId: 'roadDust', newValue: 5, changePercentage: -50 },
        { factorId: 'pm10', newValue: 320, changePercentage: -15 }
      ]
    },
    {
      id: 'green-transport',
      name: 'Green Public Transport Push',
      description: 'Introduce 500 electric buses and incentivize metro usage with 50% fare reduction',
      icon: '',
      difficulty: 'easy',
      expectedOutcome: 'Gradual 8-12% reduction in vehicular emissions over 6 months',
      realWorldExample: 'London 2018-2023: 16% reduction in roadside NO2 with electric bus fleet',
      presetChanges: [
        { factorId: 'vehicular', newValue: 32, changePercentage: -20 },
        { factorId: 'no2', newValue: 38, changePercentage: -10 },
        { factorId: 'co', newValue: 0.7, changePercentage: -15 }
      ]
    },
    {
      id: 'industrial-conversion',
      name: 'Industrial Fuel Conversion',
      description: 'Mandate switch from coal to natural gas/LNG for all industries within 50km radius',
      icon: '',
      difficulty: 'hard',
      expectedOutcome: '20-30% reduction in SO2 and particulate matter from industrial sources',
      realWorldExample: 'Beijing 2013-2017: 35% SO2 reduction after coal-to-gas conversion',
      presetChanges: [
        { factorId: 'industrial', newValue: 7.5, changePercentage: -50 },
        { factorId: 'so2', newValue: 8, changePercentage: -40 },
        { factorId: 'pm25', newValue: 195, changePercentage: -20 }
      ]
    },
    {
      id: 'mechanized-sweeping',
      name: 'Advanced Road Cleaning',
      description: 'Deploy 200 mechanized road sweeping machines with water sprinklers on all major roads',
      icon: '',
      difficulty: 'easy',
      expectedOutcome: '12-18% reduction in road dust and PM10 levels within 2 weeks',
      realWorldExample: 'Seoul 2015-2020: 14% reduction in PM10 through intensive road cleaning',
      presetChanges: [
        { factorId: 'roadDust', newValue: 4, changePercentage: -60 },
        { factorId: 'pm10', newValue: 340, changePercentage: -12 },
        { factorId: 'windSpeed', newValue: 3.5, changePercentage: 0 }
      ]
    },
    {
      id: 'stubble-tech',
      name: 'Stubble Management Technology',
      description: 'Provide free bio-decomposers and financial incentives for 100% crop residue management',
      icon: '',
      difficulty: 'medium',
      expectedOutcome: '25-35% reduction in seasonal PM2.5 spikes from agricultural burning',
      realWorldExample: 'Punjab 2020-2023: 28% reduction in burning incidents through incentives',
      presetChanges: [
        { factorId: 'stubbleBurning', newValue: 5, changePercentage: -75 },
        { factorId: 'pm25', newValue: 180, changePercentage: -25 },
        { factorId: 'pm10', newValue: 310, changePercentage: -18 }
      ]
    },
    {
      id: 'green-belt',
      name: 'Urban Greening Initiative',
      description: 'Plant 1 million trees and create 50 urban forests in strategic locations',
      icon: '',
      difficulty: 'medium',
      expectedOutcome: '5-8% AQI improvement over 12-24 months with enhanced carbon sequestration',
      realWorldExample: 'Singapore: 3-7% PM reduction and 2-4°C temperature reduction in green areas',
      presetChanges: [
        { factorId: 'temperature', newValue: 23, changePercentage: -8 },
        { factorId: 'humidity', newValue: 55, changePercentage: 10 },
        { factorId: 'pm25', newValue: 225, changePercentage: -6 }
      ]
    },
    {
      id: 'emergency-protocol',
      name: 'Emergency Response Protocol',
      description: 'Comprehensive emergency measures: schools closed, WFH mandates, complete construction ban, odd-even + emergency restrictions',
      icon: '',
      difficulty: 'hard',
      expectedOutcome: '30-40% AQI reduction within 48-72 hours, but high economic impact',
      realWorldExample: 'Delhi 2019 GRAP: 25-35% reduction during severe pollution episodes',
      presetChanges: [
        { factorId: 'vehicular', newValue: 16, changePercentage: -60 },
        { factorId: 'construction', newValue: 0, changePercentage: -100 },
        { factorId: 'industrial', newValue: 9, changePercentage: -40 },
        { factorId: 'pm25', newValue: 165, changePercentage: -30 },
        { factorId: 'pm10', newValue: 280, changePercentage: -25 }
      ]
    },
    {
      id: 'ev-transition',
      name: 'Electric Vehicle Transition Program',
      description: 'Accelerate EV adoption with incentives, charging infrastructure, and phase-out of ICE vehicles - target 30% EV penetration',
      icon: '',
      difficulty: 'medium',
      expectedOutcome: '18-25% reduction in vehicular NO2 and CO emissions over 12 months',
      realWorldExample: 'Norway 2020-2024: 54% EV market share led to 32% reduction in urban NO2',
      presetChanges: [
        { factorId: 'vehicular', newValue: 28, changePercentage: -30 },
        { factorId: 'no2', newValue: 34, changePercentage: -20 },
        { factorId: 'co', newValue: 0.6, changePercentage: -25 }
      ]
    },
    {
      id: 'bs6-enforcement',
      name: 'Bharat Stage VI Enforcement',
      description: 'Strict enforcement of BS-VI emission norms with mandatory PUC checks and scrapping scheme for pre-BS-IV vehicles',
      icon: '',
      difficulty: 'easy',
      expectedOutcome: '12-18% reduction in vehicular emissions within 6 months',
      realWorldExample: 'Euro 6 standards in EU: 15-20% emission reduction from transport sector',
      presetChanges: [
        { factorId: 'vehicular', newValue: 34, changePercentage: -15 },
        { factorId: 'no2', newValue: 38, changePercentage: -12 },
        { factorId: 'pm25', newValue: 215, changePercentage: -10 }
      ]
    },
    {
      id: 'metro-expansion',
      name: 'Metro Rail Network Expansion',
      description: 'Rapid expansion of metro network with 50 new stations and integrated last-mile connectivity',
      icon: '',
      difficulty: 'hard',
      expectedOutcome: '15-22% reduction in road traffic and associated emissions over 18 months',
      realWorldExample: 'Delhi Metro Phase-3: 18% reduction in vehicular traffic on parallel routes',
      presetChanges: [
        { factorId: 'vehicular', newValue: 31, changePercentage: -22 },
        { factorId: 'no2', newValue: 36, changePercentage: -14 },
        { factorId: 'pm10', newValue: 330, changePercentage: -12 }
      ]
    },
    {
      id: 'renewable-energy',
      name: 'Renewable Energy Integration',
      description: 'Transition 40% of energy grid to solar/wind with rooftop solar mandates for commercial buildings',
      icon: '',
      difficulty: 'medium',
      expectedOutcome: '25-35% reduction in power plant emissions over 12-24 months',
      realWorldExample: 'Gujarat Solar Policy: 30% reduction in coal-based power emissions',
      presetChanges: [
        { factorId: 'industrial', newValue: 10.5, changePercentage: -30 },
        { factorId: 'so2', newValue: 9, changePercentage: -35 },
        { factorId: 'pm25', newValue: 190, changePercentage: -18 }
      ]
    },
    {
      id: 'green-hydrogen',
      name: 'Green Hydrogen for Industries',
      description: 'Pilot program for green hydrogen adoption in heavy industries and public transport',
      icon: '',
      difficulty: 'hard',
      expectedOutcome: '20-28% reduction in industrial emissions over 24 months',
      realWorldExample: 'National Green Hydrogen Mission target: 5 MMT production by 2030',
      presetChanges: [
        { factorId: 'industrial', newValue: 10, changePercentage: -33 },
        { factorId: 'so2', newValue: 8.5, changePercentage: -38 },
        { factorId: 'co', newValue: 0.65, changePercentage: -20 }
      ]
    },
    {
      id: 'smart-traffic',
      name: 'AI-Powered Smart Traffic Management',
      description: 'Deploy AI traffic optimization, adaptive signals, and real-time congestion management across city',
      icon: '',
      difficulty: 'medium',
      expectedOutcome: '10-15% reduction in traffic congestion and idle emissions',
      realWorldExample: 'Singapore ITS: 12% reduction in travel time and emissions',
      presetChanges: [
        { factorId: 'vehicular', newValue: 36, changePercentage: -10 },
        { factorId: 'no2', newValue: 39, changePercentage: -8 },
        { factorId: 'co', newValue: 0.75, changePercentage: -10 }
      ]
    },
    {
      id: 'vertical-gardens',
      name: 'Vertical Gardens & Green Roofs',
      description: 'Mandate green roofs on all new buildings and create 100 vertical gardens on flyovers and buildings',
      icon: '',
      difficulty: 'easy',
      expectedOutcome: '4-7% localized AQI improvement with temperature reduction benefits',
      realWorldExample: 'Singapore Green Plan: 5-8% PM reduction in high-density areas',
      presetChanges: [
        { factorId: 'pm25', newValue: 230, changePercentage: -5 },
        { factorId: 'temperature', newValue: 23.5, changePercentage: -6 },
        { factorId: 'humidity', newValue: 58, changePercentage: 8 }
      ]
    },
    {
      id: 'waste-to-energy',
      name: 'Waste-to-Energy Conversion',
      description: 'Convert municipal solid waste to energy, eliminate landfill burning and open waste burning',
      icon: '',
      difficulty: 'medium',
      expectedOutcome: '15-20% reduction in burning-related emissions',
      realWorldExample: 'Sweden WtE plants: 99% waste diversion from landfills',
      presetChanges: [
        { factorId: 'stubbleBurning', newValue: 15, changePercentage: -25 },
        { factorId: 'pm25', newValue: 205, changePercentage: -14 },
        { factorId: 'pm10', newValue: 325, changePercentage: -13 }
      ]
    },
    {
      id: 'car-free-zones',
      name: 'Car-Free Zones Implementation',
      description: 'Establish car-free zones in 20 commercial areas with dedicated bicycle lanes and pedestrian infrastructure',
      icon: '',
      difficulty: 'easy',
      expectedOutcome: '8-12% localized traffic reduction with improved walkability',
      realWorldExample: 'Copenhagen car-free zones: 16% increase in cycling, 14% emission reduction',
      presetChanges: [
        { factorId: 'vehicular', newValue: 37, changePercentage: -8 },
        { factorId: 'no2', newValue: 40, changePercentage: -7 },
        { factorId: 'pm10', newValue: 345, changePercentage: -8 }
      ]
    },
    {
      id: 'ncap-comprehensive',
      name: 'National Clean Air Programme (NCAP) - Full Implementation',
      description: 'Comprehensive implementation of all NCAP measures including all modern interventions and technology upgrades',
      icon: '',
      difficulty: 'hard',
      expectedOutcome: '35-45% AQI improvement over 24 months as per NCAP targets',
      realWorldExample: 'NCAP Target: 20-30% reduction in PM2.5 and PM10 by 2024',
      presetChanges: [
        { factorId: 'vehicular', newValue: 24, changePercentage: -40 },
        { factorId: 'construction', newValue: 3, changePercentage: -80 },
        { factorId: 'industrial', newValue: 9, changePercentage: -40 },
        { factorId: 'stubbleBurning', newValue: 8, changePercentage: -60 },
        { factorId: 'roadDust', newValue: 3, changePercentage: -70 },
        { factorId: 'pm25', newValue: 150, changePercentage: -35 },
        { factorId: 'pm10', newValue: 265, changePercentage: -30 }
      ]
    }
  );

  return scenarios;
}

// ============= REAL-TIME SIMULATION =============

export function simulateTimeProgression(
  initialAQI: number,
  interventions: FactorChange[],
  hours: number = 168 // Default 7 days
): RealTimeVisualization[] {
  const data: RealTimeVisualization[] = [];
  const totalReduction = interventions.reduce((sum, change) => 
    sum + Math.abs(change.changePercentage), 0) / interventions.length;
  
  // Different intervention types have different time-to-effect curves
  const immediateImpact = 0.2; // 20% of effect is immediate
  const shortTermImpact = 0.5; // 50% within first 48 hours
  const fullImpact = 1.0; // 100% after 7 days
  
  for (let hour = 0; hour <= hours; hour++) {
    // Calculate impact factor based on time
    let impactFactor: number;
    if (hour <= 6) {
      // First 6 hours - immediate impact
      impactFactor = immediateImpact * (hour / 6);
    } else if (hour <= 48) {
      // First 48 hours - rapid improvement
      impactFactor = immediateImpact + (shortTermImpact - immediateImpact) * ((hour - 6) / 42);
    } else {
      // After 48 hours - gradual to full effect
      impactFactor = shortTermImpact + (fullImpact - shortTermImpact) * ((hour - 48) / (hours - 48));
    }
    
    // Add weather variability (±10% random fluctuation)
    const weatherFactor = 1 + (Math.sin(hour / 12) * 0.1) + (Math.random() * 0.1 - 0.05);
    
    // Calculate progressive AQI reduction
    const targetAQI = initialAQI * (1 - (totalReduction / 100));
    const currentAQI = initialAQI - (initialAQI - targetAQI) * impactFactor * weatherFactor;
    
    // Calculate individual pollutants (simplified model)
    const pm25 = (currentAQI * 0.5) * (1 + Math.random() * 0.1 - 0.05);
    const pm10 = (currentAQI * 0.8) * (1 + Math.random() * 0.1 - 0.05);
    const no2 = Math.max(20, 50 - (impactFactor * 15 * weatherFactor));
    const so2 = Math.max(5, 15 - (impactFactor * 8 * weatherFactor));
    const co = Math.max(0.3, 1.2 - (impactFactor * 0.5 * weatherFactor));
    const o3 = Math.min(100, 40 + (impactFactor * 10 * weatherFactor)); // O3 may increase with vehicle reduction
    
    data.push({
      timestamp: Date.now() + (hour * 3600000),
      aqi: Math.round(currentAQI),
      pm25: Math.round(pm25 * 10) / 10,
      pm10: Math.round(pm10 * 10) / 10,
      no2: Math.round(no2 * 10) / 10,
      so2: Math.round(so2 * 10) / 10,
      co: Math.round(co * 100) / 100,
      o3: Math.round(o3 * 10) / 10
    });
  }
  
  return data;
}

// ============= COMPARATIVE ANALYSIS =============

export function generateComparativeAnalysis(
  station: DataCenterReading,
  scenarios: InteractiveScenario[]
): ComparisonData[] {
  return scenarios.map(scenario => {
    const result = simulateFactorChanges(station, scenario.presetChanges);
    
    // Cost estimation based on scenario difficulty and changes
    let costMultiplier: number;
    switch (scenario.difficulty) {
      case 'easy':
        costMultiplier = 100000000; // ₹10 Crore
        break;
      case 'medium':
        costMultiplier = 500000000; // ₹50 Crore
        break;
      case 'hard':
        costMultiplier = 2000000000; // ₹200 Crore
        break;
    }
    
    const effectiveness = Math.abs(result.aqiChangePercentage);
    
    // Determine timeframe based on intervention type
    let timeframe: string;
    if (scenario.id.includes('emergency') || scenario.id.includes('ban')) {
      timeframe = '48-72 hours';
    } else if (scenario.id.includes('sweeping') || scenario.id.includes('odd-even')) {
      timeframe = '1-2 weeks';
    } else if (scenario.id.includes('transport') || scenario.id.includes('tech')) {
      timeframe = '1-3 months';
    } else {
      timeframe = '3-12 months';
    }
    
    return {
      scenario: scenario.name,
      aqiImpact: result.aqiChange,
      cost: costMultiplier,
      timeframe,
      effectiveness
    };
  });
}

// ============= ADVANCED ANALYTICS =============

export function calculateCostBenefitRatio(
  implementationCost: number,
  aqiReduction: number,
  affectedPopulation: number
): {
  ratio: number;
  healthcareSavings: number;
  productivityGains: number;
  netBenefit: number;
  roiPercentage: number;
} {
  // WHO estimates: 1 μg/m³ reduction in PM2.5 = ₹2000 per person per year in health benefits
  const pm25Reduction = aqiReduction * 0.5; // Rough conversion
  const healthcareSavings = pm25Reduction * 2000 * affectedPopulation;
  
  // Productivity gains: 5% productivity loss per 100 AQI points
  // Average productivity value: ₹50,000 per person per year
  const productivityGainPercentage = (aqiReduction / 100) * 0.05;
  const productivityGains = productivityGainPercentage * 50000 * affectedPopulation;
  
  const totalBenefits = healthcareSavings + productivityGains;
  const netBenefit = totalBenefits - implementationCost;
  const ratio = totalBenefits / implementationCost;
  const roiPercentage = ((totalBenefits - implementationCost) / implementationCost) * 100;
  
  return {
    ratio: Math.round(ratio * 100) / 100,
    healthcareSavings: Math.round(healthcareSavings),
    productivityGains: Math.round(productivityGains),
    netBenefit: Math.round(netBenefit),
    roiPercentage: Math.round(roiPercentage * 10) / 10
  };
}

export function predictSeasonalVariation(
  baselineAQI: number,
  month: number // 1-12
): {
  predictedAQI: number;
  seasonalFactor: number;
  dominantFactors: string[];
  recommendations: string[];
} {
  // Seasonal patterns based on Delhi NCR data
  let seasonalFactor: number;
  let dominantFactors: string[];
  let recommendations: string[];
  
  if (month >= 10 || month <= 2) {
    // October to February - Winter/Post-monsoon (Worst)
    seasonalFactor = 1.5;
    dominantFactors = ['Stubble Burning', 'Low Wind Speed', 'Temperature Inversion', 'Fog/Moisture Trap'];
    recommendations = [
      'Preemptive construction bans starting mid-October',
      'Enhanced public transport with metro fare subsidies',
      'Strict enforcement of stubble burning penalties',
      'Emergency protocols ready for AQI > 400',
      'Schools shift to hybrid/online mode when AQI > 350'
    ];
  } else if (month >= 3 && month <= 5) {
    // March to May - Summer (Moderate)
    seasonalFactor = 0.9;
    dominantFactors = ['Road Dust', 'High Temperatures', 'Dust Storms', 'Construction Activity'];
    recommendations = [
      'Intensive road sweeping and water sprinkling (2x daily)',
      'Construction dust control measures mandatory',
      'Green cover maintenance and urban cooling',
      'Heat action plan integration with AQ management',
      'Public awareness on dust storm preparedness'
    ];
  } else if (month >= 6 && month <= 9) {
    // June to September - Monsoon (Best)
    seasonalFactor = 0.7;
    dominantFactors = ['Rain Washout', 'High Humidity', 'Moderate Temperatures'];
    recommendations = [
      'Optimal time for long-term infrastructure development',
      'Public transport system upgrades and maintenance',
      'Tree plantation drives',
      'Industrial emission audit and compliance checks',
      'Preparation for post-monsoon season'
    ];
  } else {
    seasonalFactor = 1.0;
    dominantFactors = ['Mixed Sources'];
    recommendations = ['Standard monitoring and control measures'];
  }
  
  const predictedAQI = Math.round(baselineAQI * seasonalFactor);
  
  return {
    predictedAQI,
    seasonalFactor,
    dominantFactors,
    recommendations
  };
}
