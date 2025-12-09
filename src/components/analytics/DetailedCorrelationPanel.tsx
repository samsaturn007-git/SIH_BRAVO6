import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Info,
  TrendingUp,
  AlertCircle,
  Maximize2,
  Minimize2,
  BarChart3
} from 'lucide-react';
import { useState } from 'react';
import {
  CPCBPollutantApportionment,
  getCorrelationStrength,
  getSourceColor,
  calculateCrossPollutantCorrelation
} from '@/services/cpcbApportionment';

interface DetailedCorrelationPanelProps {
  apportionmentData: CPCBPollutantApportionment[];
}

export function DetailedCorrelationPanel({
  apportionmentData
}: DetailedCorrelationPanelProps) {
  const [expandedSource, setExpandedSource] = useState<string | null>(null);
  const [selectedPollutantPair, setSelectedPollutantPair] = useState<{
    poll1: string;
    poll2: string;
  } | null>(null);

  // Build correlation heatmap data
  const heatmapData = (() => {
    const data: Array<{
      pollutant1: string;
      pollutant2: string;
      correlation: number;
      sharedSources: string[];
      strength: string;
      color: string;
    }> = [];

    for (let i = 0; i < apportionmentData.length; i++) {
      for (let j = i + 1; j < apportionmentData.length; j++) {
        const poll1 = apportionmentData[i];
        const poll2 = apportionmentData[j];

        const crossCorr = calculateCrossPollutantCorrelation(
          poll1.pollutant,
          poll2.pollutant
        );

        const strength = getCorrelationStrength(crossCorr.correlation);

        data.push({
          pollutant1: poll1.pollutant,
          pollutant2: poll2.pollutant,
          correlation: crossCorr.correlation,
          sharedSources: crossCorr.sharedSources,
          strength: strength.label,
          color: strength.color
        });
      }
    }

    return data.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
  })();

  // Source-to-pollutant detailed mapping
  const sourceDetailedMapping = (() => {
    const sourceMap = new Map<string, {
      source: string;
      color: string;
      contributions: Array<{
        pollutant: string;
        contribution: number;
        correlationCoeff: number;
        markers: string[];
        description: string;
      }>;
      totalImpact: number;
    }>();

    apportionmentData.forEach(pollutant => {
      pollutant.sources.forEach(source => {
        if (!sourceMap.has(source.source)) {
          sourceMap.set(source.source, {
            source: source.source,
            color: getSourceColor(source.source),
            contributions: [],
            totalImpact: 0
          });
        }

        const entry = sourceMap.get(source.source)!;
        entry.contributions.push({
          pollutant: pollutant.pollutant,
          contribution: source.contribution,
          correlationCoeff: source.correlationCoeff,
          markers: source.chemicalMarkers,
          description: source.description
        });
        entry.totalImpact += source.contribution;
      });
    });

    return Array.from(sourceMap.values()).sort((a, b) => b.totalImpact - a.totalImpact);
  })();

  return (
    <div className="space-y-6">
      {/* Correlation Heatmap */}
      <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-black text-white flex items-center gap-2">
              <BarChart3 className="w-7 h-7 text-blue-400" />
              Pollutant Correlation Heatmap
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              Cross-pollutant relationships based on shared CPCB sources
            </p>
          </div>
          <Badge variant="outline" className="bg-blue-500/20 text-blue-400 border-blue-500/40">
            {heatmapData.length} Correlations
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {heatmapData.map((item, idx) => (
            <motion.div
              key={`${item.pollutant1}-${item.pollutant2}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() =>
                setSelectedPollutantPair({
                  poll1: item.pollutant1,
                  poll2: item.pollutant2
                })
              }
              className="cursor-pointer"
            >
              <Card
                className="p-4 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20"
                style={{
                  backgroundColor: `${item.color}15`,
                  borderColor: `${item.color}40`,
                  borderWidth: '2px'
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {item.pollutant1}
                    </span>
                    <span className="text-gray-400">↔</span>
                    <span className="text-sm font-bold text-white">
                      {item.pollutant2}
                    </span>
                  </div>
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">Correlation:</span>
                    <span
                      className="text-lg font-black"
                      style={{ color: item.color }}
                    >
                      {(item.correlation * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className="relative h-2 bg-slate-900/50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.correlation * 100}%` }}
                      transition={{ duration: 0.6, delay: idx * 0.05 }}
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        backgroundColor: item.color,
                        boxShadow: `0 0 8px ${item.color}60`
                      }}
                    />
                  </div>

                  <Badge
                    variant="outline"
                    className="text-xs w-full justify-center"
                    style={{
                      backgroundColor: `${item.color}20`,
                      borderColor: `${item.color}40`,
                      color: item.color
                    }}
                  >
                    {item.strength}
                  </Badge>

                  <div className="text-xs text-gray-400 mt-2">
                    {item.sharedSources.length} shared sources
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Selected Pair Details */}
        {selectedPollutantPair && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 p-5 rounded-lg bg-slate-900/50 border-2 border-blue-500/40"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-white">
                {selectedPollutantPair.poll1} ↔ {selectedPollutantPair.poll2} Detailed Analysis
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedPollutantPair(null)}
                className="text-gray-400 hover:text-white"
              >
                <Minimize2 className="w-4 h-4" />
              </Button>
            </div>

            {(() => {
              const crossCorr = calculateCrossPollutantCorrelation(
                selectedPollutantPair.poll1,
                selectedPollutantPair.poll2
              );
              
              return (
                <div className="space-y-3">
                  <p className="text-sm text-gray-300">{crossCorr.explanation}</p>
                  
                  <div className="flex flex-wrap gap-2">
                    {crossCorr.sharedSources.map((source, idx) => (
                      <Badge
                        key={idx}
                        variant="outline"
                        style={{
                          backgroundColor: `${getSourceColor(source)}20`,
                          borderColor: `${getSourceColor(source)}40`,
                          color: getSourceColor(source)
                        }}
                      >
                        {source}
                      </Badge>
                    ))}
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </Card>

      {/* Source-to-Pollutant Detailed Mapping */}
      <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-black text-white flex items-center gap-2">
              <TrendingUp className="w-7 h-7 text-purple-400" />
              Source Attribution Details
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              CPCB-validated contribution of each source to all pollutants
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {sourceDetailedMapping.map((source, idx) => (
            <motion.div
              key={source.source}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08 }}
            >
              <Card
                className="p-5 transition-all duration-300"
                style={{
                  backgroundColor: `${source.color}10`,
                  borderColor: `${source.color}30`,
                  borderWidth: '2px'
                }}
              >
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() =>
                    setExpandedSource(expandedSource === source.source ? null : source.source)
                  }
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-5 h-5 rounded-full"
                      style={{ backgroundColor: source.color }}
                    />
                    <div>
                      <h4 className="text-lg font-bold text-white">{source.source}</h4>
                      <p className="text-xs text-gray-400">
                        Total Impact: {source.totalImpact.toFixed(1)}% across {source.contributions.length} pollutants
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-white"
                  >
                    {expandedSource === source.source ? (
                      <Minimize2 className="w-5 h-5" />
                    ) : (
                      <Maximize2 className="w-5 h-5" />
                    )}
                  </Button>
                </div>

                {expandedSource === source.source && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 space-y-4"
                  >
                    {source.contributions.map((contrib, cIdx) => (
                      <div
                        key={cIdx}
                        className="p-4 rounded-lg bg-slate-900/30 border border-slate-700/50"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <Badge
                            variant="outline"
                            className="text-sm font-bold"
                            style={{
                              backgroundColor: `${source.color}20`,
                              borderColor: `${source.color}40`,
                              color: source.color
                            }}
                          >
                            {contrib.pollutant}
                          </Badge>
                          <div className="text-right">
                            <div className="text-xl font-black" style={{ color: source.color }}>
                              {contrib.contribution.toFixed(1)}%
                            </div>
                            <div className="text-xs text-gray-400">
                              r = {contrib.correlationCoeff.toFixed(3)}
                            </div>
                          </div>
                        </div>

                        <p className="text-sm text-gray-300 mb-3">{contrib.description}</p>

                        <div className="relative h-2 bg-slate-900/50 rounded-full overflow-hidden mb-3">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${contrib.contribution}%` }}
                            transition={{ duration: 0.6, delay: cIdx * 0.1 }}
                            className="absolute inset-y-0 left-0 rounded-full"
                            style={{
                              backgroundColor: source.color,
                              boxShadow: `0 0 8px ${source.color}60`
                            }}
                          />
                        </div>

                        <div className="flex flex-wrap gap-1">
                          <span className="text-xs text-gray-400">Chemical markers:</span>
                          {contrib.markers.map((marker, mIdx) => (
                            <span
                              key={mIdx}
                              className="text-xs px-2 py-0.5 rounded bg-slate-900/50 text-gray-300"
                            >
                              {marker}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-gray-300 space-y-1">
              <p>
                <strong className="text-purple-400">Data Source:</strong> CPCB Source Apportionment Studies (2018-2023), 
                Emission Inventories, and Receptor Modeling Analysis
              </p>
              <p>
                <strong className="text-purple-400">Methodology:</strong> Positive Matrix Factorization (PMF) and 
                Chemical Mass Balance (CMB) models validated against real-world monitoring data
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Interpretation Guide */}
      <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="w-6 h-6 text-blue-400" />
          <h3 className="text-xl font-bold text-white">Understanding Correlations</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <h4 className="text-sm font-bold text-blue-400 mb-2">High Correlation ({">"} 60%)</h4>
            <p className="text-xs text-gray-300">
              Indicates shared dominant sources. Example: PM2.5 ↔ PM10 (both from vehicular and road dust).
              Policies targeting one will significantly affect the other.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
            <h4 className="text-sm font-bold text-purple-400 mb-2">Moderate Correlation (40-60%)</h4>
            <p className="text-xs text-gray-300">
              Some shared sources but also independent contributors. Example: NO₂ ↔ CO (both from vehicles, 
              but NO₂ also from industry).
            </p>
          </div>

          <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
            <h4 className="text-sm font-bold text-orange-400 mb-2">Low Correlation ({"<"} 40%)</h4>
            <p className="text-xs text-gray-300">
              Mostly independent sources. Example: SO₂ ↔ O₃ (SO₂ from coal combustion, 
              O₃ from photochemical reactions).
            </p>
          </div>

          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <h4 className="text-sm font-bold text-green-400 mb-2">Policy Implications</h4>
            <p className="text-xs text-gray-300">
              High correlation pairs benefit from integrated policies. Low correlation pairs require 
              targeted, source-specific interventions.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
