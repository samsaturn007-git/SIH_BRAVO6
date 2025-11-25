interface CityContext {
  traffic: {
    congestion: string;
    averageSpeed: string;
    vehicleCount: string;
  };
  parking: {
    available: string;
    total: string;
    occupancy: string;
  };
  environment: {
    aqi: string;
    temperature: string;
    humidity: string;
  };
  streetlights: {
    working: string;
    faults: string;
    energy: string;
  };
}

// Mock responses based on keywords in the user's question
const getMockResponse = (message: string, city: string, context: CityContext): string => {
  const lowercaseMessage = message.toLowerCase();

  if (lowercaseMessage.includes('traffic')) {
    return `Currently in ${city}, the traffic congestion level is at ${context.traffic.congestion} with an average speed of ${context.traffic.averageSpeed}. There are approximately ${context.traffic.vehicleCount} vehicles in monitored areas. The congestion level indicates ${
      parseInt(context.traffic.congestion) > 60 ? 'heavy traffic conditions' : 'moderate to light traffic conditions'
    }.`;
  }

  if (lowercaseMessage.includes('parking')) {
    return `In ${city}, there are currently ${context.parking.available} parking spaces available out of a total of ${context.parking.total} spaces. The current occupancy rate is ${context.parking.occupancy}. ${
      parseInt(context.parking.occupancy) > 80 ? 'Parking is quite limited at the moment.' : 'There should be sufficient parking available.'
    }`;
  }

  if (lowercaseMessage.includes('environment') || lowercaseMessage.includes('weather') || lowercaseMessage.includes('aqi')) {
    return `The current environmental conditions in ${city} show an Air Quality Index (AQI) of ${context.environment.aqi}, temperature at ${context.environment.temperature}, and humidity at ${context.environment.humidity}. ${
      parseInt(context.environment.aqi) > 150 
        ? 'The air quality is concerning, it\'s recommended to limit outdoor activities.' 
        : 'The air quality is within acceptable ranges.'
    }`;
  }

  if (lowercaseMessage.includes('light') || lowercaseMessage.includes('streetlight')) {
    return `The street lighting system in ${city} is operating at ${context.streetlights.working} efficiency with ${context.streetlights.faults} reported faults. Current energy consumption is ${context.streetlights.energy}. ${
      parseInt(context.streetlights.working.replace('%', '')) > 95 
        ? 'The system is performing well.' 
        : 'Maintenance teams are working on addressing the reported issues.'
    }`;
  }

  if (lowercaseMessage.includes('overall') || lowercaseMessage.includes('summary')) {
    return `Here's a quick overview of ${city}:
- Traffic: ${parseInt(context.traffic.congestion) > 60 ? 'Heavy' : 'Moderate'} congestion at ${context.traffic.congestion}
- Parking: ${context.parking.available} spaces available (${context.parking.occupancy} occupied)
- Environment: AQI ${context.environment.aqi}, ${context.environment.temperature}
- Street Lights: ${context.streetlights.working} operational`;
  }

  return `I can help you with information about ${city}'s traffic conditions, parking availability, environmental metrics, and street lighting status. What specific information would you like to know?`;
};

export async function getChatResponse(message: string, city: string, context: CityContext) {
  try {
    // For now, use mock responses instead of API calls
    const response = getMockResponse(message, city, context);
    return response;
  } catch (error) {
    console.error('Error generating chat response:', error);
    throw new Error('Failed to generate response. Please try again.');
  }
}