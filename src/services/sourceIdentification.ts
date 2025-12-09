/**
 * Enhanced Smart Algorithm for Pollution Source Identification
 * Based on CPCB pollutant limits, temporal patterns, and meteorological factors
 */

export interface PollutantLevels {
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
}

export interface MeteorologicalData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
}

export interface SourceContribution {
  name: string;
  percentage: number;
  score: number;
  color: string;
  icon: string;
  isPrimary: boolean;
  confidence: 'High' | 'Medium' | 'Low' | 'Mixed';
  trend: 'Increasing' | 'Stable' | 'Decreasing';
  impactLevel: 'Critical' | 'Major' | 'Moderate' | 'Minor' | 'Negligible';
}

export interface SourceAnalysis {
  sources: SourceContribution[];
  primarySource: SourceContribution;
  timestamp: Date;
  details: {
    peakHours?: string;
    mainPollutants: string[];
    nearbyFactors?: string;
    seasonalImpact?: string;
    weatherInfluence?: string;
  };
  meteorological: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: string;
    dispersionIndex: number;
  };
  recommendations: string[];
}

// CPCB 24-hour reference limits (µg/m³ for most, mg/m³ for CO)
const CPCB_LIMITS = {
  pm25: 60,
  pm10: 100,
  no2: 80,
  so2: 80,
  co: 4,
  o3: 100
};

/**
 * Normalize pollutant values against CPCB limits
 */
const normalizePollutants = (pollutants: PollutantLevels): PollutantLevels => {
  return {
    pm25: pollutants.pm25 / CPCB_LIMITS.pm25,
    pm10: pollutants.pm10 / CPCB_LIMITS.pm10,
    no2: pollutants.no2 / CPCB_LIMITS.no2,
    so2: pollutants.so2 / CPCB_LIMITS.so2,
    co: pollutants.co / CPCB_LIMITS.co,
    o3: pollutants.o3 / CPCB_LIMITS.o3
  };
};

/**
 * Get temporal factor based on time of day
 */
const getTemporalFactor = (hour: number) => {
  // Morning rush hour (7-10 AM) - High traffic
  if (hour >= 7 && hour <= 10) {
    return { traffic: 1.4, industrial: 1.1, biomass: 0.8, dust: 1.0, smog: 0.9 };
  }
  // Midday (11 AM - 2 PM) - High photochemical activity
  else if (hour >= 11 && hour <= 14) {
    return { traffic: 1.0, industrial: 1.2, biomass: 0.6, dust: 1.3, smog: 1.5 };
  }
  // Evening rush hour (5-8 PM) - Peak traffic + cooking emissions
  else if (hour >= 17 && hour <= 20) {
    return { traffic: 1.5, industrial: 0.9, biomass: 1.4, dust: 0.8, smog: 0.7 };
  }
  // Night (10 PM - 5 AM) - Reduced activity
  else if (hour >= 22 || hour <= 5) {
    return { traffic: 0.5, industrial: 0.6, biomass: 0.7, dust: 0.4, smog: 0.3 };
  }
  // Other times
  return { traffic: 1.0, industrial: 1.0, biomass: 1.0, dust: 1.0, smog: 1.0 };
};

/**
 * Get seasonal factor (approximate based on month)
 */
const getSeasonalFactor = (month: number) => {
  // Winter (Nov-Feb) - High biomass burning, temperature inversion
  if (month >= 10 || month <= 1) {
    return { traffic: 1.1, industrial: 1.0, biomass: 1.6, dust: 0.7, smog: 0.6 };
  }
  // Summer (Mar-Jun) - High dust, photochemical activity
  else if (month >= 2 && month <= 5) {
    return { traffic: 1.0, industrial: 1.1, biomass: 0.6, dust: 1.5, smog: 1.4 };
  }
  // Monsoon (Jul-Sep) - Reduced pollution overall
  else if (month >= 6 && month <= 8) {
    return { traffic: 0.8, industrial: 0.9, biomass: 0.5, dust: 0.5, smog: 0.7 };
  }
  // Post-monsoon (Oct)
  return { traffic: 1.1, industrial: 1.0, biomass: 1.3, dust: 1.0, smog: 0.9 };
};

/**
 * Calculate meteorological dispersion index
 * Higher wind speed and lower humidity = better dispersion
 */
const calculateDispersionIndex = (meteo: MeteorologicalData): number => {
  const windFactor = Math.min(meteo.windSpeed / 20, 1); // Normalize to 0-1
  const humidityFactor = 1 - (meteo.humidity / 100); // Inverse relationship
  const temperatureFactor = Math.min(meteo.temperature / 40, 1); // Normalize
  
  return (windFactor * 0.5 + humidityFactor * 0.3 + temperatureFactor * 0.2);
};

/**
 * Get wind direction as cardinal direction
 */
const getWindDirection = (degrees: number): string => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
};

/**
 * Enhanced source score calculation with temporal and meteorological factors
 */
const calculateSourceScores = (
  normalized: PollutantLevels,
  meteo: MeteorologicalData,
  currentHour: number,
  currentMonth: number
) => {
  const temporal = getTemporalFactor(currentHour);
  const seasonal = getSeasonalFactor(currentMonth);
  const dispersion = calculateDispersionIndex(meteo);
  
  // Apply dispersion factor (poor dispersion = higher local source contribution)
  const dispersionMultiplier = 1 + (1 - dispersion) * 0.3;
  
  // Base scores with enhanced formulas
  const baseScores = {
    traffic: (0.45 * normalized.no2 + 0.35 * normalized.co + 0.20 * normalized.pm25),
    dust: (0.60 * normalized.pm10 + 0.30 * normalized.pm25 + 0.10 * (1 - meteo.humidity / 100)),
    biomass: (0.65 * normalized.pm25 + 0.25 * normalized.co + 0.10 * normalized.pm10),
    industry: (0.70 * normalized.so2 + 0.20 * normalized.pm25 + 0.10 * normalized.no2),
    smog: (0.85 * normalized.o3 + 0.15 * normalized.no2)
  };
  
  // Apply temporal, seasonal, and meteorological factors
  return {
    traffic: baseScores.traffic * temporal.traffic * seasonal.traffic * dispersionMultiplier,
    dust: baseScores.dust * temporal.dust * seasonal.dust * (meteo.windSpeed > 15 ? 1.3 : 1.0),
    biomass: baseScores.biomass * temporal.biomass * seasonal.biomass * dispersionMultiplier,
    industry: baseScores.industry * temporal.industrial * seasonal.industrial * dispersionMultiplier,
    smog: baseScores.smog * temporal.smog * seasonal.smog * (meteo.temperature > 30 ? 1.2 : 1.0)
  };
};

/**
 * Determine confidence level based on percentage and pollutant clarity
 */
const getConfidenceLevel = (
  percentage: number,
  pollutantRatio: number
): 'High' | 'Medium' | 'Low' | 'Mixed' => {
  // High pollutant ratio indicates clear source signature
  if (percentage >= 50 && pollutantRatio > 2.0) return 'High';
  if (percentage >= 50) return 'High';
  if (percentage >= 35 && pollutantRatio > 1.5) return 'High';
  if (percentage >= 35) return 'Medium';
  if (percentage >= 20) return 'Low';
  return 'Mixed';
};

/**
 * Determine trend based on temporal factors
 */
const determineTrend = (sourceName: string, currentHour: number): 'Increasing' | 'Stable' | 'Decreasing' => {
  const temporal = getTemporalFactor(currentHour);
  const nextHourTemporal = getTemporalFactor((currentHour + 1) % 24);
  
  const current = temporal[sourceName.toLowerCase() as keyof typeof temporal];
  const next = nextHourTemporal[sourceName.toLowerCase() as keyof typeof nextHourTemporal];
  
  if (next > current * 1.1) return 'Increasing';
  if (next < current * 0.9) return 'Decreasing';
  return 'Stable';
};

/**
 * Determine impact level
 */
const getImpactLevel = (percentage: number): 'Critical' | 'Major' | 'Moderate' | 'Minor' | 'Negligible' => {
  if (percentage >= 40) return 'Critical';
  if (percentage >= 25) return 'Major';
  if (percentage >= 15) return 'Moderate';
  if (percentage >= 5) return 'Minor';
  return 'Negligible';
};

/**
 * Get source-specific details with enhanced information
 */
const getSourceDetails = (sourceName: string, meteo: MeteorologicalData, season: string) => {
  const details: any = {
    mainPollutants: []
  };

  switch (sourceName) {
    case 'Traffic':
      details.peakHours = '7-10 AM, 5-8 PM';
      details.mainPollutants = ['NO₂', 'CO', 'PM2.5', 'Black Carbon'];
      details.nearbyFactors = 'Vehicle emissions from roads and highways';
      details.seasonalImpact = season === 'winter' ? 'Increased due to cold start emissions' : 'Moderate throughout year';
      details.weatherInfluence = meteo.windSpeed < 5 ? 'Poor dispersion traps exhaust' : 'Good ventilation reduces impact';
      break;
    case 'Dust':
      details.peakHours = '10 AM - 4 PM';
      details.mainPollutants = ['PM10', 'PM2.5', 'Crustal Elements'];
      details.nearbyFactors = 'Road dust, construction, and soil resuspension';
      details.seasonalImpact = season === 'summer' ? 'Peak during dry, hot weather' : 'Reduced during wet season';
      details.weatherInfluence = meteo.windSpeed > 15 ? 'High winds increase dust' : meteo.humidity > 70 ? 'High humidity suppresses dust' : 'Moderate conditions';
      break;
    case 'Biomass':
      details.peakHours = '6-9 PM, 5-7 AM';
      details.mainPollutants = ['PM2.5', 'CO', 'Organic Carbon', 'Levoglucosan'];
      details.nearbyFactors = 'Agricultural burning, waste burning, and cooking';
      details.seasonalImpact = season === 'winter' ? 'Very high - crop residue burning season' : season === 'summer' ? 'Low - off season' : 'Moderate';
      details.weatherInfluence = meteo.temperature < 20 ? 'Temperature inversion traps smoke' : 'Normal dispersion';
      break;
    case 'Industry':
      details.peakHours = '8 AM - 6 PM';
      details.mainPollutants = ['SO₂', 'PM2.5', 'NO₂', 'Heavy Metals'];
      details.nearbyFactors = 'Industrial facilities, power plants, and manufacturing';
      details.seasonalImpact = 'Consistent year-round with slight winter peak';
      details.weatherInfluence = meteo.windSpeed > 10 ? 'Emissions dispersed over larger area' : 'Concentrated near sources';
      break;
    case 'Smog':
      details.peakHours = '11 AM - 3 PM';
      details.mainPollutants = ['O₃', 'Secondary PM2.5', 'Peroxyacetyl Nitrate'];
      details.nearbyFactors = 'Photochemical reactions of precursors in sunlight';
      details.seasonalImpact = season === 'summer' ? 'Peak due to high solar radiation' : 'Low during winter';
      details.weatherInfluence = meteo.temperature > 30 ? 'High temperature accelerates formation' : 'Reduced formation in cool weather';
      break;
  }

  return details;
};

/**
 * Generate recommendations based on source analysis
 */
const generateRecommendations = (sources: SourceContribution[], meteo: MeteorologicalData): string[] => {
  const recommendations: string[] = [];
  const primarySource = sources[0];
  
  if (primarySource.name === 'Traffic' && primarySource.percentage > 35) {
    recommendations.push('Implement odd-even vehicle scheme during peak hours');
    recommendations.push('Promote public transportation and carpooling');
    recommendations.push('Enforce stricter emission standards for old vehicles');
  }
  
  if (primarySource.name === 'Dust' && primarySource.percentage > 30) {
    recommendations.push('Increase road sweeping and water sprinkling');
    recommendations.push('Cover construction sites and control dust emissions');
    recommendations.push('Implement green belt development programs');
  }
  
  if (primarySource.name === 'Biomass' && primarySource.percentage > 35) {
    recommendations.push('Ban agricultural burning and provide alternatives');
    recommendations.push('Promote clean cooking fuels and efficient stoves');
    recommendations.push('Enforce waste burning regulations strictly');
  }
  
  if (primarySource.name === 'Industry' && primarySource.percentage > 25) {
    recommendations.push('Mandate emission control systems installation');
    recommendations.push('Conduct regular compliance inspections');
    recommendations.push('Shift polluting industries away from urban areas');
  }
  
  if (primarySource.name === 'Smog' && primarySource.percentage > 30) {
    recommendations.push('Reduce NOx and VOC emissions from all sources');
    recommendations.push('Limit industrial and vehicle activity during peak hours');
    recommendations.push('Increase urban green cover to absorb pollutants');
  }
  
  // Weather-based recommendations
  if (meteo.windSpeed < 5) {
    recommendations.push('Poor ventilation conditions - minimize outdoor pollution activities');
  }
  
  if (meteo.humidity > 80) {
    recommendations.push('High humidity may trap pollutants - avoid non-essential emissions');
  }
  
  // General recommendations
  if (sources[0].percentage > 50) {
    recommendations.push('Primary source identified - focus mitigation efforts here for maximum impact');
  } else {
    recommendations.push('Multiple sources contributing - implement comprehensive control strategy');
  }
  
  return recommendations.slice(0, 6); // Return top 6 recommendations
};

/**
 * Calculate pollutant ratio for confidence determination
 */
const calculatePollutantRatio = (normalized: PollutantLevels): number => {
  const values = Object.values(normalized);
  const max = Math.max(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  
  return max / (avg || 1);
};

/**
 * Main enhanced function to identify pollution sources
 */
export const identifyPollutionSources = (
  pollutants: PollutantLevels,
  meteo?: MeteorologicalData
): SourceAnalysis => {
  // Default meteorological data if not provided
  const meteorological: MeteorologicalData = meteo || {
    temperature: 25,
    humidity: 60,
    windSpeed: 10,
    windDirection: 180
  };

  const now = new Date();
  const currentHour = now.getHours();
  const currentMonth = now.getMonth();
  
  // Determine season
  let season = 'moderate';
  if (currentMonth >= 10 || currentMonth <= 1) season = 'winter';
  else if (currentMonth >= 2 && currentMonth <= 5) season = 'summer';
  else if (currentMonth >= 6 && currentMonth <= 8) season = 'monsoon';

  // Step 1: Normalize pollutant values
  const normalized = normalizePollutants(pollutants);

  // Step 2: Calculate enhanced source scores with all factors
  const scores = calculateSourceScores(normalized, meteorological, currentHour, currentMonth);

  // Step 3: Calculate total score
  const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0);

  // Step 4: Calculate contribution percentages
  const sourceContributions: SourceContribution[] = [
    {
      name: 'Traffic',
      score: scores.traffic,
      percentage: (scores.traffic / totalScore) * 100,
      color: '#3B82F6',
      icon: 'Car',
      isPrimary: false,
      confidence: 'Mixed',
      trend: 'Stable',
      impactLevel: 'Moderate'
    },
    {
      name: 'Dust',
      score: scores.dust,
      percentage: (scores.dust / totalScore) * 100,
      color: '#F59E0B',
      icon: 'Wind',
      isPrimary: false,
      confidence: 'Mixed',
      trend: 'Stable',
      impactLevel: 'Moderate'
    },
    {
      name: 'Biomass',
      score: scores.biomass,
      percentage: (scores.biomass / totalScore) * 100,
      color: '#10B981',
      icon: 'Leaf',
      isPrimary: false,
      confidence: 'Mixed',
      trend: 'Stable',
      impactLevel: 'Moderate'
    },
    {
      name: 'Industry',
      score: scores.industry,
      percentage: (scores.industry / totalScore) * 100,
      color: '#EF4444',
      icon: 'Factory',
      isPrimary: false,
      confidence: 'Mixed',
      trend: 'Stable',
      impactLevel: 'Moderate'
    },
    {
      name: 'Smog',
      score: scores.smog,
      percentage: (scores.smog / totalScore) * 100,
      color: '#8B5CF6',
      icon: 'Cloud',
      isPrimary: false,
      confidence: 'Mixed',
      trend: 'Stable',
      impactLevel: 'Moderate'
    }
  ];

  // Step 5: Sort by percentage (highest first)
  sourceContributions.sort((a, b) => b.percentage - a.percentage);

  // Step 6: Identify primary source and set all attributes
  const primarySource = sourceContributions[0];
  primarySource.isPrimary = true;
  
  sourceContributions.forEach(source => {
    const sourceRatio = calculatePollutantRatio(normalized);
    source.confidence = getConfidenceLevel(source.percentage, sourceRatio);
    source.trend = determineTrend(source.name, currentHour);
    source.impactLevel = getImpactLevel(source.percentage);
  });

  // Step 7: Calculate dispersion index
  const dispersionIndex = calculateDispersionIndex(meteorological);

  // Step 8: Build comprehensive analysis result
  const analysis: SourceAnalysis = {
    sources: sourceContributions,
    primarySource,
    timestamp: now,
    details: getSourceDetails(primarySource.name, meteorological, season),
    meteorological: {
      temperature: meteorological.temperature,
      humidity: meteorological.humidity,
      windSpeed: meteorological.windSpeed,
      windDirection: getWindDirection(meteorological.windDirection),
      dispersionIndex: dispersionIndex
    },
    recommendations: generateRecommendations(sourceContributions, meteorological)
  };

  return analysis;
};

/**
 * Get top N pollution sources
 */
export const getTopSources = (
  analysis: SourceAnalysis,
  count: number = 3
): SourceContribution[] => {
  return analysis.sources.slice(0, count);
};

/**
 * Format percentage for display
 */
export const formatPercentage = (value: number): string => {
  return value.toFixed(1);
};

/**
 * Get confidence badge color
 */
export const getConfidenceBadgeColor = (confidence: string): string => {
  switch (confidence) {
    case 'High':
      return 'bg-green-500/20 text-green-300 border-green-500/50';
    case 'Medium':
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50';
    case 'Mixed':
    case 'Low':
      return 'bg-gray-500/20 text-gray-300 border-gray-500/50';
    default:
      return 'bg-gray-500/20 text-gray-300 border-gray-500/50';
  }
};

/**
 * Get impact level color
 */
export const getImpactLevelColor = (impact: string): string => {
  switch (impact) {
    case 'Critical':
      return 'bg-red-500/20 text-red-300 border-red-500/50';
    case 'Major':
      return 'bg-orange-500/20 text-orange-300 border-orange-500/50';
    case 'Moderate':
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50';
    case 'Minor':
      return 'bg-blue-500/20 text-blue-300 border-blue-500/50';
    case 'Negligible':
      return 'bg-gray-500/20 text-gray-300 border-gray-500/50';
    default:
      return 'bg-gray-500/20 text-gray-300 border-gray-500/50';
  }
};

/**
 * Get trend icon and color
 */
export const getTrendInfo = (trend: string): { icon: string; color: string } => {
  switch (trend) {
    case 'Increasing':
      return { icon: 'TrendingUp', color: 'text-red-400' };
    case 'Decreasing':
      return { icon: 'TrendingDown', color: 'text-green-400' };
    case 'Stable':
    default:
      return { icon: 'Minus', color: 'text-gray-400' };
  }
};
