# UrbanX Smart City Dashboard

<div align="center">

**A Comprehensive Real-Time Urban Intelligence Platform**

[![Smart India Hackathon 2025](https://img.shields.io/badge/SIH-2025-blue)](https://www.sih.gov.in/)
[![React](https://img.shields.io/badge/React-18.2.0-61dafb?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3.2-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646cff?logo=vite)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-Private-red)](LICENSE)

</div>

---

## 📋 Overview

**UrbanX Smart City Dashboard** is an advanced urban management platform developed for Smart India Hackathon (SIH) 2025 by **Team BRAVO6**. This comprehensive solution integrates multiple city services into a unified, intelligent platform that leverages real-time data analytics, AI-powered insights, CPCB pollution data integration, evidence-based policy simulation, and advanced 3D visualization to empower city administrators with actionable intelligence.

The platform combines environmental monitoring, traffic management, parking systems, security infrastructure, and citizen services with cutting-edge technologies including TensorFlow.js for ML predictions, Google Gemini AI for intelligent assistance, and CPCB-compliant pollution source apportionment analysis.

---

## ✨ Key Features

### 🌍 Environmental Monitoring & Pollution Analysis
- **Real-time AQI Tracking**: Multi-city air quality monitoring with CPCB data integration
- **CPCB Source Apportionment**: Scientifically-backed pollution source identification (PM2.5, PM10, NO₂, SO₂, CO, O₃)
- **Zone-wise Analysis**: Region-specific pollution tracking across Delhi NCR with 50+ monitoring stations
- **Environmental Metrics**: Temperature, humidity, CO₂ levels, and comprehensive weather data
- **Historical Trends**: Advanced data visualization with trend analysis and forecasting
- **ML-Powered Predictions**: TensorFlow.js-based AQI prediction models
- **Correlation Analysis**: Multi-pollutant correlation matrices for pattern identification

### 🏛️ Evidence-Based Policy Management
- **AI Policy Generation**: Gemini AI-powered policy recommendations based on pollution data
- **Source-Targeted Interventions**: Data-driven policy measures targeting dominant pollution sources
- **Interactive Simulation**: Real-time policy impact simulation with adjustable parameters
- **Data Validation**: Comprehensive validation chains ensuring policy credibility
- **Evidence Documentation**: Complete evidence trails linking policies to CPCB data
- **Impact Assessment**: Quantitative analysis of policy effectiveness and ROI
- **PDF Export**: Professional policy document generation with charts and evidence

### 🚗 Traffic & Transportation Intelligence
- **Real-Time Traffic Analytics**: Live traffic flow monitoring across multiple city zones
- **Intelligent Pattern Recognition**: AI-based traffic pattern analysis and predictions
- **Camera Monitoring**: Multi-camera feed integration with video analytics
- **Ambulance Detection**: Priority routing system for emergency vehicles
- **Congestion Management**: Predictive alerts and alternative route suggestions
- **Delhi NCR Integration**: Comprehensive traffic visualization on Mapbox

### 🅿️ Smart Parking Management
- **Live Availability Tracking**: Real-time parking space occupancy monitoring
- **Interactive Grid Visualization**: 3D parking lot visualization with space status
- **License Plate Recognition**: Automated vehicle entry/exit tracking
- **Event Synchronization**: Real-time parking event processing
- **Occupancy Analytics**: Historical data analysis and pattern detection
- **Booking System**: Advanced parking reservation capabilities

### 🔔 Smart Alert System
- **Multi-Metric Monitoring**: Threshold-based monitoring for 15+ environmental parameters
- **Intelligent Prioritization**: AI-powered alert severity classification
- **n8n Workflow Integration**: Automated alert processing and routing
- **Multi-Channel Notifications**: Email (EmailJS) and SMS delivery
- **Real-Time Simulation**: Testing environment for alert scenarios
- **Alert Dashboard**: Comprehensive alert management interface

### 🏙️ City Updates & Citizen Services
- **News Integration**: Local and national news aggregation
- **Business Portal**: Business submission and promotion management
- **Community Announcements**: Public service announcements and updates
- **Event Management**: City event calendar and notifications
- **Hazard Reporting**: Citizen-driven hazard reporting with image upload

### 🔐 Security & Infrastructure Management
- **Streetlight Monitoring**: City-wide streetlight status tracking and analytics
- **Energy Optimization**: Power consumption analysis and recommendations
- **Security Integration**: Multi-layer security system monitoring
- **Hazard Tracking**: Real-time hazard location and status management
- **3D Campus Visualization**: Interactive 3D models with sensor overlays (Three.js/React Three Fiber)

### 🤖 AI-Powered Intelligence Assistant
- **Google Gemini Integration**: Advanced natural language query processing
- **Context-Aware Responses**: City data-informed intelligent answers
- **Voice Assistant**: Multi-language voice command support (English, Hindi, Marathi)
- **Web Search**: Real-time information retrieval and synthesis
- **Conversational AI**: Natural dialogue for complex data queries

---

## 🛠️ Technology Stack

### Frontend Framework & Core
| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.2.0 | UI framework with hooks and context |
| **TypeScript** | 5.3.2 | Type-safe development |
| **Vite** | 5.4.19 | Lightning-fast build tool and dev server |
| **React Router DOM** | 6.20.0 | Client-side routing and navigation |

### Styling & UI Components
| Technology | Purpose |
|------------|---------|
| **Tailwind CSS** | Utility-first styling framework |
| **Material-UI (MUI)** | Comprehensive React component library |
| **Radix UI** | Headless, accessible UI primitives |
| **Shadcn/ui** | Custom component system |
| **Framer Motion** | Advanced animations and transitions |
| **Lucide React** | Beautiful, consistent icon system |
| **Heroicons** | Additional SVG icons |

### Data Visualization & Charts
| Library | Use Case |
|---------|----------|
| **Nivo** | Interactive charts (line, bar, pie, heatmap) |
| **Recharts** | Responsive charting library |
| **Chart.js** | Canvas-based chart rendering |
| **React Three Fiber** | 3D visualization with Three.js integration |
| **@react-three/drei** | Three.js helpers and abstractions |

### Mapping & Geolocation
| Technology | Purpose |
|------------|---------|
| **Leaflet** | Open-source interactive maps |
| **React Leaflet** | React bindings for Leaflet |
| **Mapbox GL** | Advanced vector tile mapping |
| **React Map GL** | React wrapper for Mapbox |
| **Google Maps API** | Location services and geocoding |

### Backend Services & Databases
| Service | Purpose |
|---------|---------|
| **Supabase** | PostgreSQL database, authentication, real-time subscriptions |
| **Mongoose** | MongoDB object modeling |
| **n8n Integration** | Workflow automation for alerts and notifications |

### AI & Machine Learning
| Technology | Purpose |
|------------|---------|
| **Google Gemini AI** | Advanced language model for intelligent assistance |
| **TensorFlow.js** | Browser-based ML model execution |

### External APIs & Integrations
| API | Purpose |
|-----|---------|
| **CPCB Data** | Official pollution monitoring data |
| **Google Gemini** | AI-powered insights and chat |
| **OpenWeatherMap** | Weather data and forecasts |
| **World Air Quality Index (WAQI)** | Global AQI data |
| **NewsData.io** | News aggregation |
| **EmailJS** | Email notification service |
| **Google Maps** | Mapping and geolocation |

### Development & Build Tools
| Tool | Purpose |
|------|---------|
| **ESLint** | Code quality and consistency |
| **PostCSS** | CSS transformations |
| **Autoprefixer** | CSS vendor prefixing |
| **esbuild** | Fast JavaScript bundling |

---

## 📁 Project Architecture

```
urbanx-air-quality/
├── 📂 src/
│   ├── 📂 components/              # React components (modular architecture)
│   │   ├── 📂 3d/                  # Three.js 3D visualizations
│   │   ├── 📂 alerts/              # Alert system UI components
│   │   ├── 📂 analytics/           # Data visualization components
│   │   │   ├── AmbulanceDetection.tsx
│   │   │   ├── CameraMonitoring.tsx
│   │   │   ├── DelhiNCRPollutionMap.tsx
│   │   │   ├── EnvironmentalHealthMap.tsx
│   │   │   └── ...
│   │   ├── 📂 auth/                # Authentication components
│   │   ├── 📂 chat/                # AI chat assistant UI
│   │   ├── 📂 city-updates/        # News and updates components
│   │   ├── 📂 layout/              # App layout (Sidebar, Header, etc.)
│   │   ├── 📂 metrics/             # Metric display components
│   │   ├── 📂 parking/             # Parking system UI
│   │   ├── 📂 policy/              # Policy management components
│   │   │   ├── CorrelationEvidencePanel.tsx
│   │   │   ├── DataValidationPanel.tsx
│   │   │   ├── EvidenceChainViewer.tsx
│   │   │   └── SavedPoliciesView.tsx
│   │   ├── 📂 settings/            # Settings and preferences
│   │   ├── 📂 ui/                  # Reusable UI primitives
│   │   └── 📂 visualizations/      # Advanced chart components
│   │
│   ├── 📂 contexts/                # React Context providers
│   │   ├── AuthContext.tsx         # Authentication state
│   │   ├── CityContext.tsx         # City selection state
│   │   ├── MapViewContext.tsx      # Map view state
│   │   ├── SettingsContext.tsx     # User settings
│   │   └── ThemeContext.tsx        # Dark/light mode
│   │
│   ├── 📂 pages/                   # Route-level pages
│   │   ├── DashboardPage.tsx       # Main environmental dashboard
│   │   ├── AnalyticsPage.tsx       # Advanced analytics
│   │   ├── SourceIdentificationPage.tsx  # CPCB pollution analysis
│   │   ├── PolicyDashboardPage.tsx       # Policy management
│   │   ├── PolicyCreationPage.tsx        # AI policy generation
│   │   ├── CameraMonitoringPage.tsx      # Traffic cameras
│   │   ├── ParkingPage.tsx               # Parking management
│   │   ├── HazardsPage.tsx               # Hazard tracking
│   │   ├── CityUpdatesPage.tsx           # News and updates
│   │   ├── ImplementationPage.tsx        # Policy implementation
│   │   ├── SettingsPage.tsx              # User settings
│   │   └── ...
│   │
│   ├── 📂 services/                # Business logic & API integrations
│   │   ├── aqi.ts                  # AQI data fetching
│   │   ├── cpcbPollution.ts        # CPCB data center integration
│   │   ├── cpcbApportionment.ts    # Source apportionment data
│   │   ├── policySimulation.ts     # Policy impact simulation
│   │   ├── aiPolicyAnalysis.ts     # Gemini AI policy analysis
│   │   ├── gemini.ts               # Gemini AI integration
│   │   ├── smartAlerts.ts          # Alert system logic
│   │   ├── n8nIntegration.ts       # Workflow automation
│   │   ├── parking.ts              # Parking management
│   │   ├── traffic.ts              # Traffic analytics
│   │   ├── camera.ts               # Camera monitoring
│   │   ├── streetlight.ts          # Streetlight management
│   │   ├── hazards.ts              # Hazard reporting
│   │   ├── auth.ts                 # Authentication service
│   │   ├── email.ts                # Email notifications
│   │   ├── sms.ts                  # SMS notifications
│   │   ├── news.ts                 # News aggregation
│   │   └── 📂 ml/                  # ML models (TensorFlow.js)
│   │
│   ├── 📂 data/                    # Static data & configurations
│   │   ├── cpcbDataCenters.ts      # CPCB monitoring stations
│   │   ├── localNews.ts            # News feed configuration
│   │   └── staticPromotions.ts     # Promotions data
│   │
│   ├── 📂 hooks/                   # Custom React hooks
│   │   ├── useGeolocation.ts       # Geolocation hook
│   │   └── useNotifications.ts     # Notification hook
│   │
│   ├── 📂 lib/                     # Utility libraries
│   │   ├── supabase.ts             # Supabase client setup
│   │   ├── db.ts                   # Database utilities
│   │   ├── maps.ts                 # Map utilities
│   │   └── utils.ts                # General utilities
│   │
│   ├── 📂 types/                   # TypeScript type definitions
│   ├── 📂 styles/                  # Global CSS styles
│   ├── 📂 theme/                   # Theme configuration
│   ├── App.tsx                     # Main app component
│   ├── main.tsx                    # Application entry point
│   └── index.css                   # Global styles
│
├── 📂 public/                      # Static assets
│   ├── 📂 avatars/                 # User avatars
│   ├── 📂 sounds/                  # Notification sounds
│   └── 📂 assets/                  # Images and media
│
├── 📂 supabase/                    # Supabase backend
│   ├── 📂 migrations/              # Database migrations
│   └── 📂 functions/               # Edge functions
│
├── 📄 package.json                 # Dependencies & scripts
├── 📄 tsconfig.json                # TypeScript configuration
├── 📄 vite.config.ts               # Vite build configuration
├── 📄 tailwind.config.cjs          # Tailwind CSS configuration
├── 📄 eslint.config.js             # ESLint rules
├── 📄 components.json              # Shadcn/ui configuration
└── 📄 README.md                    # This file
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **npm** 9.x or higher (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))
- **Supabase Account** ([Sign up](https://supabase.com/))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/samsaturn007-git/urbanx-air-quality.git
   cd urbanx-air-quality
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```bash
   touch .env
   ```
   
   Add the following environment variables:
   ```env
   # Supabase Configuration (Required)
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

   # Google Services (Required)
   VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   VITE_GEMINI_API_KEY=your_gemini_api_key

   # Weather & AQI APIs (Optional but recommended)
   VITE_WAQI_API_KEY=your_waqi_api_key
   VITE_OPENWEATHER_API_KEY=your_openweather_api_key

   # News Integration (Optional)
   VITE_NEWSDATA_API_KEY=your_newsdata_api_key

   # Notification Services (Optional)
   VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
   VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
   VITE_EMAILJS_USER_ID=your_emailjs_user_id

   # Workflow Automation (Optional)
   VITE_N8N_WEBHOOK_URL=your_n8n_webhook_url
   ```

4. **Set up Supabase database**
   
   - Create a new project on [Supabase](https://supabase.com/)
   - Navigate to SQL Editor in your Supabase dashboard
   - Run the migration files from `supabase/migrations/` in order
   - Enable Row Level Security (RLS) policies as needed

5. **Start the development server**
   ```bash
   npm run dev
   ```
   
   The application will be available at **`http://localhost:5173`**

### Quick Start Options

#### Option 1: Full Development Setup
```bash
npm run dev
```
Navigate to `http://localhost:5173` to access the dashboard.

#### Option 2: Production Build
```bash
npm run build
npm run preview
```

#### Option 3: Alert Simulation Mode
For testing the alert system:
```bash
./start-simulation.sh
```
This automatically:
- Installs dependencies
- Creates `.env` from template
- Starts dev server
- Opens alerts page with simulation panel

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite development server on port 5173 |
| `npm run build` | Build production-ready application |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint code quality checks |

---

## 🗺️ Application Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Landing page with platform overview |
| `/login` | Login | User authentication |
| `/signup` | Sign Up | New user registration |
| `/dashboard` | Dashboard | Main environmental monitoring dashboard |
| `/source-identification` | Source ID | CPCB-based pollution source analysis |
| `/policy-dashboard` | Policy Dashboard | Policy management and creation hub |
| `/policy-creation` | Policy Creator | AI-powered policy generation |
| `/implementation` | Implementation | Policy tracking and progress |
| `/analytics` | Analytics | Advanced data analytics and visualizations |
| `/parking` | Parking | Real-time parking management |
| `/camera-monitoring` | Cameras | Traffic camera monitoring system |
| `/city-updates` | City Updates | News, events, and announcements |
| `/hazards` | Hazards | Hazard reporting and tracking |
| `/settings` | Settings | User preferences and configuration |
| `/delhi-ncr-map` | Delhi Map | Interactive Delhi NCR pollution map |

---

## 🎯 Key Features in Detail

### 🌡️ Environmental Dashboard
The **DashboardPage** provides comprehensive environmental monitoring:
- Real-time AQI from 50+ CPCB monitoring stations
- Temperature and humidity tracking with visualizations
- Multiple visualization types (gauge, line chart, heatmap)
- Zone-wise pollution comparison
- Historical trend analysis
- ML-powered AQI predictions

### 🔬 Source Identification System
The **SourceIdentificationPage** leverages CPCB data for:
- Scientific source apportionment analysis
- Multi-pollutant correlation matrices
- Dominant pollution source identification
- Evidence-based recommendations
- Interactive data exploration
- Historical pollution trends
- Export functionality for reports

### 🏛️ Policy Management Platform
The **Policy Dashboard** and **Creation Pages** provide:
- AI-generated policy recommendations (Gemini AI)
- Source-targeted intervention strategies
- Real-time impact simulation
- Evidence chain documentation
- Data validation and credibility scoring
- Interactive scenario comparison
- Professional PDF export with charts

### 🅿️ Parking Intelligence
The **ParkingPage** features:
- 3D interactive parking grid
- Real-time occupancy tracking
- License plate recognition
- Historical analytics
- Booking management
- Event synchronization

### 📹 Camera Monitoring
The **CameraMonitoringPage** includes:
- Multi-camera feed display
- Ambulance detection AI
- Traffic flow analysis
- Incident detection
- Recording and playback

### 🔔 Smart Alert System
Real-time monitoring and alerting:
- 15+ environmental parameter monitoring
- Configurable thresholds per metric
- AI-powered priority classification
- n8n workflow integration
- Multi-channel delivery (Email, SMS)
- Alert simulation environment
- Historical alert analytics

### 🤖 AI Chat Assistant
Powered by Google Gemini:
- Natural language queries about city data
- Context-aware responses
- Voice command support (English, Hindi, Marathi)
- Web search integration
- Conversational memory
- Real-time data access

---

## 🗄️ Database Schema

### Supabase Tables

#### `users`
User accounts and profiles
```sql
- id (uuid, primary key)
- email (text, unique)
- full_name (text)
- avatar_url (text)
- role (text)
- created_at (timestamp)
```

#### `alerts`
System alerts and notifications
```sql
- id (uuid, primary key)
- metric_name (text)
- severity (text)
- message (text)
- threshold_value (numeric)
- current_value (numeric)
- location (text)
- status (text)
- created_at (timestamp)
- resolved_at (timestamp)
```

#### `alert_metrics`
Metric thresholds and configurations
```sql
- id (uuid, primary key)
- name (text)
- category (text)
- threshold_value (numeric)
- comparison_operator (text)
- enabled (boolean)
- notification_channels (jsonb)
```

#### `parking_events`
Parking occupancy events
```sql
- id (uuid, primary key)
- parking_id (text)
- spot_id (text)
- event_type (text: 'occupied' | 'available')
- vehicle_plate (text)
- timestamp (timestamp)
- location (geography)
```

#### `hazard_reports`
Citizen-reported hazards
```sql
- id (uuid, primary key)
- type (text)
- description (text)
- severity (text)
- location (geography)
- status (text)
- images (text[])
- reported_by (uuid, foreign key)
- created_at (timestamp)
```

#### `n8n_logs`
Webhook integration logs
```sql
- id (uuid, primary key)
- webhook_type (text)
- payload (jsonb)
- response (jsonb)
- status (text)
- created_at (timestamp)
```

#### `emails`
Email notification tracking
```sql
- id (uuid, primary key)
- recipient (text)
- subject (text)
- template_id (text)
- status (text)
- sent_at (timestamp)
```

---

## 🔧 Configuration

### TypeScript Configuration
The project uses strict TypeScript configuration (`tsconfig.json`):
- Strict null checks
- No implicit any
- ESNext module system
- Path aliases (`@/` maps to `src/`)

### Vite Configuration
Key configurations in `vite.config.ts`:
- React plugin with Fast Refresh
- Path aliases for clean imports
- Asset optimization
- MUI optimization
- Environment variable prefix: `VITE_`

### Tailwind Configuration
Custom theme in `tailwind.config.cjs`:
- Custom color palette
- Dark mode support (class-based)
- Custom animations
- Extended spacing and sizing

---

## 🔌 API Integration Details

### CPCB Data Integration
- **Real-time Data**: 50+ monitoring stations across Delhi NCR
- **Pollutants**: PM2.5, PM10, NO₂, SO₂, CO, O₃
- **Update Frequency**: Every 15 minutes
- **Historical Data**: Up to 6 months of historical readings

### Google Gemini AI
- **Model**: Gemini 1.5 Pro
- **Use Cases**: Policy generation, chat assistance, data analysis
- **Rate Limits**: Configured with exponential backoff
- **Context**: Includes current city data for informed responses

### Supabase
- **Real-time Subscriptions**: WebSocket-based live data
- **Authentication**: JWT-based with session management
- **Storage**: File uploads for hazard images
- **Row Level Security**: Fine-grained access control

### n8n Workflow Automation
- **Alert Processing**: Automated alert triage and routing
- **Notification Delivery**: Multi-channel notification dispatch
- **Data Aggregation**: Scheduled data collection tasks

---

## 🎨 Theme System

The application supports comprehensive theming:

### Dark Mode
- Automatically detects system preference
- Manual toggle in settings
- Persistent across sessions
- Smooth transitions

### Customization
Users can customize:
- Color scheme (predefined palettes)
- Data refresh intervals
- Notification preferences
- Dashboard layout
- Chart visualization types

---

## 📊 Data Flow Architecture

```
┌─────────────────┐
│   External APIs │
│  (CPCB, Weather)│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Data Services  │ ← Services layer fetches and processes data
│  (src/services) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Supabase DB   │ ← Persistent storage with real-time sync
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ React Contexts  │ ← Global state management
│ (Auth, City,    │
│  Theme, etc.)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Components    │ ← UI rendering with hooks
│   & Pages       │
└─────────────────┘
```

---

## 🧪 Testing & Simulation

### Alert Simulation
Test the alert system without real data:
1. Navigate to `/alerts`
2. Enable simulation mode
3. Configure thresholds
4. Trigger simulated alerts
5. Monitor n8n webhook delivery

### Policy Simulation
Test policy impact:
1. Go to `/source-identification`
2. Select a monitoring station
3. Choose pollution sources
4. Adjust intervention parameters
5. View real-time impact projections

---

## 🚀 Deployment

### Vercel Deployment (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Configure Environment Variables**
   Add all `VITE_*` variables in Vercel dashboard

### Manual Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy the `dist/` folder** to your hosting provider

### Environment Variables for Production
Ensure all required environment variables are set:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_GOOGLE_MAPS_API_KEY`
- `VITE_GEMINI_API_KEY`

---

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

### Development Workflow

1. **Fork the repository**
   ```bash
   git clone https://github.com/your-username/urbanx-air-quality.git
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make your changes**
   - Follow existing code style
   - Add comments for complex logic
   - Update documentation if needed

4. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```

5. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```

6. **Open a Pull Request**

### Code Style Guidelines
- Use TypeScript for type safety
- Follow React best practices (hooks, functional components)
- Use meaningful variable and function names
- Add JSDoc comments for complex functions
- Keep components small and focused
- Use Tailwind classes for styling

### Commit Message Convention
```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Format code
refactor: Refactor code
test: Add tests
chore: Update dependencies
```

---

## 👥 Development Team

**Team BRAVO6** - Smart India Hackathon 2025

This project represents months of dedicated work combining expertise in:
- Full-stack web development
- Environmental data science
- AI/ML engineering
- Urban planning and policy
- UI/UX design

---

## 📝 License

This project is developed for the **Smart India Hackathon 2025** competition.

**Copyright © 2025 Team BRAVO6. All rights reserved.**

This software is private and proprietary. Unauthorized copying, distribution, or use of this software is strictly prohibited without explicit permission from the development team.

---

## 🙏 Acknowledgments

- **Smart India Hackathon** organizers for this opportunity
- **CPCB** (Central Pollution Control Board) for pollution monitoring data
- **Open Source Community** for the amazing libraries and tools
- **Google** for Gemini AI and Maps APIs
- **Supabase** for the backend infrastructure
- **Vercel** for hosting platform

### Key Libraries & Frameworks
Special thanks to the maintainers of:
- React, TypeScript, Vite
- TailwindCSS, Material-UI, Radix UI
- Nivo, Recharts, Chart.js
- Three.js, React Three Fiber
- Leaflet, Mapbox GL
- Framer Motion
- TensorFlow.js

---

## 📞 Support & Contact

### For Issues
- Check existing [documentation](README.md)
- Review codebase comments
- Contact the development team

### For Collaboration
- GitHub: [@samsaturn007-git](https://github.com/samsaturn007-git)
- Repository: [urbanx-air-quality](https://github.com/samsaturn007-git/urbanx-air-quality)

---

## 🔮 Future Roadmap

### Planned Features
- [ ] Mobile application (React Native)
- [ ] Advanced ML models for prediction
- [ ] Integration with more city services
- [ ] Public API for third-party developers
- [ ] Blockchain-based policy verification
- [ ] IoT sensor network integration
- [ ] Citizen mobile app for reporting
- [ ] Multi-language support expansion

### Under Development
- Enhanced 3D visualization capabilities
- Predictive maintenance for infrastructure
- Advanced traffic flow optimization
- Integration with emergency services
- Expanded AI policy recommendations

---

<div align="center">

**Built with ❤️ by Team BRAVO6 for Smart India Hackathon 2025**

[![GitHub stars](https://img.shields.io/github/stars/samsaturn007-git/urbanx-air-quality?style=social)](https://github.com/samsaturn007-git/urbanx-air-quality)
[![GitHub forks](https://img.shields.io/github/forks/samsaturn007-git/urbanx-air-quality?style=social)](https://github.com/samsaturn007-git/urbanx-air-quality)

</div>
