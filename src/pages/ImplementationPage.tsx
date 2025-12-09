import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Box,
  Typography,
  Paper,
  LinearProgress,
  Chip,
  IconButton,
  Button,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Alert,
  AlertTitle,
  Stepper,
  Step,
  StepLabel,
  Badge,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Snackbar,
  Alert as MuiAlert
} from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  PlayArrow,
  CheckCircle,
  Schedule,
  TrendingDown,
  TrendingUp,
  Assessment,
  LocationOn,
  Psychology,
  Visibility,
  Warning,
  Assignment,
  Timeline,
  BarChart,
  Speed,
  Flag,
  ReportProblem,
  Star,
  AccessTime,
  CheckCircleOutline,
  Sync,
  Add,
  FastForward
} from '@mui/icons-material';
import { getSavedPolicies } from '@/services/policyStorage';
import {
  getImplementations,
  saveImplementation,
  initializeImplementation,
  getReviews,
  getObservations,
  PolicyImplementation,
  ImplementationPhase,
  PerformanceIndicator,
  updateMilestoneStatus,
  addFieldObservation,
  simulateProgress,
  FieldObservation
} from '@/services/policyImplementation';
import {
  analyzeImplementationPerformance,
  analyzeComplianceStatus,
  generateImpactAssessment,
  identifyRisks
} from '@/services/aiPolicyAnalysis';
import { useTheme } from '@/contexts/ThemeContext';

const PageContainer = styled(Box)<{ darkMode?: boolean }>(({ darkMode }) => ({
  minHeight: '100vh',
  background: darkMode 
    ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)'
    : 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #f8fafc 100%)',
  padding: '32px',
  color: darkMode ? '#f8fafc' : '#1e293b',
}));

const GlassCard = styled(Paper)<{ darkMode?: boolean }>(({ darkMode }) => ({
  background: darkMode 
    ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(51, 65, 85, 0.8) 100%)'
    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.9) 100%)',
  backdropFilter: 'blur(20px)',
  borderRadius: '16px',
  boxShadow: darkMode 
    ? '0 8px 40px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
    : '0 8px 40px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
  border: darkMode 
    ? '1px solid rgba(255, 255, 255, 0.08)'
    : '1px solid rgba(0, 0, 0, 0.08)',
  padding: '24px',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: darkMode 
      ? '0 12px 48px rgba(59, 130, 246, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.15)'
      : '0 12px 48px rgba(59, 130, 246, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
  }
}));

const StepperContainer = styled(Box)<{ darkMode?: boolean }>(({ darkMode }) => ({
  '& .MuiStepLabel-label': {
    color: darkMode ? '#94a3b8' : '#64748b',
    fontSize: '0.875rem',
    fontWeight: 600,
  },
  '& .MuiStepLabel-label.Mui-active': {
    color: '#3b82f6',
    fontWeight: 700,
  },
  '& .MuiStepLabel-label.Mui-completed': {
    color: '#22c55e',
  },
  '& .MuiStepIcon-root': {
    color: darkMode ? 'rgba(148, 163, 184, 0.3)' : 'rgba(148, 163, 184, 0.5)',
  },
  '& .MuiStepIcon-root.Mui-active': {
    color: '#3b82f6',
  },
  '& .MuiStepIcon-root.Mui-completed': {
    color: '#22c55e',
  },
}));

const phases: { key: ImplementationPhase; label: string }[] = [
  { key: 'initiation', label: 'Initiation' },
  { key: 'planning', label: 'Planning' },
  { key: 'deployment', label: 'Deployment' },
  { key: 'monitoring', label: 'Monitoring' },
  { key: 'evaluation', label: 'Evaluation' },
  { key: 'completion', label: 'Completion' }
];

export function ImplementationPage() {
  const { isDarkMode } = useTheme();
  const [implementations, setImplementations] = useState<PolicyImplementation[]>([]);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedImpl, setSelectedImpl] = useState<PolicyImplementation | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [performanceOpen, setPerformanceOpen] = useState(false);
  const [aiInsightsOpen, setAIInsightsOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'info'>('success');
  const [addObservationOpen, setAddObservationOpen] = useState(false);
  const [observationForm, setObservationForm] = useState({
    observationType: 'monitoring' as FieldObservation['observationType'],
    location: '',
    description: '',
    severity: 'minor' as FieldObservation['severity'],
    observedBy: 'Field Officer'
  });
  
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const allPolicies = getSavedPolicies();
    const activePolicies = allPolicies.filter(p => p.status === 'active' || p.status === 'completed');

    let impls = getImplementations();
    
    
    activePolicies.forEach(policy => {
      const existingImpl = impls.find(i => i.policyId === policy.id);
      if (!existingImpl) {
        const newImpl = initializeImplementation(policy);
        saveImplementation(newImpl);
        impls.push(newImpl);
      }
    });
    
    setImplementations(impls);
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleMilestoneComplete = (milestoneId: string) => {
    if (!selectedImpl) return;
    
    const updated = updateMilestoneStatus(selectedImpl.id, milestoneId, 'completed', new Date());
    if (updated) {
      loadData();
      setSelectedImpl(updated);
      showSnackbar('Milestone marked as completed!');
    }
  };

  const handleSimulateProgress = (implementationId: string) => {
    const updated = simulateProgress(implementationId, 30);
    if (updated) {
      loadData();
      showSnackbar('Progress simulated for 30 days', 'info');
    }
  };

  const handleAddObservation = () => {
    if (!selectedImpl) return;
    
    const observation: Omit<FieldObservation, 'id'> = {
      implementationId: selectedImpl.id,
      observationType: observationForm.observationType,
      observedDate: new Date(),
      location: observationForm.location,
      observedBy: observationForm.observedBy,
      description: observationForm.description,
      evidenceType: 'measurement',
      severity: observationForm.severity,
      status: 'open',
      impactOnPolicy: 'Under assessment',
      followUpRequired: observationForm.severity === 'major' || observationForm.severity === 'critical'
    };
    
    addFieldObservation(observation);
    setAddObservationOpen(false);
    setObservationForm({
      observationType: 'monitoring',
      location: '',
      description: '',
      severity: 'minor',
      observedBy: 'Field Officer'
    });
    loadData();
    showSnackbar('Field observation added successfully!');
  };

  const handleAIAnalysis = async (implementation: PolicyImplementation) => {
    setIsAnalyzing(true);
    setSelectedImpl(implementation);
    
    try {
      
      const [perfInsight, complianceInsight, impactInsight, riskInsight] = await Promise.all([
        analyzeImplementationPerformance(implementation),
        analyzeComplianceStatus(implementation, getObservations(implementation.id)),
        generateImpactAssessment(implementation, getReviews(implementation.id)),
        identifyRisks(implementation)
      ]);

      
      const updatedImpl = {
        ...implementation,
        aiInsights: [perfInsight, complianceInsight, impactInsight, riskInsight],
        lastAIAnalysisDate: new Date()
      };

      saveImplementation(updatedImpl);
      
      
      const updatedImpls = getImplementations();
      setImplementations(updatedImpls);
      setSelectedImpl(updatedImpl);
      setAIInsightsOpen(true);
    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getPhaseIndex = (phase: ImplementationPhase): number => {
    return phases.findIndex(p => p.key === phase);
  };

  const getComplianceColor = (score: number) => {
    if (score >= 85) return '#22c55e';
    if (score >= 70) return '#eab308';
    return '#ef4444';
  };

  const getTrendIcon = (trend: PerformanceIndicator['trend']) => {
    if (trend === 'improving') return <TrendingUp sx={{ fontSize: 16, color: '#22c55e' }} />;
    if (trend === 'declining') return <TrendingDown sx={{ fontSize: 16, color: '#ef4444' }} />;
    return <div style={{ width: 16, height: 2, background: '#eab308', margin: '7px 0' }} />;
  };

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'critical': return '#dc2626';
      case 'high': return '#ef4444';
      case 'medium': return '#eab308';
      default: return '#22c55e';
    }
  };

  const stats = {
    total: implementations.length,
    inProgress: implementations.filter(i => ['planning', 'deployment', 'monitoring'].includes(i.currentPhase)).length,
    completed: implementations.filter(i => i.currentPhase === 'completion').length,
    avgProgress: implementations.length > 0 
      ? implementations.reduce((sum, i) => sum + i.overallProgress, 0) / implementations.length
      : 0,
    avgCompliance: implementations.length > 0
      ? implementations.reduce((sum, i) => sum + i.complianceScore, 0) / implementations.length
      : 0,
    needsIntervention: implementations.filter(i => i.requiresIntervention).length,
  };

  const filteredImpls = selectedTab === 0 ? implementations :
                        selectedTab === 1 ? implementations.filter(i => i.currentPhase === 'planning') :
                        selectedTab === 2 ? implementations.filter(i => i.currentPhase === 'deployment') :
                        selectedTab === 3 ? implementations.filter(i => i.currentPhase === 'monitoring') :
                        implementations.filter(i => ['evaluation', 'completion'].includes(i.currentPhase));

  return (
    <PageContainer darkMode={isDarkMode}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Assignment sx={{ fontSize: 40, color: '#3b82f6' }} />
            <Typography 
              variant="h3" 
              fontWeight="800" 
              sx={{ 
                background: 'linear-gradient(135deg, #3b82f6 0%, #10b981 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Policy Implementation Monitoring
            </Typography>
          </Box>
          <Typography variant="body1" color={isDarkMode ? '#94a3b8' : '#64748b'}>
            Government-standard tracking, review, and observation system powered by AI
          </Typography>
        </Box>
      </motion.div>

      {}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' }, gap: 3, mb: 4 }}>
        <GlassCard darkMode={isDarkMode} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Assessment sx={{ fontSize: 32, color: '#3b82f6' }} />
            <Typography color={isDarkMode ? '#94a3b8' : '#64748b'} variant="caption" fontWeight="600">Total Policies</Typography>
            <Typography variant="h4" fontWeight="800" color={isDarkMode ? '#f8fafc' : '#1e293b'}>{stats.total}</Typography>
          </Box>
        </GlassCard>

        <GlassCard darkMode={isDarkMode} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <PlayArrow sx={{ fontSize: 32, color: '#eab308' }} />
            <Typography color={isDarkMode ? '#94a3b8' : '#64748b'} variant="caption" fontWeight="600">In Progress</Typography>
            <Typography variant="h4" fontWeight="800" color="#eab308">{stats.inProgress}</Typography>
          </Box>
        </GlassCard>

        <GlassCard darkMode={isDarkMode} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <CheckCircle sx={{ fontSize: 32, color: '#22c55e' }} />
            <Typography color={isDarkMode ? '#94a3b8' : '#64748b'} variant="caption" fontWeight="600">Completed</Typography>
            <Typography variant="h4" fontWeight="800" color="#22c55e">{stats.completed}</Typography>
          </Box>
        </GlassCard>

        <GlassCard darkMode={isDarkMode} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Speed sx={{ fontSize: 32, color: '#a855f7' }} />
            <Typography color={isDarkMode ? '#94a3b8' : '#64748b'} variant="caption" fontWeight="600">Avg Progress</Typography>
            <Typography variant="h4" fontWeight="800" color={isDarkMode ? '#f8fafc' : '#1e293b'}>{stats.avgProgress.toFixed(0)}%</Typography>
          </Box>
        </GlassCard>

        <GlassCard darkMode={isDarkMode} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <CheckCircleOutline sx={{ fontSize: 32, color: getComplianceColor(stats.avgCompliance) }} />
            <Typography color={isDarkMode ? '#94a3b8' : '#64748b'} variant="caption" fontWeight="600">Avg Compliance</Typography>
            <Typography variant="h4" fontWeight="800" color={getComplianceColor(stats.avgCompliance)}>{stats.avgCompliance.toFixed(0)}%</Typography>
          </Box>
        </GlassCard>

        <GlassCard darkMode={isDarkMode} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Badge badgeContent={stats.needsIntervention} color="error">
              <Warning sx={{ fontSize: 32, color: '#ef4444' }} />
            </Badge>
            <Typography color={isDarkMode ? '#94a3b8' : '#64748b'} variant="caption" fontWeight="600">Needs Action</Typography>
            <Typography variant="h4" fontWeight="800" color="#ef4444">{stats.needsIntervention}</Typography>
          </Box>
        </GlassCard>
      </Box>

      {}
      <GlassCard darkMode={isDarkMode} sx={{ mb: 3 }}>
        <Tabs 
          value={selectedTab} 
          onChange={(_, newValue) => setSelectedTab(newValue)}
          sx={{
            '& .MuiTab-root': { color: isDarkMode ? '#94a3b8' : '#64748b', fontWeight: 600, textTransform: 'none' },
            '& .Mui-selected': { color: '#3b82f6 !important' },
            '& .MuiTabs-indicator': { backgroundColor: '#3b82f6', height: 3 }
          }}
        >
          <Tab label="All Implementations" />
          <Tab label="Planning Phase" />
          <Tab label="Deployment Phase" />
          <Tab label="Active Monitoring" />
          <Tab label="Evaluation & Completion" />
        </Tabs>
      </GlassCard>

      {}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' }, gap: 3 }}>
        <AnimatePresence mode="wait">
          {filteredImpls.map((impl, index) => (
            <motion.div
              key={impl.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
            >
              <GlassCard darkMode={isDarkMode}>
                {}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight="700" color={isDarkMode ? '#f8fafc' : '#1e293b'} sx={{ mb: 0.5 }}>
                      {impl.policyTitle}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <LocationOn sx={{ fontSize: 14, color: isDarkMode ? '#64748b' : '#94a3b8' }} />
                      <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>{impl.station}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                      <Chip
                        label={impl.currentPhase.toUpperCase()}
                        size="small"
                        sx={{
                          bgcolor: impl.currentPhase === 'completion' ? 'rgba(34, 197, 94, 0.15)' :
                                  impl.currentPhase === 'monitoring' ? 'rgba(168, 85, 247, 0.15)' :
                                  impl.currentPhase === 'deployment' ? 'rgba(251, 146, 60, 0.15)' :
                                  impl.currentPhase === 'planning' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(148, 163, 184, 0.15)',
                          color: impl.currentPhase === 'completion' ? '#22c55e' :
                                impl.currentPhase === 'monitoring' ? '#a855f7' :
                                impl.currentPhase === 'deployment' ? '#fb923c' :
                                impl.currentPhase === 'planning' ? '#3b82f6' : '#94a3b8',
                          fontWeight: 700
                        }}
                      />
                      {impl.currentPhase === 'planning' && (
                        <Chip
                          label="PREPARING"
                          size="small"
                          sx={{ bgcolor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', fontSize: '9px', height: '20px' }}
                        />
                      )}
                      {impl.currentPhase === 'deployment' && (
                        <Chip
                          label="ACTIVE ROLLOUT"
                          size="small"
                          sx={{ bgcolor: 'rgba(251, 146, 60, 0.1)', color: '#fb923c', fontSize: '9px', height: '20px' }}
                        />
                      )}
                    </Box>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={() => {
                      setSelectedImpl(impl);
                      setDetailsOpen(true);
                    }}
                    sx={{ color: isDarkMode ? '#94a3b8' : '#64748b' }}
                  >
                    <Visibility />
                  </IconButton>
                </Box>

                <Divider sx={{ my: 2, borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }} />

                {}
                <StepperContainer darkMode={isDarkMode} sx={{ mb: 3 }}>
                  <Stepper activeStep={getPhaseIndex(impl.currentPhase)} alternativeLabel>
                    {phases.slice(0, -2).map((phase) => (
                      <Step key={phase.key}>
                        <StepLabel>{phase.label}</StepLabel>
                      </Step>
                    ))}
                  </Stepper>
                </StepperContainer>

                {}
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" fontWeight="600" color={isDarkMode ? '#f8fafc' : '#1e293b'}>
                      Overall Progress
                    </Typography>
                    <Typography variant="body2" fontWeight="700" color="#3b82f6">{impl.overallProgress}%</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={impl.overallProgress}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: isDarkMode ? 'rgba(148, 163, 184, 0.2)' : 'rgba(148, 163, 184, 0.1)',
                      '& .MuiLinearProgress-bar': { 
                        background: 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)', 
                        borderRadius: 4 
                      }
                    }}
                  />
                </Box>

                {}
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5, mb: 3 }}>
                  <Box sx={{ 
                    p: 1.5, 
                    borderRadius: 2, 
                    bgcolor: isDarkMode ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.08)',
                    border: `1px solid rgba(239, 68, 68, 0.3)`
                  }}>
                    <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>Baseline AQI</Typography>
                    <Typography variant="h6" fontWeight="700" color="#ef4444">{impl.environmentalImpact.baselineAQI}</Typography>
                  </Box>

                  <Box sx={{ 
                    p: 1.5, 
                    borderRadius: 2, 
                    bgcolor: isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.08)',
                    border: `1px solid rgba(34, 197, 94, 0.3)`
                  }}>
                    <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>Current AQI</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Typography variant="h6" fontWeight="700" color="#22c55e">{impl.environmentalImpact.currentAQI}</Typography>
                      {impl.environmentalImpact.currentAQI < impl.environmentalImpact.baselineAQI && (
                        <TrendingDown sx={{ fontSize: 18, color: '#22c55e' }} />
                      )}
                    </Box>
                  </Box>

                  <Box sx={{ 
                    p: 1.5, 
                    borderRadius: 2, 
                    bgcolor: isDarkMode ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.08)',
                    border: `1px solid rgba(59, 130, 246, 0.3)`
                  }}>
                    <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>Target AQI</Typography>
                    <Typography variant="h6" fontWeight="700" color="#3b82f6">{impl.environmentalImpact.targetAQI}</Typography>
                  </Box>

                  <Box sx={{ 
                    p: 1.5, 
                    borderRadius: 2, 
                    bgcolor: isDarkMode ? `rgba(${getComplianceColor(impl.complianceScore).replace('#', '')}, 0.1)` : 
                                          `rgba(${getComplianceColor(impl.complianceScore).replace('#', '')}, 0.08)`,
                    border: `1px solid ${getComplianceColor(impl.complianceScore)}40`
                  }}>
                    <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>Compliance</Typography>
                    <Typography variant="h6" fontWeight="700" color={getComplianceColor(impl.complianceScore)}>
                      {impl.complianceScore}%
                    </Typography>
                  </Box>
                </Box>

                {}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  <Chip
                    icon={impl.isOnTrack ? <CheckCircle /> : <Warning />}
                    label={impl.isOnTrack ? 'On Track' : 'Behind Schedule'}
                    size="small"
                    sx={{
                      bgcolor: impl.isOnTrack ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color: impl.isOnTrack ? '#22c55e' : '#ef4444',
                      fontWeight: 700,
                      fontSize: '11px'
                    }}
                  />
                  {impl.hasBlockers && (
                    <Chip
                      icon={<ReportProblem />}
                      label="Has Blockers"
                      size="small"
                      sx={{ bgcolor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', fontWeight: 700, fontSize: '11px' }}
                    />
                  )}
                  {impl.requiresIntervention && (
                    <Chip
                      icon={<Flag />}
                      label="Intervention Required"
                      size="small"
                      sx={{ bgcolor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', fontWeight: 700, fontSize: '11px' }}
                    />
                  )}
                </Box>

                {}
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<BarChart />}
                    onClick={() => {
                      setSelectedImpl(impl);
                      setPerformanceOpen(true);
                    }}
                    sx={{
                      borderRadius: '8px',
                      textTransform: 'none',
                      fontSize: '11px',
                      borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)',
                      color: '#3b82f6',
                      '&:hover': {
                        borderColor: '#3b82f6',
                        bgcolor: 'rgba(59, 130, 246, 0.1)'
                      }
                    }}
                  >
                    Performance
                  </Button>
                  
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={isAnalyzing && selectedImpl?.id === impl.id ? <Sync className="spin" /> : <Psychology />}
                    onClick={() => handleAIAnalysis(impl)}
                    disabled={isAnalyzing && selectedImpl?.id === impl.id}
                    sx={{
                      borderRadius: '8px',
                      textTransform: 'none',
                      fontSize: '11px',
                      borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)',
                      color: '#a855f7',
                      '&:hover': {
                        borderColor: '#a855f7',
                        bgcolor: 'rgba(168, 85, 247, 0.1)'
                      },
                      '& .spin': {
                        animation: 'spin 1s linear infinite',
                      },
                      '@keyframes spin': {
                        '0%': { transform: 'rotate(0deg)' },
                        '100%': { transform: 'rotate(360deg)' }
                      }
                    }}
                  >
                    {isAnalyzing && selectedImpl?.id === impl.id ? 'Analyzing...' : 'AI Analyze'}
                  </Button>
                  
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Timeline />}
                    onClick={() => {
                      setSelectedImpl(impl);
                      setDetailsOpen(true);
                    }}
                    sx={{
                      borderRadius: '8px',
                      textTransform: 'none',
                      fontSize: '11px',
                      borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)',
                      color: '#10b981',
                      '&:hover': {
                        borderColor: '#10b981',
                        bgcolor: 'rgba(16, 185, 129, 0.1)'
                      }
                    }}
                  >
                    Timeline
                  </Button>
                </Box>

                {}
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, mt: 1 }}>
                  {impl.currentPhase === 'planning' && (
                    <>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<Assignment />}
                        onClick={() => {
                          setSelectedImpl(impl);
                          setDetailsOpen(true);
                        }}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontSize: '11px',
                          background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #2563eb, #1d4ed8)'
                          }
                        }}
                      >
                        View Plan
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<FastForward />}
                        onClick={() => handleSimulateProgress(impl.id)}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontSize: '11px',
                          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #d97706, #b45309)'
                          }
                        }}
                      >
                        Start Deployment
                      </Button>
                    </>
                  )}
                  {impl.currentPhase === 'deployment' && (
                    <>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => {
                          setSelectedImpl(impl);
                          setAddObservationOpen(true);
                        }}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontSize: '11px',
                          background: 'linear-gradient(135deg, #06b6d4, #0891b2)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #0891b2, #0e7490)'
                          }
                        }}
                      >
                        Add Observation
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<Speed />}
                        onClick={() => {
                          setSelectedImpl(impl);
                          setPerformanceOpen(true);
                        }}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontSize: '11px',
                          background: 'linear-gradient(135deg, #fb923c, #f97316)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #f97316, #ea580c)'
                          }
                        }}
                      >
                        Track Progress
                      </Button>
                    </>
                  )}
                  {(impl.currentPhase !== 'planning' && impl.currentPhase !== 'deployment') && (
                    <>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<FastForward />}
                        onClick={() => handleSimulateProgress(impl.id)}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontSize: '11px',
                          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #d97706, #b45309)'
                          }
                        }}
                      >
                        Simulate 30 Days
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => {
                          setSelectedImpl(impl);
                          setAddObservationOpen(true);
                        }}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontSize: '11px',
                          background: 'linear-gradient(135deg, #06b6d4, #0891b2)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #0891b2, #0e7490)'
                          }
                        }}
                      >
                        Add Observation
                      </Button>
                    </>
                  )}
                </Box>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </Box>

      {filteredImpls.length === 0 && (
        <GlassCard darkMode={isDarkMode} sx={{ textAlign: 'center', py: 6 }}>
          <Assessment sx={{ fontSize: 64, color: isDarkMode ? '#475569' : '#cbd5e1', mb: 2 }} />
          <Typography variant="h6" color={isDarkMode ? '#94a3b8' : '#64748b'} sx={{ mb: 1 }}>
            No implementations found
          </Typography>
          <Typography variant="body2" color={isDarkMode ? '#64748b' : '#94a3b8'}>
            Create and activate policies in the Policy Dashboard to begin implementation
          </Typography>
        </GlassCard>
      )}

      {}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: isDarkMode 
              ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.98) 0%, rgba(51, 65, 85, 0.95) 100%)'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)'
          }
        }}
      >
        {selectedImpl && (
          <>
            <DialogTitle sx={{ color: isDarkMode ? '#f8fafc' : '#1e293b', borderBottom: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Timeline sx={{ color: '#10b981' }} />
                <Box>
                  <Typography variant="h6" fontWeight="700">Implementation Timeline</Typography>
                  <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>{selectedImpl.policyTitle}</Typography>
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent sx={{ mt: 2 }}>
              <Alert severity="info" sx={{ mb: 3 }}>
                <AlertTitle>Project Manager: {selectedImpl.projectManager}</AlertTitle>
                Lead Department: {selectedImpl.leadDepartment}
              </Alert>

              <Typography variant="subtitle2" fontWeight="600" color={isDarkMode ? '#f8fafc' : '#1e293b'} sx={{ mb: 2 }}>
                Implementation Milestones
              </Typography>
              
              <List>
                {selectedImpl.milestones.map((milestone) => (
                  <ListItem
                    key={milestone.id}
                    sx={{
                      mb: 2,
                      borderRadius: '8px',
                      bgcolor: isDarkMode ? 'rgba(30, 41, 59, 0.5)' : 'rgba(248, 250, 252, 0.8)',
                      border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`
                    }}
                  >
                    <ListItemIcon>
                      {milestone.status === 'completed' ? (
                        <CheckCircle sx={{ color: '#22c55e' }} />
                      ) : milestone.status === 'in-progress' ? (
                        <PlayArrow sx={{ color: '#eab308' }} />
                      ) : milestone.status === 'delayed' ? (
                        <Warning sx={{ color: '#ef4444' }} />
                      ) : milestone.status === 'blocked' ? (
                        <ReportProblem sx={{ color: '#ef4444' }} />
                      ) : (
                        <Schedule sx={{ color: isDarkMode ? '#64748b' : '#94a3b8' }} />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={milestone.title}
                      secondary={
                        <>
                          <Typography variant="caption" component="div" color={isDarkMode ? '#94a3b8' : '#64748b'}>
                            {milestone.description}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                            <Chip
                              label={milestone.assignedDepartment}
                              size="small"
                              sx={{ bgcolor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', fontSize: '10px' }}
                            />
                            <Chip
                              label={`Due: ${milestone.dueDate.toLocaleDateString()}`}
                              size="small"
                              icon={<AccessTime sx={{ fontSize: 14 }} />}
                              sx={{ bgcolor: 'rgba(168, 85, 247, 0.15)', color: '#a855f7', fontSize: '10px' }}
                            />
                            <Chip
                              label={milestone.status.toUpperCase()}
                              size="small"
                              sx={{
                                bgcolor: milestone.status === 'completed' ? 'rgba(34, 197, 94, 0.15)' :
                                        milestone.status === 'in-progress' ? 'rgba(234, 179, 8, 0.15)' :
                                        milestone.status === 'delayed' || milestone.status === 'blocked' ? 'rgba(239, 68, 68, 0.15)' :
                                        'rgba(148, 163, 184, 0.15)',
                                color: milestone.status === 'completed' ? '#22c55e' :
                                      milestone.status === 'in-progress' ? '#eab308' :
                                      milestone.status === 'delayed' || milestone.status === 'blocked' ? '#ef4444' : '#94a3b8',
                                fontSize: '10px',
                                fontWeight: 700
                              }}
                            />
                          </Box>
                        </>
                      }
                    />
                    {milestone.status !== 'completed' && (
                      <IconButton
                        size="small"
                        onClick={() => handleMilestoneComplete(milestone.id)}
                        sx={{
                          ml: 1,
                          color: '#22c55e',
                          '&:hover': { bgcolor: 'rgba(34, 197, 94, 0.1)' }
                        }}
                      >
                        <CheckCircleOutline />
                      </IconButton>
                    )}
                  </ListItem>
                ))}
              </List>

              <Typography variant="subtitle2" fontWeight="600" color={isDarkMode ? '#f8fafc' : '#1e293b'} sx={{ mb: 1, mt: 3 }}>
                Stakeholder Engagement
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1 }}>
                {selectedImpl.stakeholders.slice(0, 4).map((stakeholder) => (
                  <Box
                    key={stakeholder.id}
                    sx={{
                      p: 1.5,
                      borderRadius: '8px',
                      bgcolor: isDarkMode ? 'rgba(30, 41, 59, 0.5)' : 'rgba(248, 250, 252, 0.8)',
                      border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`
                    }}
                  >
                    <Typography variant="caption" fontWeight="600" color={isDarkMode ? '#f8fafc' : '#1e293b'}>
                      {stakeholder.name}
                    </Typography>
                    <Typography variant="caption" display="block" color={isDarkMode ? '#94a3b8' : '#64748b'}>
                      {stakeholder.role}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={stakeholder.engagementLevel === 'high' ? 90 : stakeholder.engagementLevel === 'medium' ? 60 : 30}
                      sx={{
                        mt: 1,
                        height: 4,
                        borderRadius: 2,
                        bgcolor: isDarkMode ? 'rgba(148, 163, 184, 0.2)' : 'rgba(148, 163, 184, 0.1)',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: stakeholder.engagementLevel === 'high' ? '#22c55e' :
                                  stakeholder.engagementLevel === 'medium' ? '#eab308' : '#ef4444',
                          borderRadius: 2
                        }
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </DialogContent>
            <DialogActions sx={{ borderTop: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)', p: 2 }}>
              <Button onClick={() => setDetailsOpen(false)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {}
      <Dialog
        open={performanceOpen}
        onClose={() => setPerformanceOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: isDarkMode 
              ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.98) 0%, rgba(51, 65, 85, 0.95) 100%)'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)'
          }
        }}
      >
        {selectedImpl && (
          <>
            <DialogTitle sx={{ color: isDarkMode ? '#f8fafc' : '#1e293b', borderBottom: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BarChart sx={{ color: '#3b82f6' }} />
                <Box>
                  <Typography variant="h6" fontWeight="700">Performance Indicators</Typography>
                  <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>{selectedImpl.policyTitle}</Typography>
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {selectedImpl.performanceIndicators.map((indicator) => {
                  const achievement = (indicator.currentValue / indicator.targetValue) * 100;
                  const isCompliant = indicator.currentValue >= indicator.complianceThreshold;
                  
                  return (
                    <Box
                      key={indicator.id}
                      sx={{
                        p: 2,
                        borderRadius: '12px',
                        bgcolor: isDarkMode ? 'rgba(30, 41, 59, 0.5)' : 'rgba(248, 250, 252, 0.8)',
                        border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle2" fontWeight="700" color={isDarkMode ? '#f8fafc' : '#1e293b'}>
                            {indicator.name}
                          </Typography>
                          <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>
                            {indicator.description}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          {getTrendIcon(indicator.trend)}
                          <Chip
                            label={indicator.trend.toUpperCase()}
                            size="small"
                            sx={{
                              bgcolor: indicator.trend === 'improving' ? 'rgba(34, 197, 94, 0.15)' :
                                      indicator.trend === 'declining' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                              color: indicator.trend === 'improving' ? '#22c55e' :
                                    indicator.trend === 'declining' ? '#ef4444' : '#eab308',
                              fontWeight: 700,
                              fontSize: '10px'
                            }}
                          />
                        </Box>
                      </Box>

                      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mb: 2 }}>
                        <Box>
                          <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>Current</Typography>
                          <Typography variant="h6" fontWeight="700" color={isDarkMode ? '#f8fafc' : '#1e293b'}>
                            {indicator.currentValue} {indicator.unit}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>Target</Typography>
                          <Typography variant="h6" fontWeight="700" color="#3b82f6">
                            {indicator.targetValue} {indicator.unit}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>Achievement</Typography>
                          <Typography variant="h6" fontWeight="700" color={achievement >= 90 ? '#22c55e' : achievement >= 70 ? '#eab308' : '#ef4444'}>
                            {achievement.toFixed(0)}%
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip
                          label={`${indicator.measurementFrequency.toUpperCase()} Updates`}
                          size="small"
                          sx={{ bgcolor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', fontSize: '10px' }}
                        />
                        <Chip
                          label={`Source: ${indicator.dataSource}`}
                          size="small"
                          sx={{ bgcolor: 'rgba(168, 85, 247, 0.15)', color: '#a855f7', fontSize: '10px' }}
                        />
                        <Chip
                          label={isCompliant ? 'COMPLIANT' : 'NON-COMPLIANT'}
                          size="small"
                          sx={{
                            bgcolor: isCompliant ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: isCompliant ? '#22c55e' : '#ef4444',
                            fontSize: '10px',
                            fontWeight: 700
                          }}
                        />
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </DialogContent>
            <DialogActions sx={{ borderTop: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)', p: 2 }}>
              <Button onClick={() => setPerformanceOpen(false)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {}
      <Dialog
        open={aiInsightsOpen}
        onClose={() => setAIInsightsOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            background: isDarkMode 
              ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.98) 0%, rgba(51, 65, 85, 0.95) 100%)'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)'
          }
        }}
      >
        {selectedImpl && (
          <>
            <DialogTitle sx={{ color: isDarkMode ? '#f8fafc' : '#1e293b', borderBottom: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Psychology sx={{ color: '#a855f7' }} />
                <Box>
                  <Typography variant="h6" fontWeight="700">AI-Powered Analysis</Typography>
                  <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>
                    {selectedImpl.policyTitle} • Generated {selectedImpl.lastAIAnalysisDate?.toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent sx={{ mt: 2 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2 }}>
                {selectedImpl.aiInsights.map((insight) => (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: '12px',
                        bgcolor: isDarkMode ? 'rgba(30, 41, 59, 0.6)' : 'rgba(248, 250, 252, 0.9)',
                        border: `2px solid ${getPriorityColor(insight.priority)}40`,
                        position: 'relative',
                        overflow: 'hidden'
                      }}
                    >
                      {}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '4px',
                          height: '100%',
                          bgcolor: getPriorityColor(insight.priority)
                        }}
                      />

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Chip
                            label={insight.category.toUpperCase()}
                            size="small"
                            sx={{
                              bgcolor: insight.category === 'performance' ? 'rgba(59, 130, 246, 0.15)' :
                                      insight.category === 'compliance' ? 'rgba(34, 197, 94, 0.15)' :
                                      insight.category === 'impact' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: insight.category === 'performance' ? '#3b82f6' :
                                    insight.category === 'compliance' ? '#22c55e' :
                                    insight.category === 'impact' ? '#a855f7' : '#ef4444',
                              fontWeight: 700,
                              fontSize: '10px',
                              mb: 1
                            }}
                          />
                          <Typography variant="subtitle1" fontWeight="700" color={isDarkMode ? '#f8fafc' : '#1e293b'}>
                            {insight.title}
                          </Typography>
                        </Box>
                        <Chip
                          label={insight.priority.toUpperCase()}
                          size="small"
                          sx={{
                            bgcolor: `${getPriorityColor(insight.priority)}20`,
                            color: getPriorityColor(insight.priority),
                            fontWeight: 700,
                            fontSize: '10px'
                          }}
                        />
                      </Box>

                      <Typography variant="body2" color={isDarkMode ? '#cbd5e1' : '#475569'} sx={{ mb: 2, lineHeight: 1.6 }}>
                        {insight.analysis}
                      </Typography>

                      <Divider sx={{ my: 2, borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }} />

                      <Typography variant="caption" fontWeight="600" color={isDarkMode ? '#94a3b8' : '#64748b'} sx={{ display: 'block', mb: 1 }}>
                        Key Data Points:
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                        {insight.dataPoints.map((dp, idx) => (
                          <Chip
                            key={idx}
                            label={`${dp.metric}: ${dp.value}`}
                            size="small"
                            sx={{
                              bgcolor: isDarkMode ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)',
                              color: '#3b82f6',
                              fontSize: '11px'
                            }}
                          />
                        ))}
                      </Box>

                      <Typography variant="caption" fontWeight="600" color={isDarkMode ? '#94a3b8' : '#64748b'} sx={{ display: 'block', mb: 1 }}>
                        Recommendations:
                      </Typography>
                      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                        {insight.recommendations.map((rec, idx) => (
                          <li key={idx}>
                            <Typography variant="body2" color={isDarkMode ? '#cbd5e1' : '#475569'}>
                              {rec}
                            </Typography>
                          </li>
                        ))}
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                        <Star sx={{ fontSize: 16, color: '#eab308' }} />
                        <Typography variant="caption" color={isDarkMode ? '#94a3b8' : '#64748b'}>
                          Confidence: {insight.confidence}%
                        </Typography>
                      </Box>
                    </Box>
                  </motion.div>
                ))}
              </Box>

              {selectedImpl.aiInsights.length === 0 && (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Psychology sx={{ fontSize: 64, color: isDarkMode ? '#475569' : '#cbd5e1', mb: 2 }} />
                  <Typography variant="h6" color={isDarkMode ? '#94a3b8' : '#64748b'}>
                    No AI insights available
                  </Typography>
                  <Typography variant="body2" color={isDarkMode ? '#64748b' : '#94a3b8'}>
                    Click "AI Analyze" to generate comprehensive insights
                  </Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ borderTop: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)', p: 2 }}>
              <Button onClick={() => setAIInsightsOpen(false)}>Close</Button>
              <Button
                variant="contained"
                startIcon={<Sync />}
                onClick={() => {
                  setAIInsightsOpen(false);
                  handleAIAnalysis(selectedImpl);
                }}
                sx={{
                  background: 'linear-gradient(135deg, #a855f7, #9333ea)',
                  '&:hover': { background: 'linear-gradient(135deg, #9333ea, #7e22ce)' }
                }}
              >
                Refresh Analysis
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {}
      <Dialog
        open={addObservationOpen}
        onClose={() => setAddObservationOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: isDarkMode 
              ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.98) 0%, rgba(51, 65, 85, 0.95) 100%)'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)'
          }
        }}
      >
        <DialogTitle sx={{ color: isDarkMode ? '#f8fafc' : '#1e293b', borderBottom: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Add sx={{ color: '#06b6d4' }} />
            <Typography variant="h6" fontWeight="700">Add Field Observation</Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Observation Type</InputLabel>
              <Select
                value={observationForm.observationType}
                label="Observation Type"
                onChange={(e) => setObservationForm({...observationForm, observationType: e.target.value as FieldObservation['observationType']})}
                sx={{
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'
                  }
                }}
              >
                <MenuItem value="site-visit">Site Visit</MenuItem>
                <MenuItem value="survey">Survey</MenuItem>
                <MenuItem value="monitoring">Monitoring</MenuItem>
                <MenuItem value="complaint">Complaint</MenuItem>
                <MenuItem value="feedback">Feedback</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Location"
              value={observationForm.location}
              onChange={(e) => setObservationForm({...observationForm, location: e.target.value})}
              placeholder="Enter location"
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'
                  }
                }
              }}
            />
            
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Description"
              value={observationForm.description}
              onChange={(e) => setObservationForm({...observationForm, description: e.target.value})}
              placeholder="Describe the observation in detail..."
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'
                  }
                }
              }}
            />
            
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Severity</InputLabel>
                <Select
                  value={observationForm.severity}
                  label="Severity"
                  onChange={(e) => setObservationForm({...observationForm, severity: e.target.value as FieldObservation['severity']})}
                  sx={{
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'
                    }
                  }}
                >
                  <MenuItem value="info">Info</MenuItem>
                  <MenuItem value="minor">Minor</MenuItem>
                  <MenuItem value="moderate">Moderate</MenuItem>
                  <MenuItem value="major">Major</MenuItem>
                  <MenuItem value="critical">Critical</MenuItem>
                </Select>
              </FormControl>
              
              <TextField
                fullWidth
                label="Observed By"
                value={observationForm.observedBy}
                onChange={(e) => setObservationForm({...observationForm, observedBy: e.target.value})}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'
                    }
                  }
                }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ borderTop: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)', p: 2 }}>
          <Button onClick={() => setAddObservationOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAddObservation}
            disabled={!observationForm.location || !observationForm.description}
            sx={{
              background: 'linear-gradient(135deg, #06b6d4, #0891b2)',
              '&:hover': { background: 'linear-gradient(135deg, #0891b2, #0e7490)' }
            }}
          >
            Add Observation
          </Button>
        </DialogActions>
      </Dialog>

      {}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <MuiAlert
          elevation={6}
          variant="filled"
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </MuiAlert>
      </Snackbar>
    </PageContainer>
  );
}
