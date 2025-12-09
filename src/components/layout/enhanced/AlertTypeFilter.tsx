import React, { useState, useEffect } from 'react';
import { Box, Typography, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Chip } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { 
  getAlertCountsByType, 
  subscribeToAlerts, 
  unsubscribeFromAlerts 
} from '@/services/smartAlerts';
import { useTheme } from '@/contexts/ThemeContext';

const FilterContainer = styled(Box)(({ theme }) => ({
  padding: '16px 12px',
  borderTop: '1px solid rgba(255, 255, 255, 0.12)',
  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
  backdropFilter: 'blur(8px)',
  position: 'relative',
  
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '20%',
    right: '20%',
    height: '1px',
    background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.3) 50%, transparent 100%)',
  },
}));

const SectionTitle = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'darkMode',
})<{ darkMode?: boolean }>(({ theme, darkMode }) => ({
  color: darkMode ? 'rgba(255, 255, 255, 0.8)' : 'rgba(50, 50, 70, 0.9)',
  fontSize: '0.8rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  marginBottom: '12px',
  padding: '0 8px',
  letterSpacing: '0.8px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  
  '&::before': {
    content: '""',
    width: '4px',
    height: '4px',
    borderRadius: '50%',
    background: darkMode 
      ? 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.6) 100%)'
      : 'linear-gradient(135deg, #6C5DD3 0%, rgba(108, 93, 211, 0.6) 100%)',
    boxShadow: darkMode ? '0 0 6px rgba(255, 255, 255, 0.5)' : '0 0 6px rgba(108, 93, 211, 0.5)',
  },
}));

const AlertList = styled(List)(({ theme }) => ({
  padding: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
}));

const AlertItem = styled(ListItemButton)<{ alertseverity: string }>(({ alertseverity }) => ({
  borderRadius: '8px',
  padding: '8px 12px',
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  border: '1px solid transparent',
  backdropFilter: 'blur(4px)',
  willChange: 'transform, background-color, border-color',
  
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    transform: 'translateX(4px) translateY(-1px)',
    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
  },
  
  '&:active': {
    transform: 'translateX(2px) scale(0.98)',
    transition: 'all 0.1s cubic-bezier(0.4, 0, 0.2, 1)',
  },
  
  '&::before': {
    content: '""',
    position: 'absolute',
    left: '0',
    top: '50%',
    width: '2px',
    height: '60%',
    background: alertseverity === 'critical' 
      ? 'linear-gradient(135deg, #ff4757 0%, #ff3742 100%)'
      : alertseverity === 'warning'
      ? 'linear-gradient(135deg, #ffa726 0%, #ff9800 100%)'
      : 'linear-gradient(135deg, #66bb6a 0%, #4caf50 100%)',
    borderRadius: '0 2px 2px 0',
    transform: 'translateY(-50%)',
    transition: 'all 0.3s ease',
    opacity: 0.7,
  },
  
  '&:hover::before': {
    width: '4px',
    height: '70%',
    opacity: 1,
    boxShadow: alertseverity === 'critical' 
      ? '0 0 12px #ff4757'
      : alertseverity === 'warning'
      ? '0 0 12px #ffa726'
      : '0 0 12px #66bb6a',
  },
}));

const StatusIndicator = styled(FiberManualRecordIcon)<{ alertcolor: string }>(({ alertcolor }) => ({
  fontSize: '14px',
  color: alertcolor,
  filter: `drop-shadow(0 0 6px ${alertcolor}60)`,
  animation: 'pulse 2.5s ease-in-out infinite',
  position: 'relative',
  
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    background: alertcolor,
    opacity: 0.3,
    transform: 'translate(-50%, -50%)',
    animation: 'ripple 2.5s ease-in-out infinite',
  },
  
  '@keyframes pulse': {
    '0%, 100%': {
      opacity: 1,
      transform: 'scale(1)',
    },
    '50%': {
      opacity: 0.8,
      transform: 'scale(1.1)',
    },
  },
  
  '@keyframes ripple': {
    '0%': {
      transform: 'translate(-50%, -50%) scale(1)',
      opacity: 0.3,
    },
    '50%': {
      transform: 'translate(-50%, -50%) scale(1.5)',
      opacity: 0.1,
    },
    '100%': {
      transform: 'translate(-50%, -50%) scale(2)',
      opacity: 0,
    },
  },
}));

const AlertText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'darkMode',
})<{ darkMode?: boolean }>(({ darkMode }) => ({
  color: darkMode ? 'rgba(255, 255, 255, 0.95)' : 'rgba(50, 50, 70, 0.95)',
  fontSize: '0.85rem',
  fontWeight: 500,
  letterSpacing: '0.2px',
}));

const CountChip = styled(Chip)<{ alertseverity: string }>(({ theme, alertseverity }) => ({
  height: '22px',
  fontSize: '11px',
  fontWeight: 700,
  background: alertseverity === 'critical' 
    ? 'linear-gradient(135deg, rgba(255, 71, 87, 0.2) 0%, rgba(255, 55, 66, 0.15) 100%)'
    : alertseverity === 'warning'
    ? 'linear-gradient(135deg, rgba(255, 167, 38, 0.2) 0%, rgba(255, 152, 0, 0.15) 100%)'
    : 'linear-gradient(135deg, rgba(102, 187, 106, 0.2) 0%, rgba(76, 175, 80, 0.15) 100%)',
  color: alertseverity === 'critical' 
    ? '#ff4757'
    : alertseverity === 'warning'
    ? '#ffa726'
    : '#66bb6a',
  border: `1px solid ${
    alertseverity === 'critical' 
      ? 'rgba(255, 71, 87, 0.3)'
      : alertseverity === 'warning'
      ? 'rgba(255, 167, 38, 0.3)'
      : 'rgba(102, 187, 106, 0.3)'
  }`,
  backdropFilter: 'blur(8px)',
  boxShadow: `0 2px 8px ${
    alertseverity === 'critical' 
      ? 'rgba(255, 71, 87, 0.2)'
      : alertseverity === 'warning'
      ? 'rgba(255, 167, 38, 0.2)'
      : 'rgba(102, 187, 106, 0.2)'
  }`,
  
  '& .MuiChip-label': {
    padding: '0 8px',
    fontWeight: 'inherit',
  },
}));

interface AlertTypeFilterProps {
  isCollapsed?: boolean;
}


const getAlertTypeConfig = () => [
  {
    type: 'Critical',
    color: '#ff4757',
    severity: 'critical',
    description: 'Immediate attention required'
  },
  {
    type: 'Warning',
    color: '#ffa726',
    severity: 'warning',
    description: 'High priority issues'
  },
  {
    type: 'Info',
    color: '#66bb6a',
    severity: 'info',
    description: 'General information'
  },
];

export function AlertTypeFilter({ isCollapsed = false }: AlertTypeFilterProps) {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const [alertCounts, setAlertCounts] = useState({
    critical: 0,
    warning: 0,
    info: 0,
    total: 0
  });
  const [realtimeChannel, setRealtimeChannel] = useState<RealtimeChannel | null>(null);
  const alertTypes = getAlertTypeConfig();

  
  const fetchAlertCounts = async () => {
    const { data, error } = await getAlertCountsByType();
    if (error) {
      console.error('Error fetching alert counts:', error);
    } else if (data) {
      setAlertCounts(data);
    }
  };

  
  useEffect(() => {
    fetchAlertCounts();
  }, []);

  
  useEffect(() => {
    const channel = subscribeToAlerts(() => {
      
      fetchAlertCounts();
    });

    setRealtimeChannel(channel);

    return () => {
      if (channel) {
        unsubscribeFromAlerts(channel);
      }
    };
  }, []);

  
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAlertCounts();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleAlertClick = (severity: string) => {
    navigate(`/alerts?type=${severity}`);
  };

  
  const alertTypesWithCounts = alertTypes.map(alert => ({
    ...alert,
    count: alertCounts[alert.severity as keyof typeof alertCounts] || 0
  }));

  if (isCollapsed) {
    const totalAlerts = alertCounts.total;
    
    return (
      <FilterContainer sx={{ padding: '12px 8px' }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '6px', 
          alignItems: 'center',
          position: 'relative'
        }}>
          {}
          <Box sx={{ 
            position: 'relative',
            padding: '8px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(8px)',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'scale(1.05)',
              boxShadow: '0 4px 16px rgba(108, 93, 211, 0.2)',
            }
          }} onClick={() => navigate('/alerts')}>
            <Typography sx={{ 
              color: isDarkMode ? 'white' : '#1a1a2e', 
              fontSize: '0.7rem', 
              fontWeight: 700,
              textAlign: 'center',
              lineHeight: 1
            }}>
              {totalAlerts}
            </Typography>
            <Typography sx={{ 
              color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(50, 50, 70, 0.7)', 
              fontSize: '0.6rem', 
              textAlign: 'center',
              lineHeight: 1,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Alerts
            </Typography>
          </Box>
          
          {}
          {alertTypesWithCounts.map((alert) => (
            <Box 
              key={alert.type} 
              sx={{ 
                position: 'relative', 
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '8px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.05)',
                  transform: 'scale(1.1)',
                }
              }} 
              onClick={() => handleAlertClick(alert.severity)}
            >
              <StatusIndicator alertcolor={alert.color} />
              {alert.count > 0 && (
                <Box sx={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  background: `linear-gradient(135deg, ${alert.color} 0%, ${alert.color}dd 100%)`,
                  color: 'white',
                  borderRadius: '50%',
                  width: 14,
                  height: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '9px',
                  fontWeight: 'bold',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: `0 2px 8px ${alert.color}40`,
                }}>
                  {alert.count > 9 ? '9+' : alert.count}
                </Box>
              )}
            </Box>
          ))}
        </Box>
      </FilterContainer>
    );
  }

  const totalAlerts = alertCounts.total;
  const criticalAlerts = alertCounts.critical;

  return (
    <FilterContainer>
      {}
      <Box sx={{ 
        marginBottom: '16px',
        padding: '12px',
        borderRadius: '10px',
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-1px)',
          boxShadow: '0 6px 20px rgba(108, 93, 211, 0.15)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }
      }} onClick={() => navigate('/alerts')}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <Typography sx={{ 
            color: isDarkMode ? 'rgba(255, 255, 255, 0.9)' : 'rgba(50, 50, 70, 0.9)', 
            fontSize: '0.8rem', 
            fontWeight: 600,
            letterSpacing: '0.3px'
          }}>
            Active Alerts
          </Typography>
          <Typography sx={{ 
            color: isDarkMode ? 'white' : '#1a1a2e', 
            fontSize: '1.1rem', 
            fontWeight: 700,
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
          }}>
            {totalAlerts}
          </Typography>
        </Box>
        
        {criticalAlerts > 0 && (
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px',
            padding: '4px 8px',
            borderRadius: '6px',
            background: 'rgba(255, 71, 87, 0.15)',
            border: '1px solid rgba(255, 71, 87, 0.3)',
          }}>
            <StatusIndicator alertcolor="#ff4757" sx={{ fontSize: '10px' }} />
            <Typography sx={{ 
              color: '#ff4757', 
              fontSize: '0.7rem', 
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              {criticalAlerts} Critical
            </Typography>
          </Box>
        )}
      </Box>
      
      <SectionTitle darkMode={isDarkMode}>AI Alert Types</SectionTitle>
      <AlertList>
        {alertTypesWithCounts.map((alert) => (
          <ListItem key={alert.type} disablePadding>
            <AlertItem 
              onClick={() => handleAlertClick(alert.severity)}
              alertseverity={alert.severity}
            >
              <ListItemIcon sx={{ minWidth: '28px' }}>
                <StatusIndicator alertcolor={alert.color} />
              </ListItemIcon>
              <ListItemText
                primary={<AlertText darkMode={isDarkMode}>{alert.type}</AlertText>}
              />
              <CountChip 
                label={alert.count} 
                size="small" 
                alertseverity={alert.severity}
              />
            </AlertItem>
          </ListItem>
        ))}
      </AlertList>
    </FilterContainer>
  );
}
