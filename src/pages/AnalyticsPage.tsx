import { useEffect, useState } from 'react';

import { Card } from "@/components/ui/card";
import { EnvironmentalAnalytics } from "@/components/analytics/EnvironmentalAnalytics";
import { fetchEnvironmentalData } from "@/services/aqi";
import { useCity } from "@/contexts/CityContext";

type AnalyticsSection = 'environmental';

interface EnvironmentalData {
  current: {
    temperature: number;
    humidity: number;
    aqi: {
      value: number;
      category: string;
    };
    co2: number;
  };
}



const sections = [
  { id: 'environmental', label: 'Environmental' }
] as const;

export function AnalyticsPage() {
  const { selectedCity } = useCity();
  const [environmentalData, setEnvironmentalData] = useState<EnvironmentalData | null>(null);

  // Fetch data for the active section
  useEffect(() => {
    const fetchSectionData = async () => {
      if (!selectedCity) return;

      try {
        const eData = await fetchEnvironmentalData(selectedCity);
        setEnvironmentalData(eData);
      } catch (error) {
        console.error(`Error fetching environmental data:`, error);
      }
    };

    fetchSectionData();
  }, [selectedCity]);



  const renderAnalytics = () => {
    return <EnvironmentalAnalytics />;
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
        <h1 className="text-2xl sm:text-3xl font-bold">
          <span className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Environmental Analytics
          </span>
        </h1>
        <button
          className="px-3 sm:px-4 py-1.5 sm:py-2 bg-[#FF4560] hover:bg-[#FF3550] text-white rounded-lg flex items-center justify-center sm:justify-start gap-2 transition-colors text-sm sm:text-base w-full sm:w-auto"
          onClick={() => {
            // Generate environmental report
            const generateReport = () => {
              const now = new Date().toLocaleString();
              let reportContent = `Environmental Monitoring System Report\nGenerated on: ${now}\n\n`;

              reportContent += `Environmental Data Summary\n` +
                `Temperature: ${environmentalData?.current.temperature || 0}°C\n` +
                `Air Quality Index: ${environmentalData?.current.aqi.value || 0} (${environmentalData?.current.aqi.category || 'N/A'})\n` +
                `Humidity: ${environmentalData?.current.humidity || 0}%\n` +
                `CO₂ Levels: ${environmentalData?.current.co2 || 0} ppm\n`;

              // Create and download the report
              const blob = new Blob([reportContent], { type: 'text/plain' });
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `environmental-monitoring-report-${new Date().toISOString().split('T')[0]}.txt`;
              document.body.appendChild(a);
              a.click();
              window.URL.revokeObjectURL(url);
              document.body.removeChild(a);
            };

            generateReport();
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
          Download Report
        </button>
      </div>



      {/* Analytics Content */}
      <div className="mt-4 sm:mt-6">
        {renderAnalytics()}
      </div>
    </div>
  );
}