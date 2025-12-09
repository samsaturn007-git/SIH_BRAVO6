import React from 'react';
import { ListItem, ListItemButton, ListItemIcon, ListItemText, Tooltip } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '@/contexts/ThemeContext';

const StyledListItem = styled(ListItem, {
  shouldForwardProp: (prop) => prop !== 'collapsed',
})<{ collapsed?: boolean }>(({ collapsed }) => ({
  padding: '3px 12px',
  marginBottom: '6px',
  width: '100%',
  display: 'flex',
  justifyContent: collapsed ? 'center' : 'stretch',
}));

const StyledListItemButton = styled(ListItemButton, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'collapsed',
})<{ active?: boolean; collapsed?: boolean }>(({ active, collapsed }) => ({
  borderRadius: collapsed ? '12px' : '10px',
  padding: collapsed ? '14px' : '12px 16px',
  minWidth: collapsed ? '44px' : 'auto',
  minHeight: '44px',
  display: 'flex',
  justifyContent: collapsed ? 'center' : 'flex-start',
  alignItems: 'center',
  position: 'relative',
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  willChange: 'transform, background-color, border-color',
  backgroundColor: active 
    ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.12) 100%)' 
    : 'transparent',
  border: active ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid transparent',
  backdropFilter: active ? 'blur(8px)' : 'none',
  boxShadow: active 
    ? '0 4px 16px rgba(108, 93, 211, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)' 
    : 'none',
  
  
  '&::before': {
    content: '""',
    position: 'absolute',
    left: collapsed ? '50%' : '0',
    top: collapsed ? '0' : '50%',
    width: collapsed ? '4px' : '3px',
    height: collapsed ? '3px' : '20px',
    background: active 
      ? 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.8) 100%)' 
      : 'transparent',
    borderRadius: '2px',
    transform: collapsed ? 'translateX(-50%)' : 'translateY(-50%)',
    transition: 'all 0.3s ease',
    boxShadow: active ? '0 0 8px rgba(255, 255, 255, 0.5)' : 'none',
  },
  
  '&:hover': {
    backgroundColor: active 
      ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.16) 100%)'
      : 'rgba(255, 255, 255, 0.08)',
    transform: collapsed ? 'scale(1.12) translateY(-1px)' : 'translateX(6px) translateY(-1px)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(8px)',
    boxShadow: '0 8px 24px rgba(108, 93, 211, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
    '& svg': {
      transform: 'scale(1.1) rotate(5deg)',
    },
    
    '&::before': {
      background: 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.9) 100%)',
      boxShadow: '0 0 12px rgba(255, 255, 255, 0.6)',
    },
  },
  
  '&:active': {
    transform: collapsed ? 'scale(0.98)' : 'translateX(3px)',
    transition: 'all 0.1s cubic-bezier(0.4, 0, 0.2, 1)',
  },
}));

const StyledListItemIcon = styled(ListItemIcon, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'collapsed' && prop !== 'darkMode',
})<{ active?: boolean; collapsed?: boolean; darkMode?: boolean }>(({ active, collapsed, darkMode }) => ({
  minWidth: collapsed ? 'auto' : '40px',
  margin: 0,
  color: active 
    ? (darkMode ? '#ffffff' : '#6C5DD3') 
    : (darkMode ? 'rgba(255, 255, 255, 0.75)' : 'rgba(108, 93, 211, 0.85)'),
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  transition: 'all 0.3s ease',
  
  '& svg': {
    width: '1.3rem',
    height: '1.3rem',
    filter: active 
      ? 'drop-shadow(0 2px 4px rgba(255, 255, 255, 0.3))' 
      : 'none',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    willChange: 'transform',
  },
}));

const StyledListItemText = styled(ListItemText, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'darkMode',
})<{ active?: boolean; darkMode?: boolean }>(({ active, darkMode }) => ({
  marginLeft: '8px',
  
  '& .MuiListItemText-primary': {
    color: active 
      ? (darkMode ? '#ffffff' : '#6C5DD3') 
      : (darkMode ? 'rgba(255, 255, 255, 0.85)' : 'rgba(50, 50, 70, 0.95)'),
    fontWeight: active ? 600 : 500,
    fontSize: '0.9rem',
    letterSpacing: '0.3px',
    transition: 'all 0.3s ease',
    textShadow: active ? '0 1px 2px rgba(0, 0, 0, 0.2)' : 'none',
  },
}));

interface NavigationItemProps {
  icon: React.ReactNode;
  label: string;
  path: string;
  isCollapsed?: boolean;
}

export function NavigationItem({ 
  icon, 
  label, 
  path, 
  isCollapsed = false 
}: NavigationItemProps) {
  const location = useLocation();
  const isActive = location.pathname === path;
  const { isDarkMode } = useTheme();

  return (
    <StyledListItem disablePadding collapsed={isCollapsed}>
      <Link to={path} style={{ textDecoration: 'none', width: '100%' }}>
        <Tooltip title={isCollapsed ? label : ''} placement="right">
          <StyledListItemButton 
            active={isActive} 
            collapsed={isCollapsed}
          >
            <StyledListItemIcon 
              active={isActive} 
              collapsed={isCollapsed}
              darkMode={isDarkMode}
            >
              {icon}
            </StyledListItemIcon>
            
            {!isCollapsed && (
              <StyledListItemText 
                primary={label} 
                active={isActive}
                darkMode={isDarkMode}
              />
            )}
          </StyledListItemButton>
        </Tooltip>
      </Link>
    </StyledListItem>
  );
}
