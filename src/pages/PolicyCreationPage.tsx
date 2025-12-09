import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { DataCenterReading, fetchAllDataCenters } from '@/services/cpcbPollution';
import { identifyPollutionSources } from '@/services/sourceIdentification';
import {
  SimulationFactor,
  FactorChange,
  SimulationResult,
  GeneratedPolicy,
  InteractiveScenario,
  ComparisonData,
  RealTimeVisualization,
  DataLineage,
  getSimulationFactors,
  simulateFactorChanges,
  generatePolicyWithValidation,
  getInteractiveScenarios,
  simulateTimeProgression,
  generateComparativeAnalysis,
  calculateCostBenefitRatio,
  predictSeasonalVariation
} from '@/services/policySimulation';
import { savePolicy } from '@/services/policyStorage';
import { DataValidationPanel } from '@/components/policy/DataValidationPanel';
import { InterventionMappingVisual } from '@/components/policy/InterventionMappingVisual';
import { CorrelationEvidencePanel } from '@/components/policy/CorrelationEvidencePanel';
import { EvidenceChainViewer } from '@/components/policy/EvidenceChainViewer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import {
  ArrowLeft,
  Play,
  RotateCcw,
  MapPin,
  Download,
  Save,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Zap,
  Target,
  Users,
  IndianRupee,
  Clock,
  FileText,
  Shield,
  ChevronRight,
  Info,
  Sparkles,
  Send,
  LineChart as LineChartIcon,
  BarChart3,
  Calendar,
  Lightbulb
} from 'lucide-react';

interface PolicyCreationPageProps {
  onBack?: () => void;
}

export function PolicyCreationPage({ onBack }: PolicyCreationPageProps) {
  const navigate = useNavigate();
  
  const [stationData, setStationData] = useState<DataCenterReading | null>(null);
  const [availableStations, setAvailableStations] = useState<DataCenterReading[]>([]);
  const [isLoadingStations, setIsLoadingStations] = useState(false);
  const [showStationSelector, setShowStationSelector] = useState(false);
  const [factors, setFactors] = useState<SimulationFactor[]>([]);
  const [factorChanges, setFactorChanges] = useState<FactorChange[]>([]);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [generatedPolicy, setGeneratedPolicy] = useState<GeneratedPolicy | null>(null);
  const [dataLineage, setDataLineage] = useState<DataLineage | null>(null);
  const [activeStep, setActiveStep] = useState<'configure' | 'simulate' | 'policy'>('configure');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'pollutant' | 'source' | 'weather' | 'intervention'>('all');
  
  // New interactive features state
  const [showScenarios, setShowScenarios] = useState(false);
  const [scenarios, setScenarios] = useState<InteractiveScenario[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<InteractiveScenario | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonData, setComparisonData] = useState<ComparisonData[]>([]);
  const [showTimeline, setShowTimeline] = useState(false);
  const [timelineData, setTimelineData] = useState<RealTimeVisualization[]>([]);
  const [showSeasonalAnalysis, setShowSeasonalAnalysis] = useState(false);

  useEffect(() => {
    // Load station data from session storage or fetch stations list
    const loadStationData = async () => {
      const savedData = sessionStorage.getItem('policyStationData');
      if (savedData) {
        const station = JSON.parse(savedData);
        setStationData(station);
        const availableFactors = getSimulationFactors(station);
        setFactors(availableFactors);
        
        // Calculate dominant sources using AI
        const sourceAnalysis = identifyPollutionSources(
          station.pollutants,
          {
            temperature: station.temperature,
            humidity: station.humidity,
            windSpeed: station.windSpeed,
            windDirection: station.windDirection
          }
        );
        
        const dominantSources = sourceAnalysis.sources
          .filter(s => s.percentage > 15)
          .map(s => s.name);
        
        // Get scenarios with AI suggestion
        setScenarios(getInteractiveScenarios(dominantSources));
        
        // Initialize with no changes
        setFactorChanges(
          availableFactors.map(f => ({
            factorId: f.id,
            newValue: f.currentValue,
            changePercentage: 0
          }))
        );
      } else {
        // No saved data, fetch stations list for selection
        setIsLoadingStations(true);
        try {
          const stations = await fetchAllDataCenters();
          if (stations && stations.length > 0) {
            setAvailableStations(stations);
            setShowStationSelector(true);
          }
        } catch (error) {
          console.error('Failed to fetch station data:', error);
        } finally {
          setIsLoadingStations(false);
        }
      }
    };

    loadStationData();
  }, []);

  const handleStationSelect = (station: DataCenterReading) => {
    setStationData(station);
    setShowStationSelector(false);
    
    // Save to session storage
    sessionStorage.setItem('policyStationData', JSON.stringify(station));
    
    const availableFactors = getSimulationFactors(station);
    setFactors(availableFactors);
    
    // Calculate dominant sources using AI
    const sourceAnalysis = identifyPollutionSources(
      station.pollutants,
      {
        temperature: station.temperature,
        humidity: station.humidity,
        windSpeed: station.windSpeed,
        windDirection: station.windDirection
      }
    );
    
    const dominantSources = sourceAnalysis.sources
      .filter(s => s.percentage > 15)
      .map(s => s.name);
    
    // Get scenarios with AI suggestion
    setScenarios(getInteractiveScenarios(dominantSources));
    
    // Initialize with no changes
    setFactorChanges(
      availableFactors.map(f => ({
        factorId: f.id,
        newValue: f.currentValue,
        changePercentage: 0
      }))
    );
  };

  const filteredFactors = useMemo(() => {
    if (selectedCategory === 'all') return factors;
    return factors.filter(f => f.category === selectedCategory);
  }, [factors, selectedCategory]);

  const handleFactorChange = (factorId: string, newValue: number) => {
    const factor = factors.find(f => f.id === factorId);
    if (!factor) return;

    const changePercentage = ((newValue - factor.currentValue) / factor.currentValue) * 100;
    
    setFactorChanges(prev => 
      prev.map(fc => 
        fc.factorId === factorId 
          ? { ...fc, newValue, changePercentage } 
          : fc
      )
    );
  };

  const handleRunSimulation = () => {
    if (!stationData) return;
    
    const changedFactors = factorChanges.filter(fc => fc.changePercentage !== 0);
    const result = simulateFactorChanges(stationData, changedFactors);
    setSimulationResult(result);
    
    // Generate validation and data lineage
    const policyWithValidation = generatePolicyWithValidation(stationData, changedFactors, result);
    setDataLineage(policyWithValidation.dataLineage);
    
    // Generate comparison data
    const comparison = generateComparativeAnalysis(stationData, scenarios);
    setComparisonData(comparison);
    
    // Generate timeline projection
    const timeline = simulateTimeProgression(
      stationData.aqi || 350,
      changedFactors,
      168 // 7 days
    );
    setTimelineData(timeline);
    
    setActiveStep('simulate');
  };

  const handleApplyScenario = (scenario: InteractiveScenario) => {
    setSelectedScenario(scenario);
    
    // Apply preset changes from scenario
    const newChanges = factors.map(factor => {
      const presetChange = scenario.presetChanges.find(pc => pc.factorId === factor.id);
      if (presetChange) {
        return presetChange;
      }
      return {
        factorId: factor.id,
        newValue: factor.currentValue,
        changePercentage: 0
      };
    });
    
    setFactorChanges(newChanges);
    setShowScenarios(false);
    
    // Automatically run simulation
    setTimeout(() => {
      handleRunSimulation();
    }, 500);
  };

  const handleGeneratePolicy = () => {
    if (!stationData || !simulationResult) return;
    
    const changedFactors = factorChanges.filter(fc => fc.changePercentage !== 0);
    
    // Generate policy with full validation
    const policyWithValidation = generatePolicyWithValidation(stationData, changedFactors, simulationResult);
    setGeneratedPolicy(policyWithValidation);
    setDataLineage(policyWithValidation.dataLineage);
    setActiveStep('policy');
  };

  const handleReset = () => {
    if (!stationData) return;
    const availableFactors = getSimulationFactors(stationData);
    setFactorChanges(
      availableFactors.map(f => ({
        factorId: f.id,
        newValue: f.currentValue,
        changePercentage: 0
      }))
    );
    setSimulationResult(null);
    setGeneratedPolicy(null);
    setDataLineage(null);
    setActiveStep('configure');
  };

  const handleSavePolicy = (status: 'draft' | 'active' = 'draft') => {
    if (!generatedPolicy) return;
    
    try {
      savePolicy(generatedPolicy, status);
      
      // Show success message (you can add a toast notification here)
      alert(`Policy ${status === 'draft' ? 'saved as draft' : 'published'} successfully!`);
      
      // Navigate back to policy dashboard
      if (onBack) {
        onBack();
      } else {
        navigate('/policy-dashboard');
      }
    } catch (error) {
      console.error('Error saving policy:', error);
      alert('Failed to save policy. Please try again.');
    }
  };

  const getChangeColor = (change: number) => {
    if (change === 0) return 'text-gray-400';
    if (change > 0) return 'text-red-400';
    return 'text-green-400';
  };

  const getChangeIcon = (change: number) => {
    if (change === 0) return null;
    if (change > 0) return <TrendingUp className="w-4 h-4" />;
    return <TrendingDown className="w-4 h-4" />;
  };

  if (!stationData) {
    // Show station selector if flagged
    if (showStationSelector) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-6xl w-full bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20"
          >
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-3">
                <MapPin className="w-8 h-8 text-blue-400" />
                Select Air Quality Monitoring Station
              </h2>
              <p className="text-blue-200">Choose a station to create policy for</p>
            </div>

            {isLoadingStations ? (
              <div className="text-white text-center py-12">
                <Activity className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-400" />
                <p>Loading stations...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto pr-2">
                {availableStations.map((station, index) => {
                  const aqiColor = 
                    station.aqi <= 50 ? 'bg-green-500' :
                    station.aqi <= 100 ? 'bg-yellow-500' :
                    station.aqi <= 200 ? 'bg-orange-500' :
                    station.aqi <= 300 ? 'bg-red-500' :
                    'bg-purple-500';
                  
                  return (
                    <motion.button
                      key={station.center.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleStationSelect(station)}
                      className="bg-white/5 hover:bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 hover:border-white/30 transition-all text-left group"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-white font-bold text-lg mb-1 group-hover:text-blue-300 transition-colors">
                            {station.center.name}
                          </h3>
                          <p className="text-gray-300 text-sm flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {station.center.location}
                          </p>
                        </div>
                        <div className={`${aqiColor} px-3 py-1 rounded-lg text-white font-bold text-sm`}>
                          {station.aqi}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-black/20 rounded px-2 py-1">
                          <span className="text-gray-400">PM2.5:</span>
                          <span className="text-white font-semibold ml-1">{station.pollutants.pm25.toFixed(1)}</span>
                        </div>
                        <div className="bg-black/20 rounded px-2 py-1">
                          <span className="text-gray-400">PM10:</span>
                          <span className="text-white font-semibold ml-1">{station.pollutants.pm10.toFixed(1)}</span>
                        </div>
                      </div>
                      
                      <div className="mt-2 text-xs text-gray-400">
                        Updated: {new Date(station.timestamp).toLocaleString()}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <Activity className="w-12 h-12 animate-spin mx-auto mb-4" />
          <p>Loading station data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => {
                sessionStorage.removeItem('policyStationData');
                onBack ? onBack() : navigate('/policy-dashboard');
              }}
              variant="ghost"
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-black text-white flex items-center gap-3">
                <Sparkles className="w-8 h-8 text-purple-400" />
                Advanced Policy Simulation System
              </h1>
              <p className="text-blue-200 mt-1">
                Create data-driven policies for <span className="font-bold">{stationData.center.name}</span>
              </p>
            </div>
          </div>
          
          {/* Step Indicator */}
          <div className="flex items-center gap-3">
            {[
              { id: 'configure', label: 'Configure', icon: Target },
              { id: 'simulate', label: 'Simulate', icon: Activity },
              { id: 'policy', label: 'Policy', icon: FileText }
            ].map((step, idx) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                    activeStep === step.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-white/10 text-gray-400'
                  }`}
                >
                  <step.icon className="w-4 h-4" />
                  <span className="text-sm font-semibold">{step.label}</span>
                </div>
                {idx < 2 && <ChevronRight className="w-5 h-5 text-gray-500 mx-2" />}
              </div>
            ))}
          </div>
        </div>

        {/* Current Status */}
        <Card className="p-4 bg-gray-800/50 border-gray-700 backdrop-blur-lg">
          <div className="grid grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-sm text-gray-400 mb-1">Current AQI</div>
              <div className="text-2xl font-black text-red-400">{stationData.aqi}</div>
            </div>
            <div className="text-center border-l border-gray-700">
              <div className="text-sm text-gray-400 mb-1">PM2.5</div>
              <div className="text-2xl font-black text-orange-400">{stationData.pollutants.pm25.toFixed(1)}</div>
            </div>
            <div className="text-center border-l border-gray-700">
              <div className="text-sm text-gray-400 mb-1">PM10</div>
              <div className="text-2xl font-black text-yellow-400">{stationData.pollutants.pm10.toFixed(1)}</div>
            </div>
            <div className="text-center border-l border-gray-700">
              <div className="text-sm text-gray-400 mb-1">NO₂</div>
              <div className="text-2xl font-black text-blue-400">{stationData.pollutants.no2.toFixed(1)}</div>
            </div>
            <div className="text-center border-l border-gray-700">
              <div className="text-sm text-gray-400 mb-1">Location</div>
              <div className="text-sm font-semibold text-gray-300">{stationData.center.location}</div>
            </div>
          </div>
        </Card>
      </motion.div>

      <AnimatePresence mode="wait">
        {activeStep === 'configure' && (
          <motion.div
            key="configure"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            {/* Category Filter */}
            <Card className="p-4 bg-gray-800/50 border-gray-700">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-sm font-semibold text-gray-300">Filter by Category:</span>
                {['all', 'pollutant', 'source', 'weather', 'intervention'].map(cat => (
                  <Button
                    key={cat}
                    onClick={() => setSelectedCategory(cat as any)}
                    size="sm"
                    className={`${
                      selectedCategory === cat
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Button>
                ))}
              </div>
            </Card>

            {/* Interactive Scenarios */}
            <Card className="p-6 bg-gradient-to-br from-purple-900/30 to-blue-900/30 border-purple-500/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Lightbulb className="w-6 h-6 text-yellow-400" />
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      Quick Policy Scenarios
                      {scenarios.length > 0 && scenarios[0]?.id.startsWith('ai-suggested') && (
                        <Badge className="bg-purple-500 text-white text-xs">
                          <Sparkles className="w-3 h-3 mr-1 inline" />
                          AI Powered
                        </Badge>
                      )}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {scenarios.length > 0 && scenarios[0]?.id.startsWith('ai-suggested')
                        ? 'AI analyzed this station and suggests the best policy for detected pollution sources'
                        : 'Apply proven interventions with one click'
                      }
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowScenarios(!showScenarios)}
                  variant="outline"
                  size="sm"
                  className="border-purple-500 text-purple-300 hover:bg-purple-900/50"
                >
                  {showScenarios ? 'Hide' : 'Show'} Scenarios
                </Button>
              </div>

              {showScenarios && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4"
                >
                  {scenarios.map((scenario) => {
                    const isAISuggested = scenario.id.startsWith('ai-suggested');
                    return (
                    <motion.div
                      key={scenario.id}
                      whileHover={{ scale: 1.02 }}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all relative overflow-hidden ${
                        isAISuggested
                          ? 'bg-gradient-to-br from-purple-900/70 to-blue-900/70 border-purple-400 shadow-lg shadow-purple-500/30'
                          : selectedScenario?.id === scenario.id
                          ? 'bg-purple-900/50 border-purple-400'
                          : 'bg-gray-800/50 border-gray-600 hover:border-purple-500/50'
                      }`}
                      onClick={() => handleApplyScenario(scenario)}
                    >
                      {isAISuggested && (
                        <>
                          <div className="absolute top-0 right-0 bg-gradient-to-l from-purple-500 to-transparent px-3 py-1 rounded-bl-lg">
                            <span className="text-xs font-bold text-white flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              AI RECOMMENDED
                            </span>
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-transparent to-blue-500/10 pointer-events-none" />
                        </>
                      )}
                      <div className="flex items-start gap-3 mb-3 relative z-10">
                        <span className="text-3xl">{scenario.icon}</span>
                        <div className="flex-1">
                          <h4 className={`font-bold mb-1 ${isAISuggested ? 'text-purple-200' : 'text-white'}`}>
                            {scenario.name}
                          </h4>
                          <Badge className={`text-xs ${
                            scenario.difficulty === 'easy' ? 'bg-green-600' :
                            scenario.difficulty === 'medium' ? 'bg-yellow-600' :
                            'bg-red-600'
                          }`}>
                            {scenario.difficulty.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                      <p className={`text-xs mb-2 relative z-10 ${isAISuggested ? 'text-purple-200' : 'text-gray-400'}`}>
                        {scenario.description}
                      </p>
                      
                      {/* AI Reasoning Section */}
                      {isAISuggested && scenario.aiReasoning && (
                        <div className="mt-3 p-3 bg-gradient-to-br from-purple-900/40 to-blue-900/40 rounded-lg border border-purple-500/30 relative z-10">
                          <div className="flex items-start gap-2 mb-2">
                            <Sparkles className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                            <div>
                              <div className="text-xs font-bold text-purple-300 mb-1">Why AI Chose This Policy:</div>
                              <div className="text-xs text-purple-100 leading-relaxed mb-2">
                                {scenario.aiReasoning.whyChosen}
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2 text-xs">
                            <div>
                              <div className="font-semibold text-blue-300 mb-0.5">🔬 Detected Sources:</div>
                              <div className="text-blue-100 ml-4">
                                {scenario.aiReasoning.detectedSources.join(', ')}
                              </div>
                            </div>
                            
                            <div>
                              <div className="font-semibold text-cyan-300 mb-0.5">📊 Pollutant Signature:</div>
                              <div className="text-cyan-100 ml-4">
                                {scenario.aiReasoning.pollutantSignature}
                              </div>
                            </div>
                            
                            <div>
                              <div className="font-semibold text-green-300 mb-0.5">🎯 Targeted Approach:</div>
                              <div className="text-green-100 ml-4">
                                {scenario.aiReasoning.targetedApproach}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-3 pt-3 border-t border-gray-700 relative z-10">
                        <div className={`text-xs mb-1 ${isAISuggested ? 'text-purple-300' : 'text-green-400'}`}>
                          Expected Outcome:
                        </div>
                        <div className={`text-xs ${isAISuggested ? 'text-white font-medium' : 'text-gray-300'}`}>
                          {scenario.expectedOutcome}
                        </div>
                      </div>
                      {scenario.realWorldExample && (
                        <div className="mt-2 pt-2 border-t border-gray-700 relative z-10">
                          <div className={`text-xs mb-1 ${isAISuggested ? 'text-blue-300' : 'text-blue-400'}`}>
                            Real-World Example:
                          </div>
                          <div className={`text-xs ${isAISuggested ? 'text-blue-100' : 'text-gray-300'}`}>
                            {scenario.realWorldExample}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )})}
                </motion.div>
              )}
            </Card>

            {/* Seasonal Analysis */}
            <Card className="p-6 bg-gradient-to-br from-blue-900/30 to-cyan-900/30 border-blue-500/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-6 h-6 text-cyan-400" />
                  <div>
                    <h3 className="text-lg font-bold text-white">Seasonal Analysis & Predictions</h3>
                    <p className="text-sm text-gray-400">Understand how pollution varies across seasons</p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowSeasonalAnalysis(!showSeasonalAnalysis)}
                  variant="outline"
                  size="sm"
                  className="border-blue-500 text-blue-300 hover:bg-blue-900/50"
                >
                  {showSeasonalAnalysis ? 'Hide' : 'Show'} Analysis
                </Button>
              </div>

              {showSeasonalAnalysis && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 mt-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                      { month: 1, season: 'Winter', emoji: '' },
                      { month: 4, season: 'Summer', emoji: '' },
                      { month: 7, season: 'Monsoon', emoji: '' },
                      { month: 10, season: 'Post-Monsoon', emoji: '' }
                    ].map(({ month, season, emoji }) => {
                      const prediction = predictSeasonalVariation(stationData.aqi || 350, month);
                      return (
                        <div
                          key={season}
                          className="p-4 bg-gray-800/50 rounded-lg border border-gray-700"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-2xl">{emoji}</span>
                            <div>
                              <div className="font-bold text-white">{season}</div>
                              <div className="text-xs text-gray-400">Predicted AQI: {prediction.predictedAQI}</div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="text-xs text-gray-400">Dominant Factors:</div>
                            {prediction.dominantFactors.slice(0, 2).map((factor, idx) => (
                              <div key={idx} className="text-xs text-gray-300 flex items-center gap-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>
                                {factor}
                              </div>
                            ))}
                          </div>
                          <div className="mt-3 pt-3 border-t border-gray-700">
                            <div className="text-xs font-semibold text-cyan-400 mb-1">Key Action:</div>
                            <div className="text-xs text-gray-300">{prediction.recommendations[0]}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </Card>

            {/* Factor Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFactors.map(factor => {
                const change = factorChanges.find(fc => fc.factorId === factor.id);
                const currentValue = change?.newValue || factor.currentValue;
                const changePercentage = change?.changePercentage || 0;

                return (
                  <motion.div
                    key={factor.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <Card className="p-5 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 hover:border-blue-500/50 transition-all">
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h3 className="font-bold text-white">{factor.name}</h3>
                            <p className="text-xs text-gray-400">{factor.description}</p>
                          </div>
                          <Badge
                            className={`${
                              factor.category === 'pollutant' ? 'bg-red-500/20 text-red-300' :
                              factor.category === 'source' ? 'bg-orange-500/20 text-orange-300' :
                              factor.category === 'weather' ? 'bg-blue-500/20 text-blue-300' :
                              'bg-purple-500/20 text-purple-300'
                            }`}
                          >
                            {factor.category}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center justify-between mt-3">
                          <div className="text-sm text-gray-400">
                            Base: <span className="font-semibold text-gray-300">{factor.currentValue} {factor.unit}</span>
                          </div>
                          <div className={`text-sm font-bold flex items-center gap-1 ${getChangeColor(changePercentage)}`}>
                            {getChangeIcon(changePercentage)}
                            {changePercentage > 0 && '+'}
                            {changePercentage.toFixed(1)}%
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">New Value:</span>
                          <span className="font-bold text-white">{currentValue.toFixed(1)} {factor.unit}</span>
                        </div>
                        
                        <Slider
                          value={[currentValue]}
                          onValueChange={([val]) => handleFactorChange(factor.id, val)}
                          min={factor.minValue}
                          max={factor.maxValue}
                          step={(factor.maxValue - factor.minValue) / 100}
                          className="py-3"
                        />
                        
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{factor.minValue} {factor.unit}</span>
                          <span>{factor.maxValue} {factor.unit}</span>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-4 justify-center">
              <Button
                onClick={handleReset}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Reset All
              </Button>
              <Button
                onClick={handleRunSimulation}
                disabled={factorChanges.every(fc => fc.changePercentage === 0)}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold px-8 py-6 text-lg shadow-lg"
              >
                <Play className="w-6 h-6 mr-2" />
                Run Simulation
              </Button>
            </div>
          </motion.div>
        )}

        {activeStep === 'simulate' && simulationResult && (
          <motion.div
            key="simulate"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            {/* Simulation Results Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="p-5 bg-gradient-to-br from-blue-900 to-blue-800 border-blue-600">
                <div className="flex items-center justify-between mb-2">
                  <Activity className="w-8 h-8 text-blue-300" />
                  <Badge className="bg-blue-600 text-white">Predicted</Badge>
                </div>
                <div className="text-3xl font-black text-white mb-1">{simulationResult.predictedAQI}</div>
                <div className="text-sm text-blue-200">Target AQI</div>
                <div className={`text-sm mt-2 font-semibold flex items-center gap-1 ${getChangeColor(simulationResult.aqiChange)}`}>
                  {getChangeIcon(simulationResult.aqiChange)}
                  {simulationResult.aqiChange > 0 ? '+' : ''}{simulationResult.aqiChange} ({simulationResult.aqiChangePercentage.toFixed(1)}%)
                </div>
              </Card>

              <Card className="p-5 bg-gradient-to-br from-purple-900 to-purple-800 border-purple-600">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-8 h-8 text-purple-300" />
                  <Badge className="bg-purple-600 text-white">Health</Badge>
                </div>
                <div className="text-3xl font-black text-white mb-1">
                  {(simulationResult.healthImpact.affectedPopulation / 1000000).toFixed(1)}M
                </div>
                <div className="text-sm text-purple-200">Affected Population</div>
                <div className="text-xs mt-2 text-purple-300">{simulationResult.healthImpact.predictedRisk}</div>
              </Card>

              <Card className="p-5 bg-gradient-to-br from-red-900 to-red-800 border-red-600">
                <div className="flex items-center justify-between mb-2">
                  <IndianRupee className="w-8 h-8 text-red-300" />
                  <Badge className="bg-red-600 text-white">Economic</Badge>
                </div>
                <div className="text-3xl font-black text-white mb-1">
                  ₹{(simulationResult.economicImpact.totalCost / 10000000).toFixed(0)}Cr
                </div>
                <div className="text-sm text-red-200">Total Impact</div>
                <div className="text-xs mt-2 text-red-300">Healthcare + Productivity</div>
              </Card>

              <Card className="p-5 bg-gradient-to-br from-green-900 to-green-800 border-green-600">
                <div className="flex items-center justify-between mb-2">
                  <Clock className="w-8 h-8 text-green-300" />
                  <Badge className="bg-green-600 text-white">Timeline</Badge>
                </div>
                <div className="text-3xl font-black text-white mb-1">
                  {simulationResult.timeToEffect.immediate.length + simulationResult.timeToEffect.shortTerm.length}
                </div>
                <div className="text-sm text-green-200">Quick Wins</div>
                <div className="text-xs mt-2 text-green-300">Immediate + Short-term</div>
              </Card>
            </div>

            {/* Pollutant Impact */}
            <Card className="p-6 bg-gray-800/50 border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Zap className="w-6 h-6 text-yellow-400" />
                Pollutant Impact Analysis
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {simulationResult.impactedPollutants.map(pollutant => (
                  <div
                    key={pollutant.pollutant}
                    className="p-4 bg-gray-900/50 rounded-lg border border-gray-700"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-white">{pollutant.pollutant}</h3>
                      <div className={`flex items-center gap-1 text-sm font-semibold ${getChangeColor(pollutant.change)}`}>
                        {getChangeIcon(pollutant.change)}
                        {pollutant.changePercentage > 0 ? '+' : ''}{pollutant.changePercentage.toFixed(1)}%
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Current:</span>
                        <span className="font-semibold text-gray-300">{pollutant.originalValue}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Predicted:</span>
                        <span className="font-semibold text-white">{pollutant.predictedValue}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Change:</span>
                        <span className={`font-bold ${getChangeColor(pollutant.change)}`}>
                          {pollutant.change > 0 ? '+' : ''}{pollutant.change}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Secondary Effects */}
            {simulationResult.secondaryEffects.length > 0 && (
              <Card className="p-6 bg-gray-800/50 border-gray-700">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-orange-400" />
                  Secondary Effects & Considerations
                </h2>
                <div className="space-y-3">
                  {simulationResult.secondaryEffects.map((effect, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-lg border-l-4 ${
                        effect.severity === 'high' ? 'bg-red-900/20 border-red-500' :
                        effect.severity === 'medium' ? 'bg-orange-900/20 border-orange-500' :
                        'bg-yellow-900/20 border-yellow-500'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Info className={`w-5 h-5 mt-0.5 ${
                          effect.severity === 'high' ? 'text-red-400' :
                          effect.severity === 'medium' ? 'text-orange-400' :
                          'text-yellow-400'
                        }`} />
                        <div>
                          <h4 className="font-bold text-white mb-1">{effect.factor}</h4>
                          <p className="text-sm text-gray-300">{effect.impact}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Timeline */}
            <Card className="p-6 bg-gray-800/50 border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Clock className="w-6 h-6 text-blue-400" />
                Implementation Timeline
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { title: 'Immediate', items: simulationResult.timeToEffect.immediate, color: 'green' },
                  { title: 'Short-term (1-7 days)', items: simulationResult.timeToEffect.shortTerm, color: 'blue' },
                  { title: 'Medium-term (1-4 weeks)', items: simulationResult.timeToEffect.mediumTerm, color: 'yellow' },
                  { title: 'Long-term (1+ months)', items: simulationResult.timeToEffect.longTerm, color: 'purple' }
                ].map(phase => (
                  <div key={phase.title} className="space-y-2">
                    <h3 className={`font-bold text-${phase.color}-400 text-sm`}>{phase.title}</h3>
                    <div className="space-y-2">
                      {phase.items.length > 0 ? (
                        phase.items.map((item, idx) => (
                          <div key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                            <CheckCircle2 className={`w-3 h-3 text-${phase.color}-400 mt-0.5 flex-shrink-0`} />
                            <span>{item}</span>
                          </div>
                        ))
                      ) : (
                        <div className="text-xs text-gray-500 italic">No actions in this phase</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Real-Time Projection Timeline */}
            <Card className="p-6 bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border-indigo-500/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <LineChartIcon className="w-6 h-6 text-indigo-400" />
                  <div>
                    <h2 className="text-xl font-bold text-white">7-Day AQI Projection</h2>
                    <p className="text-sm text-gray-400">Real-time impact simulation with weather variability</p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowTimeline(!showTimeline)}
                  variant="outline"
                  size="sm"
                  className="border-indigo-500 text-indigo-300 hover:bg-indigo-900/50"
                >
                  {showTimeline ? 'Hide' : 'Show'} Timeline
                </Button>
              </div>

              {showTimeline && timelineData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 mt-4"
                >
                  {/* Timeline Chart Placeholder - Showing key data points */}
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
                    {timelineData.filter((_, idx) => idx % 24 === 0).map((data, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-gray-800/50 rounded-lg border border-gray-700 text-center"
                      >
                        <div className="text-xs text-gray-400 mb-1">Day {idx + 1}</div>
                        <div className="text-2xl font-bold text-white mb-1">{data.aqi}</div>
                        <div className="text-xs text-gray-400">AQI</div>
                        <div className="mt-2 pt-2 border-t border-gray-700 space-y-1">
                          <div className="text-xs text-gray-400">PM2.5: <span className="text-orange-400">{data.pm25.toFixed(1)}</span></div>
                          <div className="text-xs text-gray-400">PM10: <span className="text-yellow-400">{data.pm10.toFixed(1)}</span></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Key Insights */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-green-900/20 rounded-lg border border-green-600">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingDown className="w-5 h-5 text-green-400" />
                        <div className="font-bold text-white">Peak Improvement</div>
                      </div>
                      <div className="text-sm text-gray-300">
                        Maximum AQI reduction of {Math.abs(simulationResult.aqiChange)} points achieved by day 7
                      </div>
                    </div>
                    <div className="p-4 bg-blue-900/20 rounded-lg border border-blue-600">
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className="w-5 h-5 text-blue-400" />
                        <div className="font-bold text-white">Immediate Effect</div>
                      </div>
                      <div className="text-sm text-gray-300">
                        20% of total impact visible within first 6 hours of implementation
                      </div>
                    </div>
                    <div className="p-4 bg-yellow-900/20 rounded-lg border border-yellow-600">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-5 h-5 text-yellow-400" />
                        <div className="font-bold text-white">Weather Factor</div>
                      </div>
                      <div className="text-sm text-gray-300">
                        ±10% daily variation due to meteorological conditions
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </Card>

            {/* Comparative Scenario Analysis */}
            <Card className="p-6 bg-gradient-to-br from-orange-900/30 to-red-900/30 border-orange-500/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <BarChart3 className="w-6 h-6 text-orange-400" />
                  <div>
                    <h2 className="text-xl font-bold text-white">Comparative Policy Analysis</h2>
                    <p className="text-sm text-gray-400">Compare your policy with proven interventions</p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowComparison(!showComparison)}
                  variant="outline"
                  size="sm"
                  className="border-orange-500 text-orange-300 hover:bg-orange-900/50"
                >
                  {showComparison ? 'Hide' : 'Show'} Comparison
                </Button>
              </div>

              {showComparison && comparisonData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4"
                >
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-gray-700">
                          <th className="pb-3 text-sm font-bold text-gray-400">Policy Scenario</th>
                          <th className="pb-3 text-sm font-bold text-gray-400 text-center">AQI Impact</th>
                          <th className="pb-3 text-sm font-bold text-gray-400 text-center">Effectiveness</th>
                          <th className="pb-3 text-sm font-bold text-gray-400 text-center">Cost Estimate</th>
                          <th className="pb-3 text-sm font-bold text-gray-400 text-center">Timeframe</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparisonData
                          .sort((a, b) => b.effectiveness - a.effectiveness)
                          .map((data, idx) => (
                            <tr
                              key={idx}
                              className={`border-b border-gray-800 ${
                                Math.abs(data.aqiImpact) >= Math.abs(simulationResult.aqiChange) - 10 &&
                                Math.abs(data.aqiImpact) <= Math.abs(simulationResult.aqiChange) + 10
                                  ? 'bg-blue-900/20'
                                  : ''
                              }`}
                            >
                              <td className="py-3 text-sm text-white">{data.scenario}</td>
                              <td className="py-3 text-center">
                                <span className={`font-bold ${data.aqiImpact < 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  {data.aqiImpact > 0 ? '+' : ''}{data.aqiImpact}
                                </span>
                              </td>
                              <td className="py-3 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <div className="w-16 bg-gray-700 rounded-full h-2">
                                    <div
                                      className="bg-green-500 h-2 rounded-full"
                                      style={{ width: `${Math.min(data.effectiveness, 100)}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-xs text-gray-400">{data.effectiveness.toFixed(0)}%</span>
                                </div>
                              </td>
                              <td className="py-3 text-sm text-center text-gray-300">
                                ₹{(data.cost / 10000000).toFixed(0)}Cr
                              </td>
                              <td className="py-3 text-xs text-center text-gray-400">{data.timeframe}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Cost-Benefit Analysis */}
                  {(() => {
                    const costBenefit = calculateCostBenefitRatio(
                      simulationResult.economicImpact.totalCost,
                      Math.abs(simulationResult.aqiChange),
                      simulationResult.healthImpact.affectedPopulation
                    );
                    return (
                      <div className="mt-6 p-4 bg-gradient-to-r from-green-900/30 to-emerald-900/30 rounded-lg border border-green-600">
                        <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                          <IndianRupee className="w-5 h-5 text-green-400" />
                          Cost-Benefit Analysis
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <div className="text-xs text-gray-400 mb-1">Benefit-Cost Ratio</div>
                            <div className="text-2xl font-bold text-white">{costBenefit.ratio.toFixed(2)}:1</div>
                            <div className="text-xs text-green-400 mt-1">
                              {costBenefit.ratio > 1 ? 'Economically viable' : 'Needs optimization'}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-400 mb-1">Healthcare Savings</div>
                            <div className="text-xl font-bold text-white">₹{(costBenefit.healthcareSavings / 10000000).toFixed(0)}Cr</div>
                            <div className="text-xs text-gray-400 mt-1">Annual estimate</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-400 mb-1">Productivity Gains</div>
                            <div className="text-xl font-bold text-white">₹{(costBenefit.productivityGains / 10000000).toFixed(0)}Cr</div>
                            <div className="text-xs text-gray-400 mt-1">Economic boost</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-400 mb-1">Return on Investment</div>
                            <div className={`text-2xl font-bold ${costBenefit.roiPercentage > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {costBenefit.roiPercentage > 0 ? '+' : ''}{costBenefit.roiPercentage.toFixed(1)}%
                            </div>
                            <div className="text-xs text-gray-400 mt-1">First year ROI</div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </motion.div>
              )}
            </Card>

            {/* DATA VALIDATION & TRACEABILITY PANELS */}
            {dataLineage && (
              <>
                {/* Data Validation Panel */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <DataValidationPanel dataLineage={dataLineage} />
                </motion.div>

                {/* Intervention Mapping Visual */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <InterventionMappingVisual interventionMappings={dataLineage.interventionMapping} />
                </motion.div>

                {/* Correlation Evidence Panel */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <CorrelationEvidencePanel 
                    factorChanges={factorChanges.filter(fc => fc.changePercentage !== 0)} 
                    simulationResult={simulationResult}
                  />
                </motion.div>

                {/* Evidence Chain Viewer */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <EvidenceChainViewer evidenceChain={dataLineage.evidenceChain} />
                </motion.div>
              </>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-4 justify-center">
              <Button
                onClick={() => setActiveStep('configure')}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Modify Factors
              </Button>
              <Button
                onClick={handleGeneratePolicy}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold px-8 py-6 text-lg shadow-lg"
              >
                <FileText className="w-6 h-6 mr-2" />
                Generate Policy Document
              </Button>
            </div>
          </motion.div>
        )}

        {activeStep === 'policy' && generatedPolicy && (
          <motion.div
            key="policy"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            {/* Policy Header */}
            <Card className="p-6 bg-gradient-to-r from-purple-900 to-pink-900 border-purple-600">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl font-black text-white mb-2">{generatedPolicy.title}</h1>
                  <p className="text-purple-200 mb-4">{generatedPolicy.policyDescription}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <Badge className="bg-purple-600 text-white">Policy ID: {generatedPolicy.id}</Badge>
                    <span className="text-purple-300">Created: {generatedPolicy.createdAt.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" className="bg-white/20 hover:bg-white/30 text-white">
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                  <Button size="sm" className="bg-white/20 hover:bg-white/30 text-white">
                    <Save className="w-4 h-4 mr-2" />
                    Save Policy
                  </Button>
                </div>
              </div>
            </Card>

            {/* Policy Objective */}
            <Card className="p-6 bg-gray-800/50 border-gray-700">
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                <Target className="w-6 h-6 text-blue-400" />
                Policy Objective
              </h2>
              <p className="text-gray-300 leading-relaxed">{generatedPolicy.policyObjective}</p>
            </Card>

            {/* Recommendations */}
            <Card className="p-6 bg-gray-800/50 border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-yellow-400" />
                Policy Recommendations
              </h2>
              <div className="space-y-4">
                {generatedPolicy.recommendations.map(rec => (
                  <div
                    key={rec.id}
                    className={`p-5 rounded-xl border-l-4 ${
                      rec.priority === 'critical' ? 'bg-red-900/20 border-red-500' :
                      rec.priority === 'high' ? 'bg-orange-900/20 border-orange-500' :
                      rec.priority === 'medium' ? 'bg-yellow-900/20 border-yellow-500' :
                      'bg-blue-900/20 border-blue-500'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-white text-lg">{rec.title}</h3>
                          <Badge className={`${
                            rec.priority === 'critical' ? 'bg-red-600' :
                            rec.priority === 'high' ? 'bg-orange-600' :
                            rec.priority === 'medium' ? 'bg-yellow-600' :
                            'bg-blue-600'
                          } text-white`}>
                            {rec.priority.toUpperCase()}
                          </Badge>
                          <Badge className="bg-gray-700 text-gray-300">{rec.category}</Badge>
                        </div>
                        <p className="text-gray-300 mb-3">{rec.description}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-400 mb-1 font-semibold">Expected Impact:</div>
                        <div className="text-green-300">{rec.expectedImpact}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1 font-semibold">Timeframe:</div>
                        <div className="text-blue-300">{rec.timeframe}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1 font-semibold">Implementation Cost:</div>
                        <div className={`font-semibold ${
                          rec.implementationCost === 'high' ? 'text-red-300' :
                          rec.implementationCost === 'medium' ? 'text-yellow-300' :
                          'text-green-300'
                        }`}>
                          {rec.implementationCost.toUpperCase()}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1 font-semibold">Stakeholders:</div>
                        <div className="text-gray-300">{rec.stakeholders.join(', ')}</div>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <div className="text-gray-400 text-xs mb-2 font-semibold">Key Performance Indicators:</div>
                      <div className="flex flex-wrap gap-2">
                        {rec.kpis.map((kpi, idx) => (
                          <Badge key={idx} className="bg-gray-700 text-gray-300 text-xs">
                            {kpi}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Implementation Plan */}
            <Card className="p-6 bg-gray-800/50 border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Clock className="w-6 h-6 text-green-400" />
                Implementation Plan
              </h2>
              <div className="space-y-4">
                {generatedPolicy.implementationPlan.map((phase, idx) => (
                  <div key={idx} className="p-5 bg-gray-900/50 rounded-xl border border-gray-700">
                    <h3 className="font-bold text-white text-lg mb-3">{phase.phase}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-400 mb-2">Actions:</h4>
                        <ul className="space-y-1">
                          {phase.actions.map((action, aidx) => (
                            <li key={aidx} className="text-sm text-gray-300 flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-400 mb-2">Resources:</h4>
                        <ul className="space-y-1">
                          {phase.resources.map((resource, ridx) => (
                            <li key={ridx} className="text-sm text-gray-300 flex items-start gap-2">
                              <Shield className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                              {resource}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Monitoring Framework */}
            <Card className="p-6 bg-gray-800/50 border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Activity className="w-6 h-6 text-purple-400" />
                Monitoring & Evaluation Framework
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {generatedPolicy.monitoringFramework.map((metric, idx) => (
                  <div key={idx} className="p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                    <h4 className="font-semibold text-white mb-2">{metric.metric}</h4>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Target:</span>
                        <span className="text-green-300 font-semibold">{metric.target}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Frequency:</span>
                        <span className="text-blue-300">{metric.frequency}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Risk Assessment */}
            <Card className="p-6 bg-gray-800/50 border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Shield className="w-6 h-6 text-red-400" />
                Risk Assessment & Mitigation
              </h2>
              <div className="space-y-3">
                {generatedPolicy.riskAssessment.map((risk, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg border-l-4 ${
                      risk.likelihood === 'high' ? 'bg-red-900/20 border-red-500' :
                      risk.likelihood === 'medium' ? 'bg-yellow-900/20 border-yellow-500' :
                      'bg-green-900/20 border-green-500'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle className={`w-5 h-5 mt-0.5 ${
                        risk.likelihood === 'high' ? 'text-red-400' :
                        risk.likelihood === 'medium' ? 'text-yellow-400' :
                        'text-green-400'
                      }`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold text-white">{risk.risk}</h4>
                          <Badge className={`${
                            risk.likelihood === 'high' ? 'bg-red-600' :
                            risk.likelihood === 'medium' ? 'bg-yellow-600' :
                            'bg-green-600'
                          } text-white text-xs`}>
                            {risk.likelihood.toUpperCase()} LIKELIHOOD
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-400 mb-2">Mitigation Strategy:</div>
                        <p className="text-sm text-gray-300">{risk.mitigation}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex items-center gap-4 justify-center pb-8">
              <Button
                onClick={() => setActiveStep('simulate')}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Simulation
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Create New Policy
              </Button>
              <Button
                onClick={() => handleSavePolicy('draft')}
                variant="outline"
                className="border-blue-600 text-blue-300 hover:bg-blue-900/30"
              >
                <Save className="w-5 h-5 mr-2" />
                Save as Draft
              </Button>
              <Button
                onClick={() => handleSavePolicy('active')}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold px-8"
              >
                <Send className="w-5 h-5 mr-2" />
                Publish Policy
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
