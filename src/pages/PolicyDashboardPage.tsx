import { useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Button,
    Select,
    MenuItem,
    IconButton,
    Slider,
    Avatar,
    Chip,
    Stack,
    FormControl
} from '@mui/material';
import { styled } from '@mui/material/styles';
import {
    CalendarToday,
    LocationOn,
    Warning,
    Air,
    PlayArrow,
    Pause,
    CloudQueue,
    Wifi,
    TrendingDown,
    InfoOutlined,
    CheckCircle,
    Security
} from '@mui/icons-material';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip as RechartsTooltip
} from 'recharts';
import { DelhiMapboxMap } from '../components/analytics/DelhiMapboxMap';

// --- Styled Components ---

const DashboardContainer = styled(Box)(() => ({
    padding: '24px',
    backgroundColor: '#0f172a', // Dark background
    minHeight: '100vh',
    fontFamily: '"Inter", "Roboto", sans-serif',
    color: '#f8fafc',
}));

const GlassCard = styled(Paper)(({ theme }) => ({
    background: 'rgba(30, 41, 59, 0.7)', // Dark glass
    backdropFilter: 'blur(12px)',
    borderRadius: '12px',
    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
    padding: theme.spacing(2),
    height: '100%',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#f8fafc',
}));

const MetricCard = styled(GlassCard)(() => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
    transition: 'transform 0.2s ease-in-out',
    '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.2)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
    },
}));

const ControlBar = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(1.5, 2),
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(2),
    marginBottom: theme.spacing(3),
    background: 'rgba(30, 41, 59, 0.7)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0px 2px 10px rgba(0,0,0,0.1)',
    flexWrap: 'wrap',
}));

// --- Mock Data ---

const sourceData = [
    { name: 'Vehicular Emissions', value: 40, color: '#64b5f6' }, // Lighter blue
    { name: 'Road/Const. Dust', value: 25, color: '#ffb74d' }, // Lighter orange
    { name: 'Stubble Burning', value: 20, color: '#e57373' }, // Lighter red
    { name: 'Others (Ind/Dom)', value: 15, color: '#bdbdbd' }, // Lighter gray
];

const forecastData = [
    { time: 'Now', value: 380 },
    { time: '4h', value: 390 },
    { time: '8h', value: 400 },
    { time: '12h', value: 410 },
    { time: '16h', value: 415 },
    { time: '20h', value: 420 }, // Peak
    { time: '24h', value: 400 },
    { time: '28h', value: 380 },
];

const interventions = [
    { id: 1, title: 'Ban on C&D Activities', status: 'Active', type: 'public' },
    { id: 2, title: 'Odd-Even Scheme', status: 'Standby', type: 'traffic' },
    { id: 3, title: 'Water Sprinkling', status: 'Active', type: 'municipal' },
];

// --- Main Component ---

export function PolicyDashboardPage() {
    const [isPlaying, setIsPlaying] = useState(false);
    const [timelineValue, setTimelineValue] = useState(30); // Represents "Now"

    return (
        <DashboardContainer>
            {/* Header Section */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CloudQueue sx={{ fontSize: 40, color: '#64b5f6' }} />
                    <Box>
                        <Typography variant="h5" fontWeight="700" color="#f8fafc">
                            Delhi NCR Air Quality Governance
                        </Typography>
                        <Typography variant="body2" color="#94a3b8">
                            Central Pollution Control Board • Command Center
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    <Chip
                        icon={<Wifi sx={{ fontSize: 16 }} />}
                        label="Live Data Feed"
                        color="error"
                        variant="outlined"
                        size="small"
                        sx={{ borderColor: '#ef5350', color: '#ef5350', bgcolor: 'rgba(239, 83, 80, 0.1)' }}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, textAlign: 'right' }}>
                        <Box>
                            <Typography variant="subtitle2" fontWeight="600" color="#f8fafc">Rajesh Kumar</Typography>
                            <Typography variant="caption" color="#94a3b8">Nodal Officer</Typography>
                        </Box>
                        <Avatar sx={{ bgcolor: '#f57c00' }}>RK</Avatar>
                    </Box>
                </Box>
            </Box>

            {/* Control Bar */}
            <ControlBar>
                <Button
                    startIcon={<CalendarToday />}
                    variant="outlined"
                    sx={{ color: '#cbd5e1', borderColor: 'rgba(255,255,255,0.2)', textTransform: 'none', '&:hover': { borderColor: 'rgba(255,255,255,0.4)' } }}
                >
                    Today, Nov 14
                </Button>

                <FormControl size="small" sx={{ minWidth: 120 }}>
                    <Select
                        defaultValue="pm25"
                        sx={{
                            borderRadius: '8px',
                            bgcolor: 'rgba(255,255,255,0.05)',
                            color: '#f8fafc',
                            '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' },
                            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#64b5f6' },
                            '.MuiSvgIcon-root': { color: '#cbd5e1' }
                        }}
                    >
                        <MenuItem value="pm25">PM 2.5</MenuItem>
                        <MenuItem value="pm10">PM 10</MenuItem>
                        <MenuItem value="no2">NO2</MenuItem>
                    </Select>
                </FormControl>

                <Button
                    startIcon={<LocationOn />}
                    variant="outlined"
                    sx={{ color: '#cbd5e1', borderColor: 'rgba(255,255,255,0.2)', textTransform: 'none', '&:hover': { borderColor: 'rgba(255,255,255,0.4)' } }}
                >
                    Delhi (NCT)
                </Button>

                <Box sx={{ flexGrow: 1 }} />

                <Stack direction="row" spacing={1} sx={{ bgcolor: 'rgba(255,255,255,0.05)', p: 0.5, borderRadius: '8px' }}>
                    <Button
                        size="small"
                        variant="contained"
                        sx={{ bgcolor: '#64b5f6', color: '#0f172a', boxShadow: '0 2px 4px rgba(0,0,0,0.2)', textTransform: 'none', '&:hover': { bgcolor: '#42a5f5' } }}
                    >
                        Real-time
                    </Button>
                    <Button
                        size="small"
                        sx={{ color: '#94a3b8', textTransform: 'none' }}
                    >
                        Forecast
                    </Button>
                </Stack>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
                    <Typography variant="body2" color="#94a3b8">Status:</Typography>
                    <Chip
                        icon={<Warning />}
                        label="GRAP Stage IV: Severe+"
                        sx={{
                            bgcolor: 'rgba(211, 47, 47, 0.2)',
                            color: '#ef5350',
                            fontWeight: 'bold',
                            border: '1px solid rgba(239, 83, 80, 0.3)'
                        }}
                    />
                </Box>
            </ControlBar>

            {/* KPI Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                {/* AQI Card */}
                <Grid size={{ xs: 12, md: 3 }}>
                    <MetricCard>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box>
                                <Typography variant="caption" color="#94a3b8" fontWeight="600">AVG AQI (24H)</Typography>
                                <Typography variant="h3" fontWeight="800" sx={{ mt: 1, color: '#f8fafc' }}>412</Typography>
                            </Box>
                            <IconButton size="small" sx={{ bgcolor: 'rgba(211, 47, 47, 0.1)', color: '#ef5350' }}>
                                <Warning fontSize="small" />
                            </IconButton>
                        </Box>
                        <Box sx={{ mt: 2 }}>
                            <Chip label="SEVERE" size="small" sx={{ bgcolor: '#c62828', color: '#fff', fontWeight: 'bold', borderRadius: '4px' }} />
                        </Box>
                    </MetricCard>
                </Grid>

                {/* Primary Pollutant */}
                <Grid size={{ xs: 12, md: 3 }}>
                    <MetricCard>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box>
                                <Typography variant="caption" color="#94a3b8" fontWeight="600">PRIMARY POLLUTANT</Typography>
                                <Typography variant="h4" fontWeight="700" sx={{ mt: 1, color: '#f8fafc' }}>PM 2.5</Typography>
                                <Typography variant="body2" color="#94a3b8" sx={{ mt: 0.5 }}>Conc: 285 µg/m³</Typography>
                            </Box>
                            <IconButton size="small" sx={{ bgcolor: 'rgba(33, 150, 243, 0.1)', color: '#64b5f6' }}>
                                <Air fontSize="small" />
                            </IconButton>
                        </Box>
                    </MetricCard>
                </Grid>

                {/* Active Stations */}
                <Grid size={{ xs: 12, md: 3 }}>
                    <MetricCard>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box>
                                <Typography variant="caption" color="#94a3b8" fontWeight="600">ACTIVE STATIONS</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 1 }}>
                                    <Typography variant="h4" fontWeight="700" sx={{ color: '#f8fafc' }}>38</Typography>
                                    <Typography variant="h6" color="#94a3b8">/ 40</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                                    <CheckCircle sx={{ fontSize: 16, color: '#66bb6a' }} />
                                    <Typography variant="caption" color="#66bb6a" fontWeight="600">95% Uptime</Typography>
                                </Box>
                            </Box>
                            <IconButton size="small" sx={{ bgcolor: 'rgba(76, 175, 80, 0.1)', color: '#66bb6a' }}>
                                <Wifi fontSize="small" />
                            </IconButton>
                        </Box>
                    </MetricCard>
                </Grid>

                {/* Forecast */}
                <Grid size={{ xs: 12, md: 3 }}>
                    <MetricCard>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box>
                                <Typography variant="caption" color="#94a3b8" fontWeight="600">FORECAST (TOMORROW)</Typography>
                                <Typography variant="h4" fontWeight="700" sx={{ mt: 1, color: '#f8fafc' }}>395</Typography>
                                <Typography variant="body2" sx={{ color: '#ef5350', fontWeight: '600', mt: 0.5 }}>Very Poor</Typography>
                            </Box>
                            <IconButton size="small" sx={{ bgcolor: 'rgba(255, 152, 0, 0.1)', color: '#ffb74d' }}>
                                <TrendingDown fontSize="small" />
                            </IconButton>
                        </Box>
                    </MetricCard>
                </Grid>
            </Grid>

            {/* Main Content Area */}
            <Grid container spacing={3}>
                {/* Left Column: Map */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Paper
                        sx={{
                            height: '600px',
                            borderRadius: '16px',
                            overflow: 'hidden',
                            position: 'relative',
                            boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.2)',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        {/* Map Overlay Controls */}
                        <Box
                            sx={{
                                position: 'absolute',
                                top: 16,
                                right: 16,
                                zIndex: 1000,
                                bgcolor: 'rgba(15, 23, 42, 0.8)',
                                backdropFilter: 'blur(10px)',
                                p: 2,
                                borderRadius: '12px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                minWidth: 200,
                                color: '#f8fafc'
                            }}
                        >
                            <Typography variant="subtitle2" fontWeight="700" sx={{ mb: 1 }}>LAYERS</Typography>
                            <Stack spacing={1}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <input type="checkbox" checked readOnly style={{ accentColor: '#64b5f6' }} />
                                    <Typography variant="body2">Stations</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <input type="checkbox" checked readOnly style={{ accentColor: '#64b5f6' }} />
                                    <Typography variant="body2">Heatmap Overlay</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <input type="checkbox" style={{ accentColor: '#64b5f6' }} />
                                    <Typography variant="body2">Fire Hotspots</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <input type="checkbox" style={{ accentColor: '#64b5f6' }} />
                                    <Typography variant="body2">Traffic Zones</Typography>
                                </Box>
                            </Stack>
                        </Box>

                        {/* Map Component */}
                        <DelhiMapboxMap />

                        {/* Timeline Overlay */}
                        <Box
                            sx={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                bgcolor: 'rgba(15, 23, 42, 0.9)',
                                backdropFilter: 'blur(10px)',
                                p: 2,
                                borderTop: '1px solid rgba(255,255,255,0.1)',
                                zIndex: 1000,
                                color: '#f8fafc'
                            }}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="caption" color="#94a3b8">-48 Hours</Typography>
                                <Typography variant="caption" color="#64b5f6" fontWeight="bold">Now (14:00)</Typography>
                                <Typography variant="caption" color="#94a3b8">+72 Hours (Forecast)</Typography>
                            </Box>
                            <Slider
                                value={timelineValue}
                                onChange={(_, v) => setTimelineValue(v as number)}
                                sx={{
                                    color: '#64b5f6',
                                    '& .MuiSlider-rail': { opacity: 0.3 }
                                }}
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                                <Button
                                    startIcon={isPlaying ? <Pause /> : <PlayArrow />}
                                    onClick={() => setIsPlaying(!isPlaying)}
                                    size="small"
                                    sx={{ textTransform: 'none', color: '#f8fafc' }}
                                >
                                    {isPlaying ? 'Pause Timelapse' : 'Play Timelapse'}
                                </Button>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>

                {/* Right Column: Analytics & Insights */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Stack spacing={3}>
                        {/* Source Apportionment */}
                        <GlassCard>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <PieChart style={{ fontSize: 20, color: '#7986cb' }} />
                                    <Typography variant="h6" fontWeight="700">Source Apportionment</Typography>
                                </Box>
                                <Button size="small" sx={{ textTransform: 'none', color: '#64b5f6' }}>View Detailed Report</Button>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Box sx={{ width: '50%', height: 160, position: 'relative' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={sourceData}
                                                innerRadius={40}
                                                outerRadius={60}
                                                paddingAngle={5}
                                                dataKey="value"
                                                stroke="none"
                                            >
                                                {sourceData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: '50%',
                                            left: '50%',
                                            transform: 'translate(-50%, -50%)',
                                            textAlign: 'center'
                                        }}
                                    >
                                        <Typography variant="caption" color="#94a3b8">Top Source</Typography>
                                        <Typography variant="subtitle2" fontWeight="bold" color="#64b5f6">Vehicular</Typography>
                                    </Box>
                                </Box>

                                <Box sx={{ width: '50%' }}>
                                    {sourceData.map((item) => (
                                        <Box key={item.name} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                                                <Typography variant="caption" color="#94a3b8">{item.name}</Typography>
                                            </Box>
                                            <Typography variant="caption" fontWeight="bold" color="#f8fafc">{item.value}%</Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        </GlassCard>

                        {/* Insight Box */}
                        <Paper
                            sx={{
                                p: 2,
                                bgcolor: 'rgba(255, 152, 0, 0.1)',
                                border: '1px solid rgba(255, 152, 0, 0.2)',
                                borderRadius: '8px',
                                display: 'flex',
                                gap: 2
                            }}
                        >
                            <InfoOutlined sx={{ color: '#ffb74d' }} />
                            <Typography variant="body2" color="#ffb74d">
                                <strong>Insight:</strong> Stubble burning contribution has increased by 5% in the last 12 hours due to wind direction shift.
                            </Typography>
                        </Paper>

                        {/* 72-Hour Forecast */}
                        <GlassCard>
                            <Typography variant="h6" fontWeight="700" sx={{ mb: 2 }}>72-Hour Forecast</Typography>
                            <Box sx={{ height: 150, width: '100%' }}>
                                <ResponsiveContainer>
                                    <LineChart data={forecastData}>
                                        <XAxis dataKey="time" hide />
                                        <YAxis hide domain={['dataMin - 20', 'dataMax + 20']} />
                                        <RechartsTooltip
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', backgroundColor: '#1e293b', color: '#f8fafc' }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="value"
                                            stroke="#ef5350"
                                            strokeWidth={3}
                                            dot={{ r: 4, fill: '#ef5350', strokeWidth: 2, stroke: '#fff' }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                                <Chip label="Risk: High accumulation tonight" size="small" sx={{ bgcolor: 'rgba(211, 47, 47, 0.2)', color: '#ef5350', fontSize: '0.7rem' }} />
                                <Chip label="Wind: Calm (<5km/h)" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: '#94a3b8', fontSize: '0.7rem' }} />
                            </Box>
                        </GlassCard>

                        {/* Active Interventions */}
                        <GlassCard>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Security sx={{ color: '#90a4ae' }} />
                                    <Typography variant="h6" fontWeight="700">Active Interventions</Typography>
                                </Box>
                                <Chip label="GRAP IV" size="small" sx={{ bgcolor: '#c62828', color: '#fff', fontWeight: 'bold' }} />
                            </Box>

                            <Stack spacing={2}>
                                {interventions.map((item) => (
                                    <Box
                                        key={item.id}
                                        sx={{
                                            p: 1.5,
                                            bgcolor: 'rgba(255,255,255,0.03)',
                                            borderRadius: '8px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            border: '1px solid rgba(255,255,255,0.05)'
                                        }}
                                    >
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight="600" color="#f8fafc">{item.title}</Typography>
                                            <Typography variant="caption" color="#94a3b8">Public projects included</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.status === 'Active' ? '#66bb6a' : '#ffa726' }} />
                                            <Typography
                                                variant="caption"
                                                fontWeight="600"
                                                color={item.status === 'Active' ? '#66bb6a' : '#ffa726'}
                                            >
                                                {item.status}
                                            </Typography>
                                        </Box>
                                    </Box>
                                ))}
                            </Stack>
                        </GlassCard>
                    </Stack>
                </Grid>
            </Grid >
        </DashboardContainer >
    );
}
