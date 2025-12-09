import { useState, useCallback, useEffect } from "react";
import { EnhancedSidebar } from "./enhanced/EnhancedSidebar";
import { useCity } from "@/contexts/CityContext";
import { Header } from "./Header";
import { useTheme } from "@/contexts/ThemeContext";
import { useLocation } from "react-router-dom";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Start closed on mobile
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const { isDarkMode } = useTheme();
  const { selectedCity, setSelectedCity } = useCity();
  const location = useLocation();

  // Check if current page is map view
  const isMapView = location.pathname === '/map';

  // Handle responsive behavior
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  }, [isSidebarCollapsed]);

  const handleMobileSidebarToggle = useCallback(() => {
    setIsSidebarOpen(!isSidebarOpen);
  }, [isSidebarOpen]);

  // Calculate margin based on screen size and sidebar state
  const getMainMargin = () => {
    if (isMobile) return '0';
    return isSidebarCollapsed ? '72px' : '280px';
  };

  return (
    <div className={`h-screen flex flex-col bg-background text-foreground transition-colors duration-200 ${isDarkMode ? 'dark' : ''}`}>
      <div className="flex flex-1 overflow-hidden">
        <EnhancedSidebar 
          isOpen={isSidebarOpen} 
          onToggle={handleToggleSidebar} 
          selectedCity={selectedCity}
          onCitySelect={setSelectedCity}
          isCollapsed={isSidebarCollapsed}
        />
        <div className="flex-1 flex flex-col w-full min-w-0">
          <Header 
            onSidebarToggle={handleMobileSidebarToggle} 
            isSidebarCollapsed={isSidebarCollapsed}
            onToggleSidebar={handleToggleSidebar}
          />
          <main 
            className={`flex-1 layout-container transition-all duration-300 ${isMapView ? 'overflow-hidden' : 'overflow-y-auto'}`}
            style={{
              marginLeft: getMainMargin(),
              paddingTop: '64px',
              height: '100vh',
            }}
          >
            {isMapView ? (
              <div className="w-full h-full relative overflow-hidden">
                {children}
              </div>
            ) : (
              <div className="w-full max-w-full min-h-[calc(100vh-64px)] px-4 md:px-6 py-4">
                {children}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
