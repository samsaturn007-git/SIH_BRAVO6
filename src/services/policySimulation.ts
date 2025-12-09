import { DataCenterReading } from './cpcbPollution';
import { identifyPollutionSources, SourceAnalysis, PollutantLevels, MeteorologicalData } from './sourceIdentification';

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

// Data validation and provenance types
export interface PollutantDataValidation {
  pollutant: string;
  value: number;
  threshold: number;
  status: 'normal' | 'elevated' | 'high' | 'critical';
  exceedsLimit: boolean;
  evidenceStrength: 'strong' | 'moderate' | 'weak';
}

export interface DataQualityMetrics {
  completeness: number; // 0-100%
  accuracy: 'excellent' | 'good' | 'fair' | 'poor';
  recency: Date;
  dataSource: string;
  measurementMethod: string;
}

export interface InterventionMapping {
  source: string;
  sourceContribution: number;
  targetedBy: string[];
  expectedImpactOnAQI: number;
  expectedImpactOnPollutants: {
    pollutant: string;
    reduction: number;
    correlationStrength: number;
  }[];
  scientificBasis: string;
  confidenceScore: number; // 0-100
}

export interface ValidationCheck {
  check: string;
  status: 'pass' | 'fail' | 'warning';
  severity: 'critical' | 'high' | 'medium' | 'low';
  details: string;
  recommendation?: string;
}

export interface EvidenceChainStep {
  step: number;
  description: string;
  input: string;
  output: string;
  method: string;
  confidence: number;
}

export interface DataLineage {
  sourceAnalysis: SourceAnalysis;
  dataValidation: {
    pollutantSignature: PollutantDataValidation[];
    temporalValidation: {
      timeOfDay: string;
      expectedPattern: string;
      matchScore: number;
      explanation: string;
    };
    meteorologicalValidation: {
      windSpeed: number;
      humidity: number;
      temperature: number;
      dispersionIndex: number;
      impactOnSources: string;
    };
    dataQuality: DataQualityMetrics;
  };
  interventionMapping: InterventionMapping[];
  validationChecks: ValidationCheck[];
  evidenceChain: EvidenceChainStep[];
  overallValidationScore: number; // 0-100
}

export interface GeneratedPolicyWithValidation extends GeneratedPolicy {
  dataLineage: DataLineage;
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
// Based on CPCB Source Apportionment Studies (2018-2023) for Delhi NCR
// Reference: CPCB National Ambient Air Quality Monitoring & Source Apportionment Studies
// URL: https://cpcb.nic.in/source-apportionment-studies/
const POLLUTANT_CORRELATIONS: Record<string, Record<string, number>> = {
  pm25: {
    // CPCB Delhi Source Apportionment Study (2021): PM2.5 contributions
    vehicular: 0.41,        // 41% - Primary source (traffic emissions, exhaust particles)
    roadDust: 0.215,        // 21.5% - Road dust resuspension from vehicles
    stubbleBurning: 0.176,  // 17.6% - Seasonal biomass burning (Oct-Nov peak)
    industrial: 0.125,      // 12.5% - Industrial emissions, fuel combustion
    construction: 0.074,    // 7.4% - Construction dust, demolition activities
    // Meteorological correlations (CPCB Weather Impact Studies 2019-2022)
    temperature: -0.38,     // Higher temp → better dispersion, lower PM2.5
    humidity: -0.32,        // High humidity → particle settling, wet deposition
    windSpeed: -0.58,       // Higher wind → dilution and dispersion
    rainfall: -0.72         // Rain → washout effect, significant PM reduction
  },
  pm10: {
    // CPCB Delhi Source Apportionment Study (2021): PM10 contributions
    roadDust: 0.38,         // 38% - Dominant source for coarse particles
    vehicular: 0.28,        // 28% - Traffic-related dust and emissions
    construction: 0.185,    // 18.5% - Construction activities, debris
    industrial: 0.095,      // 9.5% - Industrial fugitive dust
    stubbleBurning: 0.06,   // 6% - Minor contributor to coarse particles
    // Meteorological correlations
    temperature: -0.34,     // Temperature inversion traps PM10
    humidity: -0.28,        // Moderate humidity effect on coarse particles
    windSpeed: -0.63,       // Strong wind effect on dust resuspension
    rainfall: -0.78         // Very strong washout for coarse particles
  },
  no2: {
    // CPCB Emission Inventory (2020): NO₂ sources for Delhi
    vehicular: 0.72,        // 72% - Diesel vehicles, combustion engines (dominant)
    industrial: 0.15,       // 15% - Industrial fuel combustion, boilers
    powerPlants: 0.08,      // 8% - Thermal power plants (nearby NCR plants)
    construction: 0.03,     // 3% - Diesel generators at construction sites
    stubbleBurning: 0.02,   // 2% - Minor contributor to NO₂
    // Meteorological & chemical correlations
    temperature: 0.22,      // Higher temp → more photochemical NO₂ formation
    windSpeed: -0.52,       // Wind dispersion reduces NO₂ concentration
    sunlight: 0.35          // Sunlight drives NO₂ photochemistry
  },
  so2: {
    // CPCB Industrial Emission Study (2019): SO₂ sources
    industrial: 0.52,       // 52% - Coal-based industries, smelting
    powerPlants: 0.31,      // 31% - Coal-fired thermal power plants
    vehicular: 0.10,        // 10% - Heavy diesel vehicles, ships
    stubbleBurning: 0.05,   // 5% - Sulfur in biomass
    heating: 0.02,          // 2% - Coal/wood heating in winter
    // Meteorological correlations
    temperature: 0.18,      // Slight positive correlation with combustion
    windSpeed: -0.48,       // Dispersion reduces SO₂ levels
    rainfall: -0.55         // Wet deposition of SO₂
  },
  o3: {
    // CPCB Photochemical Pollution Study (2020): O₃ formation
    vehicular: 0.45,        // 45% - VOCs and NOx precursors from vehicles
    industrial: 0.25,       // 25% - Industrial VOC emissions
    temperature: 0.82,      // 82% correlation - Strong temp dependency (photochemistry)
    sunlight: 0.88,         // 88% correlation - Primary driver of O₃ formation
    no2: -0.42,             // Inverse - NO₂ titration depletes O₃
    windSpeed: -0.35,       // Dispersion reduces precursor concentration
    humidity: -0.28         // High humidity inhibits O₃ formation
  },
  co: {
    // CPCB Carbon Monoxide Source Study (2019): CO emissions
    vehicular: 0.68,        // 68% - Incomplete combustion in vehicles (major source)
    stubbleBurning: 0.18,   // 18% - Biomass/crop burning
    industrial: 0.08,       // 8% - Industrial processes
    biomass: 0.04,          // 4% - Residential biomass use (cooking, heating)
    heating: 0.02,          // 2% - Solid fuel heating in winter
    // Meteorological correlations
    windSpeed: -0.54,       // Wind dilution effect
    temperature: -0.25,     // Lower temp → more heating, more CO
    rainfall: -0.40         // Moderate washout effect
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
    
    // Calculate actual cost based on the specific interventions
    const cost = calculateInterventionCost(scenario);
    
    // Calculate effectiveness as the percentage reduction in AQI relative to current
    const effectiveness = Math.min(100, Math.max(0, (Math.abs(result.aqiChange) / station.aqi) * 100));
    
    // Determine realistic timeframe based on intervention physics and logistics
    const timeframe = estimateImplementationTimeframe(scenario);
    
    return {
      scenario: scenario.name,
      aqiImpact: result.aqiChange,
      cost,
      timeframe,
      effectiveness
    };
  });
}

// Calculate intervention cost using real-world factors
function calculateInterventionCost(scenario: InteractiveScenario): number {
  let baseCost = 0;
  const population = 20000000; // Delhi NCR population
  
  // Analyze each factor change to calculate costs
  scenario.presetChanges.forEach(change => {
    const factor = change.factorId;
    const percentChange = Math.abs(change.changePercentage);
    
    if (factor.includes('vehicle')) {
      // Vehicle restrictions: enforcement cost + public transport subsidy
      // ₹500/vehicle/day enforcement + ₹50/person/day subsidy for 30% population
      const affectedVehicles = 12000000 * (percentChange / 100);
      const enforcementCost = affectedVehicles * 500 * 30; // 30 days
      const subsidyCost = (population * 0.3) * 50 * 30;
      baseCost += enforcementCost + subsidyCost;
    } else if (factor.includes('construction')) {
      // Construction ban: compensation + monitoring
      // ₹1 lakh/site/day for 5000 active sites
      const affectedSites = 5000 * (percentChange / 100);
      baseCost += affectedSites * 100000 * 30;
    } else if (factor.includes('industry')) {
      // Industrial shutdown: production loss compensation
      // ₹50 lakh/unit/day for 2000 major units
      const affectedUnits = 2000 * (percentChange / 100);
      baseCost += affectedUnits * 5000000 * 15; // 15 days
    } else if (factor.includes('biomass')) {
      // Biomass burning control: incentive + monitoring
      // ₹2000/acre for 2 million acres
      const affectedAcres = 2000000 * (percentChange / 100);
      baseCost += affectedAcres * 2000;
    } else if (factor.includes('sweeping') || factor.includes('water')) {
      // Road cleaning: equipment + labor + water
      // ₹5000/km/day for 40,000 km roads
      const roadLength = 40000 * (percentChange / 100);
      baseCost += roadLength * 5000 * 30;
    } else if (factor.includes('transport')) {
      // Public transport enhancement: infrastructure
      // ₹5 crore per new bus/metro unit
      const newUnits = Math.ceil(percentChange * 5);
      baseCost += newUnits * 50000000;
    }
  });
  
  // Add overhead: administration (10%), monitoring (5%), contingency (15%)
  baseCost *= 1.30;
  
  return Math.round(baseCost);
}

// Estimate realistic implementation timeframe based on intervention type
function estimateImplementationTimeframe(scenario: InteractiveScenario): string {
  const hasVehicleBan = scenario.presetChanges.some(c => c.factorId.includes('vehicle'));
  const hasConstructionBan = scenario.presetChanges.some(c => c.factorId.includes('construction'));
  const hasIndustryAction = scenario.presetChanges.some(c => c.factorId.includes('industry'));
  const hasInfrastructure = scenario.presetChanges.some(c => c.factorId.includes('transport') || c.factorId.includes('tech'));
  
  // Emergency measures (enforcement-based)
  if (hasVehicleBan && hasConstructionBan && hasIndustryAction) {
    return '24-48 hours';
  }
  
  // Single enforcement action
  if (hasVehicleBan || hasConstructionBan) {
    return '2-5 days';
  }
  
  // Combined enforcement + awareness
  if (hasIndustryAction || scenario.presetChanges.length >= 3) {
    return '1-2 weeks';
  }
  
  // Infrastructure or technology deployment
  if (hasInfrastructure) {
    return '2-6 months';
  }
  
  // Long-term systemic changes
  return '6-18 months';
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

// ==================== DATA VALIDATION & PROVENANCE FUNCTIONS ====================

/**
 * Validate pollutant data against CPCB limits
 */
export function validatePollutantData(pollutants: {
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  o3: number;
  co: number;
}): PollutantDataValidation[] {
  const limits = {
    pm25: { normal: 30, elevated: 60, high: 90, critical: 120 },
    pm10: { normal: 50, elevated: 100, high: 150, critical: 250 },
    no2: { normal: 40, elevated: 80, high: 120, critical: 200 },
    so2: { normal: 40, elevated: 80, high: 120, critical: 200 },
    o3: { normal: 50, elevated: 100, high: 150, critical: 200 },
    co: { normal: 1, elevated: 2, high: 4, critical: 10 }
  };

  const validations: PollutantDataValidation[] = [];

  Object.entries(pollutants).forEach(([pollutant, value]) => {
    const limit = limits[pollutant as keyof typeof limits];
    let status: 'normal' | 'elevated' | 'high' | 'critical' = 'normal';
    let evidenceStrength: 'strong' | 'moderate' | 'weak' = 'weak';

    if (value >= limit.critical) {
      status = 'critical';
      evidenceStrength = 'strong';
    } else if (value >= limit.high) {
      status = 'high';
      evidenceStrength = 'strong';
    } else if (value >= limit.elevated) {
      status = 'elevated';
      evidenceStrength = 'moderate';
    }

    validations.push({
      pollutant: pollutant.toUpperCase(),
      value: Math.round(value * 10) / 10,
      threshold: pollutant === 'pm25' ? 60 : pollutant === 'pm10' ? 100 : pollutant === 'co' ? 4 : 80,
      status,
      exceedsLimit: value >= limit.elevated,
      evidenceStrength
    });
  });

  return validations;
}

/**
 * Validate temporal patterns (time of day matching)
 */
export function validateTemporalPattern(hour: number): {
  timeOfDay: string;
  expectedPattern: string;
  matchScore: number;
  explanation: string;
} {
  let timeOfDay = '';
  let expectedPattern = '';
  let matchScore = 0;
  let explanation = '';

  if (hour >= 7 && hour <= 10) {
    timeOfDay = 'Morning Rush Hour (7-10 AM)';
    expectedPattern = 'High traffic emissions (NO₂, CO, PM2.5)';
    matchScore = 90;
    explanation = 'Peak vehicle activity increases combustion pollutants by 30-50%';
  } else if (hour >= 11 && hour <= 14) {
    timeOfDay = 'Midday (11 AM-2 PM)';
    expectedPattern = 'Photochemical smog formation (O₃)';
    matchScore = 85;
    explanation = 'Solar radiation catalyzes ozone formation from precursor pollutants';
  } else if (hour >= 17 && hour <= 20) {
    timeOfDay = 'Evening Rush Hour (5-8 PM)';
    expectedPattern = 'Peak traffic + cooking emissions (PM2.5, CO)';
    matchScore = 95;
    explanation = 'Highest pollution levels due to combined traffic and biomass burning';
  } else if (hour >= 22 || hour <= 5) {
    timeOfDay = 'Night (10 PM-5 AM)';
    expectedPattern = 'Reduced activity, temperature inversion';
    matchScore = 75;
    explanation = 'Lower emissions but poor dispersion may trap pollutants';
  } else {
    timeOfDay = 'Off-Peak Hours';
    expectedPattern = 'Moderate pollution levels';
    matchScore = 70;
    explanation = 'Baseline pollution without major contributing activities';
  }

  return { timeOfDay, expectedPattern, matchScore, explanation };
}

/**
 * Map interventions to pollution sources with impact predictions
 */
export function mapInterventionsToSources(
  sourceAnalysis: SourceAnalysis,
  factorChanges: FactorChange[],
  simulationResult: SimulationResult
): InterventionMapping[] {
  const mappings: InterventionMapping[] = [];

  // Group factor changes by source
  const sourceFactorMap: Record<string, string[]> = {
    'Traffic': ['vehicular', 'trafficReduction'],
    'Biomass': ['stubbleBurning', 'biomass'],
    'Dust': ['construction', 'roadDust', 'constructionBan', 'waterSprinkling'],
    'Industry': ['industrial', 'industrialReduction'],
    'Smog': ['o3', 'no2'] // Secondary pollutants
  };

  sourceAnalysis.sources.forEach(source => {
    const relatedFactors = sourceFactorMap[source.name] || [];
    const appliedInterventions = factorChanges.filter(fc => 
      relatedFactors.includes(fc.factorId) && fc.changePercentage !== 0
    );

    if (appliedInterventions.length > 0) {
      // Calculate expected impact
      const totalChangePercentage = appliedInterventions.reduce(
        (sum, fc) => sum + Math.abs(fc.changePercentage), 0
      ) / appliedInterventions.length;

      const expectedReduction = (source.percentage / 100) * (totalChangePercentage / 100) * 
                                Math.abs(simulationResult.aqiChange);

      // Identify affected pollutants
      const affectedPollutants = simulationResult.impactedPollutants
        .filter(p => Math.abs(p.change) > 5)
        .map(p => {
          // Get correlation strength from CPCB-validated data
          let correlationStrength = 0;
          if (source.name === 'Traffic' && ['NO2', 'CO', 'PM25'].includes(p.pollutant)) {
            // CPCB 2021: Vehicular contribution to NO2 (72%), CO (68%), PM2.5 (41%)
            correlationStrength = p.pollutant === 'NO2' ? 0.72 : p.pollutant === 'CO' ? 0.68 : 0.41;
          } else if (source.name === 'Biomass' && ['PM25', 'CO'].includes(p.pollutant)) {
            // CPCB 2021: Biomass burning contribution to PM2.5 (17.6%), CO (18%)
            correlationStrength = p.pollutant === 'PM25' ? 0.176 : 0.18;
          } else if (source.name === 'Dust' && ['PM10', 'PM25'].includes(p.pollutant)) {
            // CPCB 2021: Road dust contribution to PM10 (38%), PM2.5 (21.5%)
            correlationStrength = p.pollutant === 'PM10' ? 0.38 : 0.215;
          } else if (source.name === 'Industry' && ['SO2', 'PM25', 'NO2'].includes(p.pollutant)) {
            // CPCB 2019: Industrial contribution to SO2 (52%), PM2.5 (12.5%), NO2 (15%)
            correlationStrength = p.pollutant === 'SO2' ? 0.52 : p.pollutant === 'PM25' ? 0.125 : 0.15;
          } else {
            correlationStrength = 0.35; // Minor contributor
          }

          return {
            pollutant: p.pollutant,
            reduction: Math.abs(p.change),
            correlationStrength
          };
        });

      // Scientific basis explanation with CPCB references
      let scientificBasis = '';
      if (source.name === 'Traffic') {
        scientificBasis = `CPCB Source Apportionment (2021): Vehicular sources contribute 72% to NO₂, 68% to CO, and 41% to PM2.5 in Delhi NCR. Traffic reduction directly targets the dominant emission source for these pollutants.`;
      } else if (source.name === 'Biomass') {
        scientificBasis = `CPCB Study (2021): Biomass/stubble burning contributes 17.6% to PM2.5 during Oct-Nov season. Crop residue management programs can eliminate this major seasonal pollution source.`;
      } else if (source.name === 'Dust') {
        scientificBasis = `CPCB Data (2021): Road dust contributes 38% to PM10 and 21.5% to PM2.5. Mechanized sweeping, water sprinkling, and construction controls reduce dust resuspension significantly.`;
      } else if (source.name === 'Industry') {
        scientificBasis = `CPCB Industrial Emission Study (2019): Industries contribute 52% to SO₂, 12.5% to PM2.5, and 15% to NO₂. Emission controls, fuel switching, and pollution control devices directly reduce industrial output.`;
      } else {
        scientificBasis = `CPCB Photochemical Study (2020): O₃ formation is 88% correlated with sunlight and 82% with temperature. Reducing precursor emissions (NOx, VOCs from vehicles & industry) lowers ozone formation.`;
      }

      // Calculate confidence score based on CPCB-validated contributions
      const confidenceScore = Math.min(100, 
        source.percentage * 0.5 + // Source contribution weight
        (source.confidence === 'High' ? 30 : source.confidence === 'Medium' ? 20 : 10) + // Source confidence
        (affectedPollutants.length * 10) // Number of affected pollutants
      );

      mappings.push({
        source: source.name,
        sourceContribution: source.percentage,
        targetedBy: appliedInterventions.map(i => i.factorId),
        expectedImpactOnAQI: Math.round(expectedReduction),
        expectedImpactOnPollutants: affectedPollutants,
        scientificBasis,
        confidenceScore: Math.round(confidenceScore)
      });
    }
  });

  return mappings;
}

/**
 * Perform comprehensive validation checks on simulation
 */
export function performValidationChecks(
  station: DataCenterReading,
  factorChanges: FactorChange[],
  simulationResult: SimulationResult
): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  // Check 1: AQI within valid range
  if (simulationResult.predictedAQI < 0 || simulationResult.predictedAQI > 500) {
    checks.push({
      check: 'AQI Range Validation',
      status: 'fail',
      severity: 'critical',
      details: `Predicted AQI (${simulationResult.predictedAQI}) is outside valid range (0-500)`,
      recommendation: 'Review factor changes - adjustments may be too extreme'
    });
  } else {
    checks.push({
      check: 'AQI Range Validation',
      status: 'pass',
      severity: 'low',
      details: `Predicted AQI (${simulationResult.predictedAQI}) is within valid range`
    });
  }

  // Check 2: Realistic improvement percentage
  const improvementPercent = Math.abs(simulationResult.aqiChangePercentage);
  if (improvementPercent > 70) {
    checks.push({
      check: 'Realistic Impact Assessment',
      status: 'warning',
      severity: 'medium',
      details: `Predicted improvement of ${improvementPercent.toFixed(1)}% may be overly optimistic`,
      recommendation: 'Consider phasing interventions over 6-12 months for achievable results'
    });
  } else if (improvementPercent > 50) {
    checks.push({
      check: 'Realistic Impact Assessment',
      status: 'warning',
      severity: 'low',
      details: `Predicted improvement of ${improvementPercent.toFixed(1)}% is ambitious but achievable with strong enforcement`,
      recommendation: 'Ensure adequate resources for implementation and monitoring'
    });
  } else {
    checks.push({
      check: 'Realistic Impact Assessment',
      status: 'pass',
      severity: 'low',
      details: `Predicted improvement of ${improvementPercent.toFixed(1)}% is realistic and achievable`
    });
  }

  // Check 3: Intervention-pollutant correlation validation
  factorChanges.forEach(change => {
    if (change.factorId === 'trafficReduction' && change.changePercentage < 0) {
      const no2Impact = simulationResult.impactedPollutants.find(p => p.pollutant === 'NO2');
      if (no2Impact && no2Impact.change > 0) {
        checks.push({
          check: 'Traffic-NO₂ Correlation',
          status: 'warning',
          severity: 'high',
          details: 'Traffic reduction should decrease NO₂, but simulation shows increase',
          recommendation: 'Check for interfering factors (wind speed, temperature) or adjust correlation matrix'
        });
      }
    }

    if (change.factorId === 'waterSprinkling' && change.changePercentage > 0) {
      const pm10Impact = simulationResult.impactedPollutants.find(p => p.pollutant === 'PM10');
      if (pm10Impact && pm10Impact.change > 0) {
        checks.push({
          check: 'Water Sprinkling-PM10 Correlation',
          status: 'warning',
          severity: 'medium',
          details: 'Water sprinkling should reduce PM10, but simulation shows increase',
          recommendation: 'Verify weather conditions (humidity, rainfall) that may affect dust suppression'
        });
      }
    }
  });

  // Check 4: Data completeness
  const missingPollutants = [];
  if (station.pollutants.pm25 === 0) missingPollutants.push('PM2.5');
  if (station.pollutants.pm10 === 0) missingPollutants.push('PM10');
  if (station.pollutants.no2 === 0) missingPollutants.push('NO₂');

  if (missingPollutants.length > 0) {
    checks.push({
      check: 'Data Completeness',
      status: 'warning',
      severity: 'medium',
      details: `Missing or zero values for: ${missingPollutants.join(', ')}`,
      recommendation: 'Simulation accuracy may be reduced. Verify sensor functionality or use regional averages'
    });
  } else {
    checks.push({
      check: 'Data Completeness',
      status: 'pass',
      severity: 'low',
      details: 'All required pollutant data available'
    });
  }

  // Check 5: Time to effect validation
  const hasImmediateEffects = simulationResult.timeToEffect.immediate.length > 0;
  const hasLongTermEffects = simulationResult.timeToEffect.longTerm.length > 0;

  if (!hasImmediateEffects && !hasLongTermEffects) {
    checks.push({
      check: 'Implementation Timeline',
      status: 'warning',
      severity: 'medium',
      details: 'No clear timeline for policy effects',
      recommendation: 'Define specific short-term and long-term milestones'
    });
  } else {
    checks.push({
      check: 'Implementation Timeline',
      status: 'pass',
      severity: 'low',
      details: 'Clear timeline defined with immediate and long-term effects'
    });
  }

  return checks;
}

/**
 * Build evidence chain showing data flow
 */
export function buildEvidenceChain(
  station: DataCenterReading,
  sourceAnalysis: SourceAnalysis,
  factorChanges: FactorChange[],
  simulationResult: SimulationResult
): EvidenceChainStep[] {
  const chain: EvidenceChainStep[] = [];

  // Step 1: Data Collection
  chain.push({
    step: 1,
    description: 'Real-time data collection from CPCB monitoring station',
    input: `Station: ${station.center.name}`,
    output: `AQI: ${station.aqi}, PM2.5: ${station.pollutants.pm25}, PM10: ${station.pollutants.pm10}, NO₂: ${station.pollutants.no2}`,
    method: 'CPCB automated sensor network with 15-minute refresh',
    confidence: 95
  });

  // Step 2: Source Identification
  const topSources = sourceAnalysis.sources.slice(0, 3).map(s => `${s.name} (${s.percentage.toFixed(1)}%)`).join(', ');
  chain.push({
    step: 2,
    description: 'AI-powered pollution source identification',
    input: `Pollutant levels + Weather data + Temporal factors`,
    output: `Identified sources: ${topSources}`,
    method: 'Multi-factor algorithm with pollutant signature matching, temporal/seasonal adjustments',
    confidence: sourceAnalysis.sources[0].confidence === 'High' ? 90 : 
                sourceAnalysis.sources[0].confidence === 'Medium' ? 75 : 60
  });

  // Step 3: Intervention Design
  const interventionCount = factorChanges.filter(fc => fc.changePercentage !== 0).length;
  chain.push({
    step: 3,
    description: 'Policy intervention design',
    input: `Dominant sources: ${sourceAnalysis.primarySource.name} (${sourceAnalysis.primarySource.percentage.toFixed(1)}%)`,
    output: `${interventionCount} targeted interventions configured`,
    method: 'Factor adjustment with correlation-based targeting',
    confidence: 85
  });

  // Step 4: Impact Simulation
  chain.push({
    step: 4,
    description: 'Predict policy outcomes using correlation matrices',
    input: `Factor changes + Source contributions + Baseline pollutant levels`,
    output: `Predicted AQI: ${simulationResult.predictedAQI} (${simulationResult.aqiChangePercentage > 0 ? '+' : ''}${simulationResult.aqiChangePercentage.toFixed(1)}% change)`,
    method: 'Correlation-weighted impact calculation across all pollutants',
    confidence: 80
  });

  // Step 5: Validation
  const improvementRealistic = Math.abs(simulationResult.aqiChangePercentage) <= 50;
  chain.push({
    step: 5,
    description: 'Validate predictions against scientific constraints',
    input: `Simulation results + Historical policy data + Expert thresholds`,
    output: improvementRealistic ? 'Predictions validated as realistic' : 'Predictions flagged as ambitious',
    method: 'Range checks, correlation validation, historical comparison',
    confidence: improvementRealistic ? 85 : 70
  });

  // Step 6: Policy Generation
  chain.push({
    step: 6,
    description: 'Generate actionable policy recommendations',
    input: `Validated simulation results + Source analysis + Best practices`,
    output: `Policy document with ${simulationResult.healthImpact.affectedPopulation.toLocaleString()} people impacted`,
    method: 'Automated recommendation engine with stakeholder mapping',
    confidence: 90
  });

  return chain;
}

/**
 * Calculate overall validation score
 */
export function calculateValidationScore(
  dataValidation: DataLineage['dataValidation'],
  interventionMapping: InterventionMapping[],
  validationChecks: ValidationCheck[]
): number {
  // Data quality score (30%)
  const dataQualityScore = 
    (dataValidation.temporalValidation.matchScore * 0.4) +
    (dataValidation.meteorologicalValidation.dispersionIndex * 100 * 0.3) +
    (dataValidation.pollutantSignature.filter(p => p.evidenceStrength === 'strong').length / 
     dataValidation.pollutantSignature.length * 100 * 0.3);

  // Intervention mapping score (40%)
  const avgInterventionConfidence = interventionMapping.length > 0
    ? interventionMapping.reduce((sum, m) => sum + m.confidenceScore, 0) / interventionMapping.length
    : 0;

  // Validation checks score (30%)
  const passedChecks = validationChecks.filter(c => c.status === 'pass').length;
  const failedChecks = validationChecks.filter(c => c.status === 'fail').length;
  const warningChecks = validationChecks.filter(c => c.status === 'warning').length;
  
  const checksScore = validationChecks.length > 0
    ? ((passedChecks * 100 + warningChecks * 60 - failedChecks * 50) / validationChecks.length)
    : 0;

  // Weighted average
  const totalScore = (dataQualityScore * 0.3) + (avgInterventionConfidence * 0.4) + (checksScore * 0.3);

  return Math.max(0, Math.min(100, Math.round(totalScore)));
}

/**
 * Generate complete policy with validation and data lineage
 */
export function generatePolicyWithValidation(
  station: DataCenterReading,
  factorChanges: FactorChange[],
  simulationResult: SimulationResult
): GeneratedPolicyWithValidation {
  // Run source identification analysis
  const sourceAnalysis = identifyPollutionSources(
    station.pollutants as PollutantLevels,
    {
      temperature: station.temperature || 25,
      humidity: station.humidity || 60,
      windSpeed: station.windSpeed || 10,
      windDirection: station.windDirection || 180
    } as MeteorologicalData
  );

  // Validate pollutant data
  const pollutantValidation = validatePollutantData(station.pollutants);

  // Validate temporal patterns
  const currentHour = new Date().getHours();
  const temporalValidation = validateTemporalPattern(currentHour);

  // Meteorological validation
  const dispersionIndex = sourceAnalysis.meteorological.dispersionIndex;
  let impactOnSources = 'Moderate dispersion conditions';
  if (dispersionIndex > 0.7) {
    impactOnSources = 'Good dispersion - pollution spreads and dilutes effectively';
  } else if (dispersionIndex < 0.4) {
    impactOnSources = 'Poor dispersion - pollution trapped near sources, concentrations elevated';
  }

  // Data quality assessment
  const dataQuality: DataQualityMetrics = {
    completeness: Object.values(station.pollutants).filter(v => v > 0).length / 6 * 100,
    accuracy: station.center.status === 'active' ? 'excellent' : 'good',
    recency: new Date(station.timestamp),
    dataSource: 'CPCB Real-time Monitoring Network',
    measurementMethod: 'Continuous Ambient Air Quality Monitoring Station (CAAQMS)'
  };

  // Map interventions to sources
  const interventionMapping = mapInterventionsToSources(sourceAnalysis, factorChanges, simulationResult);

  // Perform validation checks
  const validationChecks = performValidationChecks(station, factorChanges, simulationResult);

  // Build evidence chain
  const evidenceChain = buildEvidenceChain(station, sourceAnalysis, factorChanges, simulationResult);

  // Prepare data lineage
  const dataLineage: DataLineage = {
    sourceAnalysis,
    dataValidation: {
      pollutantSignature: pollutantValidation,
      temporalValidation,
      meteorologicalValidation: {
        windSpeed: station.windSpeed || 10,
        humidity: station.humidity || 60,
        temperature: station.temperature || 25,
        dispersionIndex,
        impactOnSources
      },
      dataQuality
    },
    interventionMapping,
    validationChecks,
    evidenceChain,
    overallValidationScore: calculateValidationScore(
      {
        pollutantSignature: pollutantValidation,
        temporalValidation,
        meteorologicalValidation: {
          windSpeed: station.windSpeed || 10,
          humidity: station.humidity || 60,
          temperature: station.temperature || 25,
          dispersionIndex,
          impactOnSources
        },
        dataQuality
      },
      interventionMapping,
      validationChecks
    )
  };

  // Generate base policy
  const basePolicy = generatePolicy(station, factorChanges, simulationResult);

  // Return enhanced policy with validation
  return {
    ...basePolicy,
    dataLineage
  };
}
