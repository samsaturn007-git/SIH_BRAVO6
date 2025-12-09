import { useSearchParams } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    Container,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import {
    CloudQueue,
    Add,
    AutoAwesome,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { PolicyCreationPage } from './PolicyCreationPage';
import { SavedPoliciesView } from '../components/policy/SavedPoliciesView';
import { useTheme } from '@/contexts/ThemeContext';



const DashboardContainer = styled(Box)<{ darkMode?: boolean }>(({ darkMode }) => ({
    padding: 0,
    background: darkMode 
        ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)'
        : 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #f8fafc 100%)',
    minHeight: '100vh',
    fontFamily: '"Inter", "Roboto", sans-serif',
    color: darkMode ? '#f8fafc' : '#1e293b',
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '400px',
        background: 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.15) 0%, transparent 50%)',
        pointerEvents: 'none',
    }
}));

const HeaderSection = styled(Box)<{ darkMode?: boolean }>(({ darkMode }) => ({
    position: 'relative',
    padding: '48px 0 32px',
    background: darkMode 
        ? 'rgba(15, 23, 42, 0.5)'
        : 'rgba(248, 250, 252, 0.8)',
    backdropFilter: 'blur(10px)',
    borderBottom: darkMode 
        ? '1px solid rgba(255, 255, 255, 0.05)'
        : '1px solid rgba(0, 0, 0, 0.08)',
    marginBottom: '32px',
}));

const GradientText = styled(Typography)(() => ({
    background: 'linear-gradient(135deg, #64b5f6 0%, #10b981 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    fontWeight: 800,
}));



export function PolicyDashboardPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const viewParam = searchParams.get('view');
    const { isDarkMode } = useTheme();

    
    if (viewParam === 'create') {
        return (
            <PolicyCreationPage 
                onBack={() => setSearchParams({})}
            />
        );
    }

    
    return (
        <DashboardContainer darkMode={isDarkMode}>
            {}
            <HeaderSection darkMode={isDarkMode}>
                <Container maxWidth="xl">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                <Box
                                    sx={{
                                        width: 72,
                                        height: 72,
                                        borderRadius: '20px',
                                        background: 'linear-gradient(135deg, rgba(100, 181, 246, 0.2) 0%, rgba(16, 185, 129, 0.2) 100%)',
                                        border: '2px solid rgba(100, 181, 246, 0.3)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 8px 32px rgba(59, 130, 246, 0.2)',
                                    }}
                                >
                                    <CloudQueue sx={{ fontSize: 40, color: '#64b5f6' }} />
                                </Box>
                                <Box>
                                    <GradientText variant="h3" sx={{ mb: 1 }}>
                                        Policy Dashboard
                                    </GradientText>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <AutoAwesome sx={{ fontSize: 16, color: '#10b981' }} />
                                        <Typography 
                                            variant="body1" 
                                            color={isDarkMode ? '#94a3b8' : '#64748b'} 
                                            fontWeight={500}
                                        >
                                            AI-Powered Air Quality Policy Management System
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>

                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Button
                                    onClick={() => setSearchParams({ view: 'create' })}
                                    startIcon={<Add />}
                                    sx={{
                                        px: 5,
                                        py: 2,
                                        borderRadius: '16px',
                                        textTransform: 'none',
                                        fontWeight: 700,
                                        fontSize: '16px',
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        color: '#ffffff',
                                        boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4), 0 0 40px rgba(16, 185, 129, 0.2)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        '&::before': {
                                            content: '""',
                                            position: 'absolute',
                                            top: 0,
                                            left: '-100%',
                                            width: '100%',
                                            height: '100%',
                                            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                                            transition: 'left 0.5s',
                                        },
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                            boxShadow: '0 12px 32px rgba(16, 185, 129, 0.5), 0 0 60px rgba(16, 185, 129, 0.3)',
                                            '&::before': {
                                                left: '100%',
                                            }
                                        },
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                                    }}
                                >
                                    Create New Policy
                                </Button>
                            </motion.div>
                        </Box>
                    </motion.div>
                </Container>
            </HeaderSection>

            {}
            <Container maxWidth="xl" sx={{ position: 'relative', pb: 6 }}>
                <SavedPoliciesView />
            </Container>
        </DashboardContainer>
    );
}
