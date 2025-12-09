import { Box, Typography, Avatar } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useTheme } from '@/contexts/ThemeContext';

const HeaderContainer = styled(Box)(({ theme }) => ({
  padding: '24px 20px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 100%)',
  backdropFilter: 'blur(8px)',
  position: 'relative',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  
  '&:hover': {
    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 100%)',
  },
  
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '1px',
    background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.2) 50%, transparent 100%)',
  },
}));

const LogoContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '14px',
  marginBottom: '12px',
  position: 'relative',
});

const LogoAvatar = styled(Avatar)(({ theme }) => ({
  width: 42,
  height: 42,
  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.9) 0%, rgba(21, 128, 61, 0.8) 100%)',
  color: 'white',
  fontSize: '1.2rem',
  fontWeight: 'bold',
  border: '2px solid rgba(255, 255, 255, 0.15)',
  boxShadow: `
    0 4px 16px rgba(34, 197, 94, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2)
  `,
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  willChange: 'transform',
  
  '&:hover': {
    transform: 'scale(1.1) rotate(5deg)',
    boxShadow: `
      0 8px 24px rgba(34, 197, 94, 0.4),
      inset 0 1px 0 rgba(255, 255, 255, 0.3)
    `,
  },
  
  '&:active': {
    transform: 'scale(0.95)',
  },
  
  '&::after': {
    content: '""',
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    borderRadius: '50%',
    border: '2px solid rgba(255, 255, 255, 0.9)',
    animation: 'environmentalPulse 2s infinite',
    willChange: 'transform, opacity',
  },
  
  '&::before': {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    fontSize: '1.4rem',
    zIndex: 1,
    filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))',
  },
  
  '@keyframes environmentalPulse': {
    '0%, 100%': {
      transform: 'scale(1)',
      opacity: 1,
      background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    },
    '50%': {
      transform: 'scale(1.1)',
      opacity: 0.9,
      background: 'linear-gradient(135deg, #34D399 0%, #10B981 100%)',
    },
  },
}));

const BrandText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'darkMode',
})<{ darkMode?: boolean }>(({ darkMode }) => ({
  color: darkMode ? 'white' : '#1a1a2e',
  fontWeight: 700,
  fontSize: '1.2rem',
  letterSpacing: '0.5px',
  textShadow: darkMode ? '0 2px 4px rgba(0, 0, 0, 0.3)' : '0 1px 2px rgba(0, 0, 0, 0.1)',
  background: darkMode 
    ? 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.8) 100%)'
    : 'linear-gradient(135deg, #1a1a2e 0%, #6C5DD3 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  cursor: 'pointer',
  
  '&:hover': {
    letterSpacing: '0.8px',
    transform: 'translateX(2px)',
  },
}));

const SubtitleText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'darkMode',
})<{ darkMode?: boolean }>(({ darkMode }) => ({
  color: darkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(50, 50, 70, 0.7)',
  fontSize: '0.8rem',
  fontWeight: 500,
  letterSpacing: '0.3px',
}));

const StatusContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginTop: '8px',
  padding: '6px 12px',
  background: 'rgba(16, 185, 129, 0.1)',
  borderRadius: '20px',
  border: '1px solid rgba(16, 185, 129, 0.2)',
});

const StatusDot = styled(Box)({
  width: '6px',
  height: '6px',
  borderRadius: '50%',
  background: '#10B981',
  animation: 'glow 1.5s ease-in-out infinite alternate',
  willChange: 'box-shadow',
  
  '@keyframes glow': {
    from: {
      boxShadow: '0 0 5px #10B981',
      transform: 'scale(1)',
    },
    to: {
      boxShadow: '0 0 10px #10B981, 0 0 15px #10B981',
      transform: 'scale(1.2)',
    },
  },
});

const StatusText = styled(Typography)({
  color: '#10B981',
  fontSize: '0.7rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
});

interface SidebarHeaderProps {
  isCollapsed?: boolean;
}

export function SidebarHeader({ isCollapsed = false }: SidebarHeaderProps) {
  const { isDarkMode } = useTheme();
  
  if (isCollapsed) {
    return (
      <HeaderContainer sx={{ padding: '20px 12px', textAlign: 'center' }}>
        <LogoAvatar>
          
        </LogoAvatar>
      </HeaderContainer>
    );
  }

  return (
    <HeaderContainer>
      <LogoContainer>
        <LogoAvatar>
          
        </LogoAvatar>
        <Box>
          <BrandText darkMode={isDarkMode}>Environmental MS</BrandText>
          <SubtitleText darkMode={isDarkMode}>Environmental Monitoring System</SubtitleText>
        </Box>
      </LogoContainer>
      
      <StatusContainer>
        <StatusDot />
        <StatusText>System Online</StatusText>
      </StatusContainer>
    </HeaderContainer>
  );
}
