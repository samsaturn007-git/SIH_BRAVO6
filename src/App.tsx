import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from "./components/layout/Layout";
import { DashboardPage } from "./pages/DashboardPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { AlertsPage } from "./pages/AlertsPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { SettingsPage } from "./pages/SettingsPage";
import { HazardsPage } from "./pages/HazardsPage";
import { CityUpdatesPage } from "./pages/CityUpdatesPage";
import { SourceIdentificationPage } from "./pages/SourceIdentificationPage";
import { PolicyDashboardPage } from "./pages/PolicyDashboardPage";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CityProvider } from "./contexts/CityContext";
import { SettingsProvider } from "./contexts/SettingsContext";
import { MapViewProvider } from "./contexts/MapViewContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { MapView } from "./components/analytics/MapView";
import CameraMonitoringPage from "./pages/CameraMonitoringPage";
import AmbulanceDetection from './components/analytics/AmbulanceDetection';
import ParkingPage from './pages/ParkingPage';

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <SettingsProvider>
          <CityProvider>
            <MapViewProvider>
              <Routes>
                {/* Redirect root to login */}
                <Route path="/" element={<Navigate to="/login" replace />} />

                {/* Protected routes */}
                <Route
                  path="/source-identification"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <SourceIdentificationPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <DashboardPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/analytics"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <AnalyticsPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/map"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <MapView />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/policy-dashboard"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <PolicyDashboardPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/cameras"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <CameraMonitoringPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/ambulance"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <AmbulanceDetection />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/parking"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <ParkingPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/alerts"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <AlertsPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/city-updates"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <CityUpdatesPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hazards"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <HazardsPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <SettingsPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Routes>
            </MapViewProvider>
          </CityProvider>
        </SettingsProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
