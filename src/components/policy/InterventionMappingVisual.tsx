import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRight,
  Target,
  Zap,
  TrendingDown,
  Info,
  CheckCircle2,
  Car,
  Wind,
  Factory,
  Leaf
} from 'lucide-react';
import { InterventionMapping } from '@/services/policySimulation';

interface InterventionMappingVisualProps {
  interventionMappings: InterventionMapping[];
}

export function InterventionMappingVisual({ interventionMappings }: InterventionMappingVisualProps) {
  // Get source icon
  const getSourceIcon = (sourceName: string) => {
    switch (sourceName) {
      case 'Traffic':
        return <Car className="w-6 h-6 text-blue-400" />;
      case 'Dust':
        return <Wind className="w-6 h-6 text-orange-400" />;
      case 'Industry':
        return <Factory className="w-6 h-6 text-red-400" />;
      case 'Biomass':
        return <Leaf className="w-6 h-6 text-green-400" />;
      default:
        return <Target className="w-6 h-6 text-purple-400" />;
    }
  };

  // Get confidence color
  const getConfidenceColor = (score: number) => {
    if (score >= 80) return 'text-green-400 border-green-500/50 bg-green-500/10';
    if (score >= 60) return 'text-yellow-400 border-yellow-500/50 bg-yellow-500/10';
    return 'text-orange-400 border-orange-500/50 bg-orange-500/10';
  };

  // Format factor ID for display
  const formatFactorName = (factorId: string) => {
    const names: Record<string, string> = {
      vehicular: 'Vehicular Emissions',
      trafficReduction: 'Traffic Reduction',
      stubbleBurning: 'Stubble Burning Control',
      construction: 'Construction Management',
      constructionBan: 'Construction Ban',
      waterSprinkling: 'Water Sprinkling',
      industrial: 'Industrial Emissions',
      industrialReduction: 'Industrial Controls',
      roadDust: 'Road Dust Suppression'
    };
    return names[factorId] || factorId;
  };

  if (interventionMappings.length === 0) {
    return (
      <Card className="p-8 bg-gray-800/30 border-gray-700/50 text-center">
        <Info className="w-12 h-12 text-gray-500 mx-auto mb-3" />
        <p className="text-gray-400">
          No interventions configured yet. Adjust factors in the configuration panel to see source-intervention mappings.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border-indigo-500/30 backdrop-blur-md">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
          <Target className="w-6 h-6 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            🎯 Source → Intervention Mapping
          </h3>
          <p className="text-sm text-gray-400">
            Direct relationships between identified sources and targeted interventions
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {interventionMappings.map((mapping, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="relative"
          >
            {/* Mapping Flow Container */}
            <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-700/50">
              {/* Source Box */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border-2 border-blue-500/30">
                    {getSourceIcon(mapping.source)}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-lg font-bold text-white">{mapping.source}</h4>
                    <Badge className="bg-blue-600 text-xs">
                      {mapping.sourceContribution.toFixed(1)}% contributor
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-400">Confidence Score:</span>
                    <Badge className={`text-xs border ${getConfidenceColor(mapping.confidenceScore)}`}>
                      {mapping.confidenceScore}%
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Arrow Indicator */}
              <div className="flex items-center justify-center my-2">
                <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 rounded-full border border-indigo-500/30">
                  <span className="text-xs font-semibold text-indigo-300">Targeted By</span>
                  <ArrowRight className="w-4 h-4 text-indigo-400" />
                </div>
              </div>

              {/* Interventions Box */}
              <div className="bg-indigo-900/20 rounded-lg p-4 border border-indigo-500/20">
                <div className="flex items-start gap-3 mb-3">
                  <Zap className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <div className="flex-1">
                    <h5 className="font-bold text-white mb-2">Applied Interventions:</h5>
                    <div className="flex flex-wrap gap-2">
                      {mapping.targetedBy.map((intervention, i) => (
                        <Badge key={i} className="bg-indigo-600 text-white">
                          {formatFactorName(intervention)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Expected Impact */}
                <div className="mt-4 pt-4 border-t border-indigo-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <TrendingDown className="w-5 h-5 text-green-400" />
                      <span className="font-semibold text-white">Expected Impact:</span>
                    </div>
                    <div className="text-2xl font-black text-green-400">
                      -{mapping.expectedImpactOnAQI} AQI
                    </div>
                  </div>

                  {/* Affected Pollutants */}
                  {mapping.expectedImpactOnPollutants.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-sm font-semibold text-gray-300">Pollutant Reductions:</div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {mapping.expectedImpactOnPollutants.map((pollutant, i) => (
                          <div
                            key={i}
                            className="bg-slate-800/50 rounded-lg p-2 border border-slate-700/50"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-semibold text-white">
                                {pollutant.pollutant}
                              </span>
                              <CheckCircle2 className="w-3 h-3 text-green-400" />
                            </div>
                            <div className="text-sm font-bold text-green-400">
                              -{pollutant.reduction.toFixed(1)} μg/m³
                            </div>
                            <div className="text-xs text-gray-400">
                              Correlation: {pollutant.correlationStrength.toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Scientific Basis */}
              <div className="mt-4 p-4 bg-blue-500/5 rounded-lg border border-blue-500/20">
                <div className="flex items-start gap-2">
                  <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-blue-300 mb-1">Scientific Basis:</div>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {mapping.scientificBasis}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: interventionMappings.length * 0.1 + 0.2 }}
        className="mt-6 bg-gradient-to-r from-green-900/30 to-blue-900/30 rounded-xl p-5 border border-green-500/30"
      >
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-sm text-gray-400 mb-1">Total Sources Targeted</div>
            <div className="text-3xl font-black text-white">{interventionMappings.length}</div>
          </div>
          <div>
            <div className="text-sm text-gray-400 mb-1">Total AQI Reduction</div>
            <div className="text-3xl font-black text-green-400">
              -{interventionMappings.reduce((sum, m) => sum + m.expectedImpactOnAQI, 0)}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400 mb-1">Avg. Confidence</div>
            <div className="text-3xl font-black text-blue-400">
              {interventionMappings.length > 0
                ? Math.round(
                    interventionMappings.reduce((sum, m) => sum + m.confidenceScore, 0) /
                      interventionMappings.length
                  )
                : 0}
              %
            </div>
          </div>
        </div>
      </motion.div>
    </Card>
  );
}
