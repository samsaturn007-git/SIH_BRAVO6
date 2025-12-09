import {
  Drawer,
  Box,
  List,
  useMediaQuery,
  useTheme as useMuiTheme
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { useTheme } from '@/contexts/ThemeContext';



import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import PolicyOutlinedIcon from '@mui/icons-material/PolicyOutlined';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import AnalyticsOutlinedIcon from '@mui/icons-material/AnalyticsOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import FingerprintOutlinedIcon from '@mui/icons-material/FingerprintOutlined';




import { SidebarHeader } from './SidebarHeader';
import { NavigationItem } from './NavigationItem';
import { LocationSelector } from './LocationSelector';
import { AlertTypeFilter } from './AlertTypeFilter';

const DRAWER_WIDTH = 280;
const COLLAPSED_WIDTH = 72;

import { Theme } from '@mui/material/styles';

const StyledDrawer = styled(Drawer, {
  shouldForwardProp: (prop: string) => prop !== 'collapsed' && prop !== 'darkMode',
})<{ collapsed?: boolean; darkMode?: boolean }>(({ collapsed, darkMode }: { theme: Theme, collapsed?: boolean, darkMode?: boolean }) => ({
  width: collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH,
  flexShrink: 0,
  position: 'fixed',
  height: '100vh',
  zIndex: 1200,
  '& .MuiDrawer-paper': {
    width: collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH,
    boxSizing: 'border-box',
    background: darkMode ? 'rgba(108, 93, 211, 0.08)' : 'rgba(240, 240, 250, 0.95)',
    backdropFilter: 'blur(24px)',
    borderRight: darkMode ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(108, 93, 211, 0.15)',
    borderRadius: '0 16px 16px 0',
    transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease',
    overflowX: 'hidden',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    position: 'fixed',
    left: 0,
    top: 0,
    boxShadow: darkMode 
      ? '0 8px 32px rgba(108, 93, 211, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)' 
      : '0 8px 32px rgba(108, 93, 211, 0.15), inset 0 1px 0 rgba(108, 93, 211, 0.05)',
    willChange: 'width, transform',

    
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: darkMode ? `
        linear-gradient(135deg, 
          rgba(108, 93, 211, 0.25) 0%, 
          rgba(74, 62, 153, 0.15) 25%,
          rgba(61, 47, 127, 0.2) 50%,
          rgba(88, 75, 180, 0.18) 75%,
          rgba(108, 93, 211, 0.22) 100%
        )
      ` : `
        linear-gradient(135deg, 
          rgba(108, 93, 211, 0.12) 0%, 
          rgba(74, 62, 153, 0.08) 25%,
          rgba(61, 47, 127, 0.1) 50%,
          rgba(88, 75, 180, 0.09) 75%,
          rgba(108, 93, 211, 0.11) 100%
        )
      `,
      zIndex: -2,
      transition: 'opacity 0.3s ease',
    },

    '&:hover::before': {
      opacity: 0.95,
    },

    
    '&::after': {
      content: '""',
      position: 'absolute',
      top: '15%',
      left: '15%',
      width: '60px',
      height: '60px',
      background: darkMode 
        ? 'radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 40%, transparent 70%)'
        : 'radial-gradient(circle, rgba(108, 93, 211, 0.15) 0%, rgba(108, 93, 211, 0.05) 40%, transparent 70%)',
      borderRadius: '50%',
      filter: 'blur(16px)',
      animation: 'float 6s ease-in-out infinite',
      zIndex: -1,
      willChange: 'transform',
    },

    
    '&:before': {
      content: '""',
      position: 'absolute',
      bottom: '20%',
      right: '20%',
      width: '40px',
      height: '40px',
      background: darkMode 
        ? 'radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, transparent 60%)'
        : 'radial-gradient(circle, rgba(108, 93, 211, 0.12) 0%, transparent 60%)',
      borderRadius: '50%',
      filter: 'blur(12px)',
      animation: 'float 6s ease-in-out infinite reverse',
      zIndex: -1,
    },
  },

  '@keyframes float': {
    '0%, 100%': {
      transform: 'translateY(0px) translateX(0px) scale(1)',
      opacity: 0.8,
    },
    '33%': {
      transform: 'translateY(-15px) translateX(5px) scale(1.05)',
      opacity: 1,
    },
    '66%': {
      transform: 'translateY(10px) translateX(-3px) scale(0.95)',
      opacity: 0.9,
    },
  },
}));

const SidebarContent = styled(Box)({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
});

const NavigationSection = styled(Box)({
  flex: 1,
  width: '100%',
  padding: '8px 4px',
  overflowY: 'auto',
  overflowX: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
});

interface EnhancedSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  selectedCity: string;
  onCitySelect: (city: string) => void;
  isCollapsed?: boolean;
}

const navigationItems = [
  {
    icon: <FingerprintOutlinedIcon />,
    label: 'Source Identification',
    path: '/source-identification'
  },
  {
    icon: <DashboardOutlinedIcon />,
    label: 'Dashboard',
    path: '/dashboard'
  },
  {
    icon: <MapOutlinedIcon />,
    label: 'Map View',
    path: '/map'
  },
  {
    icon: <PolicyOutlinedIcon />,
    label: 'Policy Dashboard',
    path: '/policy-dashboard'
  },
  {
    icon: <AssignmentTurnedInOutlinedIcon />,
    label: 'Implementation',
    path: '/implementation'
  },
  {
    icon: <AnalyticsOutlinedIcon />,
    label: 'Analytics',
    path: '/analytics'
  },
  {
    icon: <SettingsOutlinedIcon />,
    label: 'Settings',
    path: '/settings'
  },
];

export function EnhancedSidebar({ isOpen, onToggle, selectedCity, onCitySelect, isCollapsed = false }: EnhancedSidebarProps) {
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const { isDarkMode } = useTheme();

  const handleMobileClose = () => {
    if (isMobile) {
      onToggle();
    }
  };

  const drawerVariant = isMobile ? 'temporary' : 'persistent';
  const shouldShowBackdrop = isMobile && isOpen;
  const effectiveCollapsed = isMobile ? false : isCollapsed;

  return (
    <>
      {shouldShowBackdrop && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-10"
          onClick={handleMobileClose}
        />
      )}

      <StyledDrawer
        variant={drawerVariant}
        anchor="left"
        open={isMobile ? isOpen : true}
        onClose={handleMobileClose}
        collapsed={effectiveCollapsed}
        darkMode={isDarkMode}
        className={!isMobile ? '!block' : ''}
        ModalProps={{
          keepMounted: true, 
        }}
      >
        <SidebarContent>
          {}
          <SidebarHeader isCollapsed={effectiveCollapsed} />

          {}
          <LocationSelector
            selectedCity={selectedCity}
            onCitySelect={onCitySelect}
            isCollapsed={effectiveCollapsed}
          />

          {}
          <NavigationSection>
            <List sx={{
              padding: 0,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: effectiveCollapsed ? 'center' : 'flex-start',
            }}>
              {navigationItems.map((item) => (
                <NavigationItem
                  key={item.path}
                  icon={item.icon}
                  label={item.label}
                  path={item.path}
                  isCollapsed={effectiveCollapsed}
                />
              ))}
            </List>
          </NavigationSection>

          {}
          <AlertTypeFilter isCollapsed={effectiveCollapsed} />
        </SidebarContent>
      </StyledDrawer>
    </>
  );
}
