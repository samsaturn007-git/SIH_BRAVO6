import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Activity,
  TrendingUp,
  Shield,
  Database,
  Clock
} from 'lucide-react';
import { DataLineage } from '@/services/policySimulation';

interface DataValidationPanelProps {
  dataLineage: DataLineage;
}

export function DataValidationPanel({ dataLineage }: DataValidationPanelProps) {
  const { dataValidation, validationChecks, overallValidationScore } = dataLineage;

  // Get validation score color
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-400';
    if (score >= 70) return 'text-yellow-400';
    if (score >= 50) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 85) return 'bg-green-500/20 border-green-500/50';
    if (score >= 70) return 'bg-yellow-500/20 border-yellow-500/50';
    if (score >= 50) return 'bg-orange-500/20 border-orange-500/50';
    return 'bg-red-500/20 border-red-500/50';
  };

  // Validation check icons
  const getCheckIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      case 'fail':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Info className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-blue-900/30 to-purple-900/30 border-blue-500/30 backdrop-blur-md">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
            <Shield className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              📊 Data Validation & Traceability
            </h3>
            <p className="text-sm text-gray-400">
              Complete audit trail from source to policy recommendation
            </p>
          </div>
        </div>

        {/* Overall Validation Score */}
        <div className={`px-6 py-3 rounded-xl border-2 ${getScoreBgColor(overallValidationScore)}`}>
          <div className="text-center">
            <div className="text-sm text-gray-300 mb-1">Validation Score</div>
            <div className={`text-3xl font-black ${getScoreColor(overallValidationScore)}`}>
              {overallValidationScore}%
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Section 1: Data Quality Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900/50 rounded-xl p-5 border border-slate-700/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <Database className="w-5 h-5 text-blue-400" />
            <h4 className="font-bold text-white">1. Data Quality Assessment</h4>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1">Completeness</div>
              <div className="text-2xl font-bold text-white">
                {dataValidation.dataQuality.completeness.toFixed(0)}%
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1">Accuracy</div>
              <div className="text-lg font-bold text-white capitalize">
                {dataValidation.dataQuality.accuracy}
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1">Data Source</div>
              <div className="text-xs font-semibold text-white">
                CPCB Network
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Last Update
              </div>
              <div className="text-xs font-semibold text-white">
                {new Date(dataValidation.dataQuality.recency).toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Pollutant Signature Validation */}
          <div className="mt-4">
            <div className="text-sm font-semibold text-gray-300 mb-2">Pollutant Evidence Strength</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {dataValidation.pollutantSignature.map((pollutant, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-lg border ${
                    pollutant.evidenceStrength === 'strong'
                      ? 'bg-green-500/10 border-green-500/30'
                      : pollutant.evidenceStrength === 'moderate'
                      ? 'bg-yellow-500/10 border-yellow-500/30'
                      : 'bg-gray-500/10 border-gray-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{pollutant.pollutant}</span>
                    <Badge
                      className={`text-xs ${
                        pollutant.evidenceStrength === 'strong'
                          ? 'bg-green-600'
                          : pollutant.evidenceStrength === 'moderate'
                          ? 'bg-yellow-600'
                          : 'bg-gray-600'
                      }`}
                    >
                      {pollutant.evidenceStrength}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {pollutant.value.toFixed(1)} {pollutant.pollutant === 'CO' ? 'ppm' : 'μg/m³'}
                    {pollutant.exceedsLimit && (
                      <span className="text-red-400 ml-2">⚠ Exceeds limit</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Section 2: Temporal & Meteorological Validation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-900/50 rounded-xl p-5 border border-slate-700/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-purple-400" />
            <h4 className="font-bold text-white">2. Pattern Validation</h4>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Temporal Validation */}
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h5 className="text-sm font-bold text-white">Temporal Pattern</h5>
                <Badge className="bg-purple-600 text-xs">
                  {dataValidation.temporalValidation.matchScore}% match
                </Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-400">Time:</span>
                  <span className="text-white ml-2 font-semibold">
                    {dataValidation.temporalValidation.timeOfDay}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Expected:</span>
                  <span className="text-white ml-2">
                    {dataValidation.temporalValidation.expectedPattern}
                  </span>
                </div>
                <div className="text-xs text-gray-400 pt-2 border-t border-gray-700">
                  {dataValidation.temporalValidation.explanation}
                </div>
              </div>
            </div>

            {/* Meteorological Validation */}
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h5 className="text-sm font-bold text-white">Weather Impact</h5>
                <Badge className="bg-cyan-600 text-xs">
                  Dispersion: {(dataValidation.meteorologicalValidation.dispersionIndex * 100).toFixed(0)}%
                </Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Wind Speed:</span>
                  <span className="text-white font-semibold">
                    {dataValidation.meteorologicalValidation.windSpeed.toFixed(1)} km/h
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Humidity:</span>
                  <span className="text-white font-semibold">
                    {dataValidation.meteorologicalValidation.humidity.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Temperature:</span>
                  <span className="text-white font-semibold">
                    {dataValidation.meteorologicalValidation.temperature.toFixed(1)}°C
                  </span>
                </div>
                <div className="text-xs text-gray-400 pt-2 border-t border-gray-700">
                  {dataValidation.meteorologicalValidation.impactOnSources}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Section 3: Validation Checks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-900/50 rounded-xl p-5 border border-slate-700/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            <h4 className="font-bold text-white">3. Validation Checks</h4>
            <Badge className="ml-auto bg-gray-700">
              {validationChecks.filter(c => c.status === 'pass').length}/{validationChecks.length} Passed
            </Badge>
          </div>

          <div className="space-y-3">
            {validationChecks.map((check, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border ${
                  check.status === 'pass'
                    ? 'bg-green-500/5 border-green-500/20'
                    : check.status === 'warning'
                    ? 'bg-yellow-500/5 border-yellow-500/20'
                    : 'bg-red-500/5 border-red-500/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getCheckIcon(check.status)}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h5 className="font-semibold text-white text-sm">{check.check}</h5>
                      <Badge
                        className={`text-xs ${
                          check.severity === 'critical'
                            ? 'bg-red-600'
                            : check.severity === 'high'
                            ? 'bg-orange-600'
                            : check.severity === 'medium'
                            ? 'bg-yellow-600'
                            : 'bg-gray-600'
                        }`}
                      >
                        {check.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-400">{check.details}</p>
                    {check.recommendation && (
                      <div className="mt-2 p-2 bg-blue-500/10 rounded border border-blue-500/20">
                        <p className="text-xs text-blue-300">
                          <strong>💡 Recommendation:</strong> {check.recommendation}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Confidence Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-blue-900/40 to-purple-900/40 rounded-xl p-5 border border-blue-500/30"
        >
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-blue-400" />
            <div className="flex-1">
              <h4 className="font-bold text-white mb-1">Overall Confidence Assessment</h4>
              <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallValidationScore}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className={`h-full ${
                    overallValidationScore >= 85
                      ? 'bg-gradient-to-r from-green-500 to-green-400'
                      : overallValidationScore >= 70
                      ? 'bg-gradient-to-r from-yellow-500 to-yellow-400'
                      : overallValidationScore >= 50
                      ? 'bg-gradient-to-r from-orange-500 to-orange-400'
                      : 'bg-gradient-to-r from-red-500 to-red-400'
                  }`}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {overallValidationScore >= 85 ? (
                  '✅ Excellent validation - High confidence in policy effectiveness'
                ) : overallValidationScore >= 70 ? (
                  '✅ Good validation - Reliable policy predictions'
                ) : overallValidationScore >= 50 ? (
                  '⚠️ Fair validation - Review recommendations before implementation'
                ) : (
                  '❌ Low validation - Significant data quality or methodology concerns'
                )}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </Card>
  );
}
