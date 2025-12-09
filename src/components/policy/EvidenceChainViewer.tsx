import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ChevronRight,
  Database,
  Brain,
  Settings,
  LineChart,
  CheckCircle2,
  FileText,
  Circle
} from 'lucide-react';
import { EvidenceChainStep } from '@/services/policySimulation';

interface EvidenceChainViewerProps {
  evidenceChain: EvidenceChainStep[];
}

export function EvidenceChainViewer({ evidenceChain }: EvidenceChainViewerProps) {
  // Get icon for each step
  const getStepIcon = (step: number) => {
    switch (step) {
      case 1:
        return <Database className="w-6 h-6 text-blue-400" />;
      case 2:
        return <Brain className="w-6 h-6 text-purple-400" />;
      case 3:
        return <Settings className="w-6 h-6 text-orange-400" />;
      case 4:
        return <LineChart className="w-6 h-6 text-green-400" />;
      case 5:
        return <CheckCircle2 className="w-6 h-6 text-cyan-400" />;
      case 6:
        return <FileText className="w-6 h-6 text-pink-400" />;
      default:
        return <Circle className="w-6 h-6 text-gray-400" />;
    }
  };

  // Get confidence color
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-400 bg-green-500/20 border-green-500/50';
    if (confidence >= 70) return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/50';
    return 'text-orange-400 bg-orange-500/20 border-orange-500/50';
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-slate-900/50 to-slate-800/50 border-slate-700/50 backdrop-blur-md">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-blue-500/30">
          <ChevronRight className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            🔗 Evidence Chain
          </h3>
          <p className="text-sm text-gray-400">
            Step-by-step data flow from collection to policy generation
          </p>
        </div>
      </div>

      <div className="relative">
        {/* Vertical connecting line */}
        <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 opacity-30" />

        {/* Evidence chain steps */}
        <div className="space-y-6">
          {evidenceChain.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.15 }}
              className="relative"
            >
              <div className="flex items-start gap-4">
                {/* Step number and icon */}
                <div className="relative z-10 flex-shrink-0">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-blue-500/30 flex items-center justify-center shadow-lg">
                    {getStepIcon(step.step)}
                  </div>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-blue-500 border-4 border-slate-900 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">{step.step}</span>
                  </div>
                </div>

                {/* Step content */}
                <div className="flex-1 pt-1">
                  <div className="bg-slate-800/70 rounded-xl p-5 border border-slate-700/50 hover:border-slate-600/50 transition-all">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-bold text-white text-lg">{step.description}</h4>
                      <Badge className={`border ${getConfidenceColor(step.confidence)}`}>
                        {step.confidence}% confidence
                      </Badge>
                    </div>

                    {/* Method */}
                    <div className="mb-3 p-3 bg-blue-500/5 rounded-lg border border-blue-500/20">
                      <div className="text-xs font-semibold text-blue-300 mb-1">Method:</div>
                      <div className="text-sm text-gray-300">{step.method}</div>
                    </div>

                    {/* Input/Output */}
                    <div className="grid md:grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
                        <div className="text-xs font-semibold text-gray-400 mb-1">INPUT</div>
                        <div className="text-sm text-white font-mono">{step.input}</div>
                      </div>
                      <div className="p-3 bg-emerald-900/20 rounded-lg border border-emerald-700/30">
                        <div className="text-xs font-semibold text-emerald-400 mb-1">OUTPUT</div>
                        <div className="text-sm text-white font-mono">{step.output}</div>
                      </div>
                    </div>
                  </div>

                  {/* Arrow to next step */}
                  {idx < evidenceChain.length - 1 && (
                    <div className="flex items-center justify-center my-4">
                      <div className="w-1 h-8 bg-gradient-to-b from-blue-500/50 to-purple-500/50 rounded-full" />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: evidenceChain.length * 0.15 + 0.2 }}
        className="mt-8 p-5 bg-gradient-to-r from-green-900/30 to-blue-900/30 rounded-xl border border-green-500/30"
      >
        <div className="flex items-center gap-3 mb-3">
          <CheckCircle2 className="w-6 h-6 text-green-400" />
          <h4 className="font-bold text-white">Data Provenance Verified</h4>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">
          All {evidenceChain.length} stages of data processing are documented and traceable. Each step shows clear
          input-output transformations with methodological transparency. Average confidence across the chain:{' '}
          <span className="font-bold text-green-400">
            {Math.round(evidenceChain.reduce((sum, s) => sum + s.confidence, 0) / evidenceChain.length)}%
          </span>
        </p>
      </motion.div>
    </Card>
  );
}
