# Smart City Dashboard

A comprehensive real-time monitoring and management platform for smart city infrastructure, providing intelligent insights for environmental monitoring, traffic management, parking systems, security, and citizen services.

## Overview

The Smart City Dashboard is a modern web application built for the Smart India Hackathon (SIH) that integrates multiple city services into a unified platform. It leverages real-time data analytics, AI-powered insights, and 3D visualization to help city administrators make informed decisions.

## Key Features

### Environmental Monitoring
- Real-time Air Quality Index (AQI) tracking with multi-city support
- Temperature, humidity, and CO2 level monitoring
- Weather data integration via OpenWeatherMap API
- Historical data analysis and trend visualization
- ML-based AQI prediction models

### Traffic & Transportation
- Live traffic analytics across multiple city locations
- Intelligent traffic pattern recognition
- Camera-based monitoring system
- Ambulance detection and priority routing
- Traffic congestion alerts and predictions

### Parking Management
- Real-time parking availability tracking
- Interactive parking grid visualization
- License plate recognition integration
- Parking event monitoring and synchronization
- Historical occupancy analytics

### Smart Alerts System
- Multi-metric threshold monitoring
- Automated alert generation and prioritization
- n8n workflow integration for alert processing
- Email and SMS notification support
- Real-time alert simulation for testing

### City Updates & Services
- Local news feed integration
- Business promotions and submissions
- Community announcements
- Event notifications

### Security & Infrastructure
- Streetlight monitoring and analytics
- Security system integration
- Hazard reporting and tracking
- 3D campus visualization with sensor data

### AI-Powered Assistance
- Google Gemini AI integration for intelligent queries
- Context-aware chat assistant
- Voice assistant with multi-language support
- Web search capabilities for real-time information

## Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type-safe development
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Animations and transitions

### UI Components
- **Material-UI (MUI)** - Component library
- **Radix UI** - Headless UI components
- **Shadcn/ui** - Custom component system
- **Lucide React** - Icon system

### Data Visualization
- **Nivo** - Interactive charts (line, bar, pie, heatmap)
- **Recharts** - Additional charting library
- **Chart.js** - Canvas-based charts
- **React Three Fiber** - 3D visualization with Three.js

### Mapping & Geolocation
- **Leaflet** - Interactive maps
- **React Leaflet** - React bindings for Leaflet
- **Google Maps API** - Advanced mapping features

### Backend Services
- **Supabase** - Database and authentication
- **EmailJS** - Email notifications
- **n8n** - Workflow automation
- **TensorFlow.js** - Machine learning models

### External APIs
- Google Gemini AI
- OpenWeatherMap
- World Air Quality Index (WAQI)
- NewsData.io
- Google Maps

## Project Structure

```
SIH_BRAVO6/
├── src/
│   ├── components/       # React components
│   │   ├── alerts/       # Alert system components
│   │   ├── analytics/    # Data visualization components
│   │   ├── auth/         # Authentication components
│   │   ├── chat/         # AI chat assistant
│   │   ├── city-updates/ # News and updates
│   │   ├── layout/       # App layout components
│   │   ├── metrics/      # Metric display components
│   │   ├── parking/      # Parking system components
│   │   ├── settings/     # Settings components
│   │   ├── ui/           # Reusable UI components
│   │   └── visualizations/ # Chart components
│   ├── contexts/         # React context providers
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility libraries
│   ├── pages/            # Route pages
│   ├── services/         # API and business logic
│   │   └── ml/           # Machine learning models
│   ├── styles/           # CSS files
│   ├── types/            # TypeScript type definitions
│   └── utils/            # Helper functions
├── public/               # Static assets
├── supabase/             # Supabase migrations and functions
└── docs/                 # Documentation

```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account and project
- API keys for external services (see Environment Variables)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/samsaturn007-git/SIH_BRAVO6.git
cd SIH_BRAVO6
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your API keys:
```env
# Required
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_key
VITE_GEMINI_API_KEY=your_gemini_api_key

# Optional
VITE_WAQI_API_KEY=your_waqi_key
VITE_OPENWEATHER_API_KEY=your_openweather_key
VITE_NEWSDATA_API_KEY=your_newsdata_key
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_USER_ID=your_emailjs_user_id
VITE_N8N_WEBHOOK_URL=your_n8n_webhook_url
```

4. Set up Supabase database:
```bash
# Run migrations in your Supabase project
# Apply files from supabase/migrations/ in order
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Quick Start with Simulation

To quickly test the alert simulation system:
```bash
./start-simulation.sh
```

This will:
- Install dependencies if needed
- Create `.env` file from template
- Start the dev server
- Open the alerts page with simulation panel

## Available Scripts

- `npm run dev` - Start development server on port 5173
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Key Pages

- `/` - Home page with overview
- `/dashboard` - Main dashboard with environmental metrics
- `/alerts` - Real-time alert monitoring and simulation
- `/analytics` - Advanced data analytics and visualizations
- `/parking` - Parking management system
- `/traffic` - Traffic monitoring and camera feeds
- `/city-updates` - News and community updates
- `/settings` - User preferences and configuration

## Features in Detail

### Authentication System
- Secure login and registration
- Session management with Supabase Auth
- Protected routes
- User profile management

### Real-Time Data Processing
- Live sensor data streaming
- WebSocket connections for instant updates
- Efficient state management with React Context
- Optimized re-rendering strategies

### AI Integration
- Natural language queries via Gemini AI
- Context-aware responses based on current city data
- Voice commands and text-to-speech
- Multi-language support (English, Hindi, Marathi)

### 3D Visualization
- Interactive campus map using Three.js
- Real-time sensor placement visualization
- Day/night cycle simulation
- Performance-optimized rendering

## API Integration

The dashboard integrates with multiple external services:

- **Supabase**: Database, authentication, real-time subscriptions
- **Google Gemini**: AI-powered insights and chat
- **OpenWeatherMap**: Weather data and forecasts
- **WAQI**: Air quality monitoring
- **NewsData**: Local news feeds
- **n8n**: Workflow automation for alerts
- **EmailJS**: Email notifications

## Database Schema

Key tables in Supabase:
- `users` - User accounts and profiles
- `alerts` - System alerts and notifications
- `alert_metrics` - Metric thresholds and configurations
- `parking_events` - Parking occupancy events
- `n8n_logs` - Webhook integration logs
- `emails` - Email notification tracking

## Contributing

This project was developed for the Smart India Hackathon. For contributions:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## Development Team

**Team BRAVO6** - Smart India Hackathon 2025

## License

This project is private and developed for SIH competition purposes.

## Support

For issues and questions:
- Check existing documentation
- Review the codebase comments
- Contact the development team

## Acknowledgments

- Smart India Hackathon organizers
- Open source libraries and frameworks used
- API providers for their services
