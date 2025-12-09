import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Typography,
  Paper,
  Chip,
  IconButton,
  Button,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider
} from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  MoreVert,
  TrendingDown,
  CheckCircle,
  Schedule,
  Archive,
  Delete,
  Visibility,
  Edit,
  FileDownload,
  FileUpload,
  CloudQueue,
  LocationOn,
  Close,
  AccessTime,
  People,
  TrendingUp,
  CurrencyRupee
} from '@mui/icons-material';
import {
  getSavedPolicies,
  getPolicyStatistics,
  updatePolicyStatus,
  deletePolicy,
  downloadPoliciesAsFile,
  importPoliciesFromFile,
  SavedPolicyMetadata,
  PolicyStatistics
} from '@/services/policyStorage';
import { generatePolicyPDF } from '@/services/policyPDF';

const GlassCard = styled(Paper)(({ theme }) => ({
  background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(51, 65, 85, 0.8) 100%)',
  backdropFilter: 'blur(20px)',
  borderRadius: '16px',
  boxShadow: '0 8px 40px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
  padding: theme.spacing(3),
  border: '1px solid rgba(255, 255, 255, 0.08)',
  color: '#f8fafc',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '2px',
    background: 'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.5), transparent)',
    opacity: 0,
    transition: 'opacity 0.3s',
  },
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: '0 12px 48px rgba(59, 130, 246, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(59, 130, 246, 0.4)',
    '&::before': {
      opacity: 1,
    }
  }
}));

const StatCard = styled(GlassCard)(() => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(51, 65, 85, 0.9) 100%)',
}));

export function SavedPoliciesView() {
  const [policies, setPolicies] = useState<SavedPolicyMetadata[]>([]);
  const [stats, setStats] = useState<PolicyStatistics | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'draft' | 'active' | 'completed' | 'archived'>('all');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<SavedPolicyMetadata | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load policies on mount and when filter changes
  useEffect(() => {
    loadPolicies();
  }, [selectedFilter]);

  // Also reload when component becomes visible (useful after navigation)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadPolicies();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const loadPolicies = () => {
    console.log('Loading policies with filter:', selectedFilter);
    const allPolicies = getSavedPolicies();
    console.log('All policies loaded:', allPolicies.length);
    
    const filteredPolicies = selectedFilter === 'all' 
      ? allPolicies 
      : allPolicies.filter(p => p.status === selectedFilter);
    
    console.log('Filtered policies:', filteredPolicies.length);
    setPolicies(filteredPolicies);
    setStats(getPolicyStatistics());
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, policyId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedPolicyId(policyId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedPolicyId(null);
  };

  const handleStatusChange = (status: 'draft' | 'active' | 'completed' | 'archived') => {
    if (selectedPolicyId) {
      updatePolicyStatus(selectedPolicyId, status);
      loadPolicies();
      handleMenuClose();
    }
  };

  const handleDelete = () => {
    if (selectedPolicyId && confirm('Are you sure you want to delete this policy?')) {
      deletePolicy(selectedPolicyId);
      loadPolicies();
      handleMenuClose();
    }
  };

  const handleExport = () => {
    downloadPoliciesAsFile();
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        await importPoliciesFromFile(file);
        loadPolicies(); // Refresh the UI
        alert('Policies imported successfully!');
      } catch (error) {
        console.error('Import failed:', error);
        alert('Failed to import policies. Please check the file format.');
      }
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleViewDetails = (policy: SavedPolicyMetadata) => {
    setSelectedPolicy(policy);
    setDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedPolicy(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'draft': return '#f59e0b';
      case 'completed': return '#3b82f6';
      case 'archived': return '#6b7280';
      default: return '#94a3b8';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle sx={{ fontSize: 16 }} />;
      case 'draft': return <Edit sx={{ fontSize: 16 }} />;
      case 'completed': return <CheckCircle sx={{ fontSize: 16 }} />;
      case 'archived': return <Archive sx={{ fontSize: 16 }} />;
      default: return <Schedule sx={{ fontSize: 16 }} />;
    }
  };

  if (!stats) return null;

  return (
    <Box>
      {/* Statistics Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 3, mb: 4 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatCard>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="#94a3b8" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '11px' }}>
                  Total Policies
                </Typography>
                <Box sx={{ 
                  width: 8, 
                  height: 8, 
                  borderRadius: '50%', 
                  bgcolor: '#10b981',
                  boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)'
                }} />
              </Box>
              <Typography variant="h2" fontWeight="800" color="#f8fafc" sx={{ 
                fontSize: '3rem',
                background: 'linear-gradient(135deg, #f8fafc 0%, #94a3b8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                {stats.total}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
              <Chip 
                label={`${stats.byStatus.active} Active`} 
                size="small" 
                sx={{ 
                  bgcolor: 'rgba(16, 185, 129, 0.2)', 
                  color: '#10b981', 
                  fontSize: '11px',
                  fontWeight: 600,
                  border: '1px solid rgba(16, 185, 129, 0.3)'
                }}
              />
              <Chip 
                label={`${stats.byStatus.draft} Draft`} 
                size="small" 
                sx={{ 
                  bgcolor: 'rgba(245, 158, 11, 0.2)', 
                  color: '#f59e0b', 
                  fontSize: '11px',
                  fontWeight: 600,
                  border: '1px solid rgba(245, 158, 11, 0.3)'
                }}
              />
            </Box>
          </StatCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <StatCard>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="#94a3b8" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '11px' }}>
                  Avg AQI Improvement
                </Typography>
                <TrendingDown sx={{ color: '#10b981', fontSize: 20 }} />
              </Box>
              <Typography variant="h2" fontWeight="800" sx={{ 
                fontSize: '3rem',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                {Math.round(stats.averageAQIImprovement)}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ 
              color: '#64b5f6', 
              mt: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              fontWeight: 600
            }}>
              <CheckCircle sx={{ fontSize: 14 }} />
              Points reduction
            </Typography>
          </StatCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <StatCard>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="#94a3b8" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '11px' }}>
                  Population Impacted
                </Typography>
                <Box sx={{ 
                  width: 32, 
                  height: 32, 
                  borderRadius: '8px', 
                  bgcolor: 'rgba(59, 130, 246, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(59, 130, 246, 0.3)'
                }}>
                  <Visibility sx={{ color: '#3b82f6', fontSize: 18 }} />
                </Box>
              </Box>
              <Typography variant="h2" fontWeight="800" sx={{ 
                fontSize: '2.5rem',
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                {(stats.totalAffectedPopulation / 1000000).toFixed(1)}M
              </Typography>
            </Box>
            <Typography variant="caption" color="#94a3b8" sx={{ mt: 2, fontWeight: 500 }}>
              Across all policies
            </Typography>
          </StatCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <StatCard>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="#94a3b8" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '11px' }}>
                  Economic Impact
                </Typography>
                <Box sx={{ 
                  width: 32, 
                  height: 32, 
                  borderRadius: '8px', 
                  bgcolor: 'rgba(245, 158, 11, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(245, 158, 11, 0.3)'
                }}>
                  <Typography sx={{ color: '#f59e0b', fontSize: 16, fontWeight: 700 }}>₹</Typography>
                </Box>
              </Box>
              <Typography variant="h2" fontWeight="800" sx={{ 
                fontSize: '2.5rem',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                ₹{(stats.totalEconomicImpact / 10000000).toFixed(0)}Cr
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ 
              color: '#10b981', 
              mt: 2,
              fontWeight: 600
            }}>
              Total cost savings
            </Typography>
          </StatCard>
        </motion.div>
      </Box>

      {/* Filter Buttons */}
      <Box sx={{ display: 'flex', gap: 1, mb: 4, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {['all', 'active', 'draft', 'completed', 'archived'].map(filter => (
            <Button
              key={filter}
              onClick={() => setSelectedFilter(filter as any)}
              sx={{
                px: 3.5,
                py: 1.2,
                borderRadius: '12px',
                textTransform: 'capitalize',
                fontWeight: 600,
                fontSize: '14px',
                bgcolor: selectedFilter === filter 
                  ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                  : 'rgba(30, 41, 59, 0.8)',
                color: selectedFilter === filter ? '#ffffff' : '#94a3b8',
                border: selectedFilter === filter 
                  ? '2px solid rgba(59, 130, 246, 0.5)'
                  : '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: selectedFilter === filter 
                  ? '0 4px 16px rgba(59, 130, 246, 0.3)'
                  : 'none',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  bgcolor: selectedFilter === filter 
                    ? 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)'
                    : 'rgba(51, 65, 85, 0.9)',
                  borderColor: selectedFilter === filter 
                    ? 'rgba(59, 130, 246, 0.7)'
                    : 'rgba(255, 255, 255, 0.15)',
                  transform: 'translateY(-2px)',
                  boxShadow: selectedFilter === filter 
                    ? '0 6px 20px rgba(59, 130, 246, 0.4)'
                    : '0 4px 12px rgba(0, 0, 0, 0.2)',
                }
              }}
            >
              {filter}
              {filter !== 'all' && (
                <Chip 
                  label={stats.byStatus[filter as keyof typeof stats.byStatus]} 
                  size="small" 
                  sx={{ 
                    ml: 1.5, 
                    height: 22, 
                    fontSize: '11px',
                    fontWeight: 700,
                    bgcolor: selectedFilter === filter 
                      ? 'rgba(255, 255, 255, 0.2)'
                      : 'rgba(255, 255, 255, 0.1)',
                    color: selectedFilter === filter ? '#ffffff' : '#94a3b8',
                    border: selectedFilter === filter 
                      ? '1px solid rgba(255, 255, 255, 0.3)'
                      : '1px solid rgba(255, 255, 255, 0.05)'
                  }}
                />
              )}
            </Button>
          ))}
        </Box>

        {/* Export/Import Buttons */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            onClick={handleExport}
            startIcon={<FileDownload />}
            sx={{
              px: 4,
              py: 1.2,
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '14px',
              bgcolor: 'rgba(34, 197, 94, 0.15)',
              color: '#22c55e',
              border: '2px solid rgba(34, 197, 94, 0.3)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 4px 16px rgba(34, 197, 94, 0.2)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                bgcolor: 'rgba(34, 197, 94, 0.25)',
                borderColor: 'rgba(34, 197, 94, 0.5)',
                boxShadow: '0 6px 20px rgba(34, 197, 94, 0.3)',
                transform: 'translateY(-2px)',
              }
            }}
          >
            Export
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            accept=".json"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          <Button
            onClick={handleImport}
            startIcon={<FileUpload />}
            sx={{
              px: 4,
              py: 1.2,
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '14px',
              bgcolor: 'rgba(59, 130, 246, 0.15)',
              color: '#3b82f6',
              border: '2px solid rgba(59, 130, 246, 0.3)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 4px 16px rgba(59, 130, 246, 0.2)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                bgcolor: 'rgba(59, 130, 246, 0.25)',
                borderColor: 'rgba(59, 130, 246, 0.5)',
                boxShadow: '0 6px 20px rgba(59, 130, 246, 0.3)',
                transform: 'translateY(-2px)',
              }
            }}
          >
            Import
          </Button>
        </Box>
      </Box>

      {/* Policies Grid */}
      {policies.length === 0 ? (
        <GlassCard sx={{ 
          textAlign: 'center', 
          py: 10,
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(51, 65, 85, 0.9) 100%)',
        }}>
          <Box sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'rgba(59, 130, 246, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            border: '2px dashed rgba(59, 130, 246, 0.3)'
          }}>
            <CloudQueue sx={{ fontSize: 40, color: '#64b5f6' }} />
          </Box>
          <Typography variant="h5" fontWeight="700" color="#f8fafc" sx={{ mb: 2 }}>
            No policies found
          </Typography>
          <Typography variant="body1" color="#94a3b8" sx={{ maxWidth: 400, margin: '0 auto' }}>
            {selectedFilter === 'all' 
              ? 'Create your first policy using the AI-powered simulation system'
              : `No ${selectedFilter} policies available`
            }
          </Typography>
        </GlassCard>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }, gap: 3 }}>
          {policies.map((policy, index) => (
            <motion.div
              key={policy.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -8 }}
            >
                <GlassCard sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: `linear-gradient(90deg, ${getStatusColor(policy.status)}, transparent)`,
                    borderRadius: '16px 16px 0 0',
                  }
                }}>
                  {/* Header */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2.5 }}>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                        <Box sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '8px',
                          bgcolor: `${getStatusColor(policy.status)}20`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: `1px solid ${getStatusColor(policy.status)}40`
                        }}>
                          {getStatusIcon(policy.status)}
                        </Box>
                        <Chip
                          label={policy.status.toUpperCase()}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(policy.status)}25`,
                            color: getStatusColor(policy.status),
                            fontWeight: 700,
                            fontSize: '11px',
                            height: 24,
                            border: `1px solid ${getStatusColor(policy.status)}40`
                          }}
                        />
                      </Box>
                      <Typography variant="h6" fontWeight="700" color="#f8fafc" sx={{ 
                        mb: 0.5,
                        fontSize: '1.1rem',
                        lineHeight: 1.3
                      }}>
                        {policy.title}
                      </Typography>
                      <Typography variant="body2" color="#94a3b8" sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 0.5,
                        fontWeight: 500
                      }}>
                        <LocationOn sx={{ fontSize: 14 }} />
                        {policy.station}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, policy.id)}
                      sx={{ 
                        color: '#94a3b8',
                        '&:hover': {
                          bgcolor: 'rgba(255, 255, 255, 0.05)',
                          color: '#f8fafc'
                        }
                      }}
                    >
                      <MoreVert />
                    </IconButton>
                  </Box>

                  {/* Tags */}
                  <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 3 }}>
                    {policy.tags.slice(0, 3).map((tag, idx) => (
                      <Chip
                        key={idx}
                        label={tag}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(59, 130, 246, 0.15)',
                          color: '#64b5f6',
                          fontSize: '11px',
                          height: 24,
                          fontWeight: 600,
                          border: '1px solid rgba(59, 130, 246, 0.25)'
                        }}
                      />
                    ))}
                    {policy.tags.length > 3 && (
                      <Chip
                        label={`+${policy.tags.length - 3}`}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(148, 163, 184, 0.1)',
                          color: '#94a3b8',
                          fontSize: '10px',
                          height: 20
                        }}
                      />
                    )}
                  </Box>

                  {/* Metrics */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
                    <Box>
                      <Typography variant="caption" color="#94a3b8">
                        Current AQI
                      </Typography>
                      <Typography variant="h6" fontWeight="700" color="#f87171">
                        {policy.currentSituation.aqi}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="#94a3b8">
                        Target AQI
                      </Typography>
                      <Typography variant="h6" fontWeight="700" color="#10b981">
                        {policy.simulationResults.predictedAQI}
                      </Typography>
                    </Box>
                    <Box sx={{ gridColumn: '1 / -1' }}>
                      <Typography variant="caption" color="#94a3b8">
                        Expected Impact
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TrendingDown sx={{ fontSize: 16, color: '#10b981' }} />
                        <Typography variant="body2" fontWeight="700" color="#10b981">
                          {Math.abs(policy.simulationResults.aqiChange)} points
                          ({Math.abs(policy.simulationResults.aqiChangePercentage).toFixed(1)}%)
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  {/* Footer */}
                  <Box sx={{ pt: 2, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    <Typography variant="caption" color="#64748b">
                      Created: {new Date(policy.createdAt).toLocaleDateString()}
                    </Typography>
                    <Typography variant="caption" color="#64748b" sx={{ ml: 2 }}>
                      By: {policy.author}
                    </Typography>
                  </Box>

                  <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                    <Button
                      fullWidth
                      size="small"
                      startIcon={<Visibility />}
                      onClick={() => handleViewDetails(policy)}
                      sx={{
                        bgcolor: 'rgba(59, 130, 246, 0.15)',
                        color: '#64b5f6',
                        fontWeight: 600,
                        border: '1px solid rgba(59, 130, 246, 0.3)',
                        '&:hover': { 
                          bgcolor: 'rgba(59, 130, 246, 0.25)',
                          borderColor: 'rgba(59, 130, 246, 0.5)',
                          transform: 'translateY(-2px)',
                          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                        },
                        transition: 'all 0.2s'
                      }}
                    >
                      View Details
                    </Button>
                  </Box>
                </GlassCard>
              </motion.div>
          ))}
        </Box>
      )}

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            bgcolor: '#1e293b',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#f8fafc'
          }
        }}
      >
        <MenuItem onClick={() => handleStatusChange('active')} sx={{ color: '#f8fafc', '&:hover': { bgcolor: 'rgba(59, 130, 246, 0.1)' } }}>
          <CheckCircle sx={{ mr: 1, fontSize: 18 }} /> Activate
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('draft')} sx={{ color: '#f8fafc', '&:hover': { bgcolor: 'rgba(59, 130, 246, 0.1)' } }}>
          <Edit sx={{ mr: 1, fontSize: 18 }} /> Move to Draft
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('completed')} sx={{ color: '#f8fafc', '&:hover': { bgcolor: 'rgba(59, 130, 246, 0.1)' } }}>
          <CheckCircle sx={{ mr: 1, fontSize: 18 }} /> Mark Complete
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('archived')} sx={{ color: '#f8fafc', '&:hover': { bgcolor: 'rgba(59, 130, 246, 0.1)' } }}>
          <Archive sx={{ mr: 1, fontSize: 18 }} /> Archive
        </MenuItem>
        <Divider sx={{ my: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
        <MenuItem 
          onClick={() => {
            try {
              if (selectedPolicyId) {
                const policy = policies.find(p => p.id === selectedPolicyId);
                if (policy) {
                  console.log('Generating PDF for policy:', policy.title);
                  generatePolicyPDF(policy);
                  console.log('PDF generation completed');
                } else {
                  console.error('Policy not found for ID:', selectedPolicyId);
                }
              } else {
                console.error('No policy selected');
              }
            } catch (error) {
              console.error('Error generating PDF:', error);
              alert(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
            handleMenuClose();
          }} 
          sx={{ color: '#22c55e', '&:hover': { bgcolor: 'rgba(34, 197, 94, 0.1)' } }}
        >
          <FileDownload sx={{ mr: 1, fontSize: 18 }} /> Download as PDF
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: '#ef4444', '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)' } }}>
          <Delete sx={{ mr: 1, fontSize: 18 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Policy Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={handleCloseDetails}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#1e293b',
            backgroundImage: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            boxShadow: '0 24px 48px rgba(0, 0, 0, 0.5)',
          }
        }}
      >
        {selectedPolicy && (
          <>
            <DialogTitle sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start',
              pb: 2,
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                  <Chip
                    label={selectedPolicy.status.toUpperCase()}
                    size="small"
                    sx={{
                      bgcolor: `${getStatusColor(selectedPolicy.status)}25`,
                      color: getStatusColor(selectedPolicy.status),
                      fontWeight: 700,
                      fontSize: '11px',
                      border: `1px solid ${getStatusColor(selectedPolicy.status)}40`
                    }}
                  />
                </Box>
                <Typography variant="h5" fontWeight="700" color="#f8fafc">
                  {selectedPolicy.title}
                </Typography>
                <Typography variant="body2" color="#94a3b8" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                  <LocationOn sx={{ fontSize: 16 }} />
                  {selectedPolicy.station}
                </Typography>
              </Box>
              <IconButton onClick={handleCloseDetails} sx={{ color: '#94a3b8' }}>
                <Close />
              </IconButton>
            </DialogTitle>

            <DialogContent sx={{ py: 3 }}>
              {/* Current Situation */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" fontWeight="700" color="#f8fafc" sx={{ mb: 2 }}>
                  Current Situation
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
                  <Paper sx={{ 
                    p: 2, 
                    bgcolor: 'rgba(239, 68, 68, 0.1)', 
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '12px'
                  }}>
                    <Typography variant="caption" color="#94a3b8" sx={{ mb: 0.5, display: 'block' }}>
                      Current AQI
                    </Typography>
                    <Typography variant="h4" fontWeight="700" color="#ef4444">
                      {selectedPolicy.currentSituation.aqi}
                    </Typography>
                    <Typography variant="caption" color="#ef4444" fontWeight="600">
                      {selectedPolicy.currentSituation.severity}
                    </Typography>
                  </Paper>
                  <Paper sx={{ 
                    p: 2, 
                    bgcolor: 'rgba(16, 185, 129, 0.1)', 
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: '12px'
                  }}>
                    <Typography variant="caption" color="#94a3b8" sx={{ mb: 0.5, display: 'block' }}>
                      Target AQI
                    </Typography>
                    <Typography variant="h4" fontWeight="700" color="#10b981">
                      {selectedPolicy.simulationResults.predictedAQI}
                    </Typography>
                    <Typography variant="caption" color="#10b981" fontWeight="600">
                      {selectedPolicy.simulationResults.healthImpact.predictedRisk}
                    </Typography>
                  </Paper>
                </Box>
              </Box>

              <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

              {/* Expected Impact */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" fontWeight="700" color="#f8fafc" sx={{ mb: 2 }}>
                  Expected Impact
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 2 }}>
                  <Box sx={{ 
                    p: 2, 
                    bgcolor: 'rgba(30, 41, 59, 0.5)', 
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <TrendingDown sx={{ fontSize: 20, color: '#10b981' }} />
                      <Typography variant="caption" color="#94a3b8">
                        AQI Reduction
                      </Typography>
                    </Box>
                    <Typography variant="h6" fontWeight="700" color="#10b981">
                      {Math.abs(selectedPolicy.simulationResults.aqiChange)}
                    </Typography>
                    <Typography variant="caption" color="#64b5f6">
                      {Math.abs(selectedPolicy.simulationResults.aqiChangePercentage).toFixed(1)}% decrease
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    p: 2, 
                    bgcolor: 'rgba(30, 41, 59, 0.5)', 
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <People sx={{ fontSize: 20, color: '#3b82f6' }} />
                      <Typography variant="caption" color="#94a3b8">
                        People Protected
                      </Typography>
                    </Box>
                    <Typography variant="h6" fontWeight="700" color="#3b82f6">
                      {(selectedPolicy.simulationResults.healthImpact.affectedPopulation / 1000000).toFixed(1)}M
                    </Typography>
                    <Typography variant="caption" color="#64b5f6">
                      citizens
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    p: 2, 
                    bgcolor: 'rgba(30, 41, 59, 0.5)', 
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <CurrencyRupee sx={{ fontSize: 20, color: '#f59e0b' }} />
                      <Typography variant="caption" color="#94a3b8">
                        Cost Savings
                      </Typography>
                    </Box>
                    <Typography variant="h6" fontWeight="700" color="#f59e0b">
                      ₹{(selectedPolicy.simulationResults.economicImpact.totalCost / 10000000).toFixed(0)}Cr
                    </Typography>
                    <Typography variant="caption" color="#64b5f6">
                      annually
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    p: 2, 
                    bgcolor: 'rgba(30, 41, 59, 0.5)', 
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <AccessTime sx={{ fontSize: 20, color: '#8b5cf6' }} />
                      <Typography variant="caption" color="#94a3b8">
                        Created
                      </Typography>
                    </Box>
                    <Typography variant="body2" fontWeight="600" color="#f8fafc">
                      {new Date(selectedPolicy.createdAt).toLocaleDateString()}
                    </Typography>
                    <Typography variant="caption" color="#64b5f6">
                      {selectedPolicy.author}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

              {/* Primary Pollutants */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" fontWeight="700" color="#f8fafc" sx={{ mb: 2 }}>
                  Primary Pollutants
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {selectedPolicy.currentSituation.primaryPollutants.map((pollutant, idx) => (
                    <Chip
                      key={idx}
                      label={pollutant}
                      sx={{
                        bgcolor: 'rgba(239, 68, 68, 0.15)',
                        color: '#ef4444',
                        fontSize: '13px',
                        fontWeight: 600,
                        border: '1px solid rgba(239, 68, 68, 0.3)'
                      }}
                    />
                  ))}
                </Box>
              </Box>

              {/* Dominant Sources */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" fontWeight="700" color="#f8fafc" sx={{ mb: 2 }}>
                  Dominant Sources
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {selectedPolicy.currentSituation.dominantSources.map((source, idx) => (
                    <Chip
                      key={idx}
                      label={source}
                      sx={{
                        bgcolor: 'rgba(245, 158, 11, 0.15)',
                        color: '#f59e0b',
                        fontSize: '13px',
                        fontWeight: 600,
                        border: '1px solid rgba(245, 158, 11, 0.3)'
                      }}
                    />
                  ))}
                </Box>
              </Box>

              {/* Tags */}
              <Box>
                <Typography variant="h6" fontWeight="700" color="#f8fafc" sx={{ mb: 2 }}>
                  Policy Tags
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {selectedPolicy.tags.map((tag, idx) => (
                    <Chip
                      key={idx}
                      label={tag}
                      sx={{
                        bgcolor: 'rgba(59, 130, 246, 0.15)',
                        color: '#64b5f6',
                        fontSize: '13px',
                        fontWeight: 600,
                        border: '1px solid rgba(59, 130, 246, 0.3)'
                      }}
                    />
                  ))}
                </Box>
              </Box>

              {/* Policy Objective */}
              {selectedPolicy.policyObjective && (
                <>
                  <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                  <Box>
                    <Typography variant="h6" fontWeight="700" color="#f8fafc" sx={{ mb: 2 }}>
                      Policy Objective
                    </Typography>
                    <Typography variant="body2" color="#94a3b8" sx={{ lineHeight: 1.7 }}>
                      {selectedPolicy.policyObjective}
                    </Typography>
                  </Box>
                </>
              )}
            </DialogContent>

            <DialogActions sx={{ 
              px: 3, 
              py: 2, 
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              gap: 1
            }}>
              <Button 
                onClick={handleCloseDetails}
                sx={{
                  color: '#94a3b8',
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.05)' }
                }}
              >
                Close
              </Button>
              <Button 
                variant="contained"
                startIcon={<TrendingUp />}
                sx={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  '&:hover': { background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)' }
                }}
              >
                Implement Policy
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
