import { Box, Typography, Card, CardContent, Paper } from '@mui/material';
import { styled } from '@mui/material/styles';
import PolicyOutlinedIcon from '@mui/icons-material/PolicyOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import GavelOutlinedIcon from '@mui/icons-material/GavelOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

const StyledCard = styled(Card)(() => ({
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(20px)',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 12px 40px rgba(108, 93, 211, 0.3)',
        borderColor: 'rgba(108, 93, 211, 0.5)',
    },
}));

const IconWrapper = styled(Box)(() => ({
    width: '64px',
    height: '64px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, rgba(108, 93, 211, 0.2) 0%, rgba(74, 62, 153, 0.2) 100%)',
    marginBottom: '16px',
    '& svg': {
        fontSize: '32px',
        color: '#6C5DD3',
    },
}));

const MetricCard = styled(Paper)(() => ({
    padding: '24px',
    background: 'rgba(108, 93, 211, 0.1)',
    backdropFilter: 'blur(20px)',
    borderRadius: '12px',
    border: '1px solid rgba(108, 93, 211, 0.2)',
    textAlign: 'center',
}));

export function PolicyDashboardPage() {
    const policyCategories = [
        {
            title: 'Environmental Policies',
            icon: <PolicyOutlinedIcon />,
            count: 12,
            description: 'Active environmental regulations and compliance standards',
        },
        {
            title: 'Compliance Documents',
            icon: <DescriptionOutlinedIcon />,
            count: 28,
            description: 'Regulatory documents and policy frameworks',
        },
        {
            title: 'Legal Requirements',
            icon: <GavelOutlinedIcon />,
            count: 15,
            description: 'Mandatory legal compliance requirements',
        },
        {
            title: 'Security Protocols',
            icon: <VerifiedUserOutlinedIcon />,
            count: 8,
            description: 'Data security and privacy policies',
        },
    ];

    const complianceMetrics = [
        { label: 'Compliance Rate', value: '94.5%', status: 'success' },
        { label: 'Pending Reviews', value: '7', status: 'warning' },
        { label: 'Updated Policies', value: '23', status: 'info' },
        { label: 'Violations', value: '2', status: 'error' },
    ];

    return (
        <Box sx={{ p: 4 }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <PolicyOutlinedIcon sx={{ fontSize: 40, color: '#6C5DD3' }} />
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: 700,
                            background: 'linear-gradient(135deg, #6C5DD3 0%, #8B7FE8 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        Policy Dashboard
                    </Typography>
                </Box>
                <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)', maxWidth: '800px' }}>
                    Monitor and manage regulatory compliance, environmental policies, and organizational standards
                </Typography>
            </Box>

            {/* Compliance Metrics */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 3, mb: 4 }}>
                {complianceMetrics.map((metric, index) => (
                    <MetricCard key={index} elevation={0}>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#6C5DD3', mb: 1 }}>
                            {metric.value}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                            {metric.label}
                        </Typography>
                    </MetricCard>
                ))}
            </Box>

            {/* Policy Categories */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 3 }}>
                {policyCategories.map((category, index) => (
                    <StyledCard key={index}>
                        <CardContent>
                            <IconWrapper>{category.icon}</IconWrapper>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#fff' }}>
                                {category.title}
                            </Typography>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: '#6C5DD3', mb: 2 }}>
                                {category.count}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                {category.description}
                            </Typography>
                        </CardContent>
                    </StyledCard>
                ))}
            </Box>

            {/* Recent Policy Updates */}
            <Box sx={{ mt: 4 }}>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: '#fff' }}>
                    Recent Policy Updates
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {[
                        {
                            title: 'Air Quality Standards Update',
                            date: '2025-12-05',
                            status: 'Implemented',
                        },
                        {
                            title: 'Water Conservation Policy',
                            date: '2025-12-03',
                            status: 'Under Review',
                        },
                        {
                            title: 'Waste Management Guidelines',
                            date: '2025-12-01',
                            status: 'Implemented',
                        },
                    ].map((update, index) => (
                        <StyledCard key={index}>
                            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <AssessmentOutlinedIcon sx={{ color: '#6C5DD3', fontSize: 32 }} />
                                    <Box>
                                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#fff' }}>
                                            {update.title}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                            {update.date}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        px: 2,
                                        py: 1,
                                        borderRadius: '8px',
                                        background:
                                            update.status === 'Implemented'
                                                ? 'rgba(76, 175, 80, 0.2)'
                                                : 'rgba(255, 152, 0, 0.2)',
                                    }}
                                >
                                    <CheckCircleOutlineIcon
                                        sx={{
                                            color: update.status === 'Implemented' ? '#4CAF50' : '#FF9800',
                                            fontSize: 20,
                                        }}
                                    />
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            color: update.status === 'Implemented' ? '#4CAF50' : '#FF9800',
                                            fontWeight: 600,
                                        }}
                                    >
                                        {update.status}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </StyledCard>
                    ))}
                </Box>
            </Box>
        </Box>
    );
}
