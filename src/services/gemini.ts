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

// Gemini API configuration
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'REDACTED';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

interface PolicyGenerationContext {
  stationName: string;
  currentAQI: number;
  predictedAQI: number;
  aqiReduction: number;
  pollutants: {
    name: string;
    current: number;
    predicted: number;
    reduction: number;
  }[];
  interventions: {
    name: string;
    changePercentage: number;
    category: string;
  }[];
  location: string;
  affectedPopulation: number;
  timeframe: string;
}

export async function generatePolicyWithGemini(context: PolicyGenerationContext) {
  const prompt = `You are an expert environmental policy maker and air quality specialist with deep knowledge of CPCB guidelines and Indian pollution control regulations. Generate a comprehensive, actionable air quality improvement policy document based on the following simulation data:

**CONTEXT:**
- Location: ${context.location}
- Monitoring Station: ${context.stationName}
- Affected Population: ${context.affectedPopulation.toLocaleString()} people
- Current Air Quality Index: ${context.currentAQI}
- Predicted AQI After Interventions: ${context.predictedAQI}
- Expected AQI Reduction: ${context.aqiReduction} points (${((context.aqiReduction / context.currentAQI) * 100).toFixed(1)}%)

**POLLUTANT IMPACTS:**
${context.pollutants.map(p => `- ${p.name}: ${p.current} → ${p.predicted} (${p.reduction > 0 ? '-' : '+'}${Math.abs(p.reduction).toFixed(1)})`).join('\n')}

**PROPOSED INTERVENTIONS:**
${context.interventions.map((i, idx) => `${idx + 1}. ${i.name}: ${i.changePercentage}% change (${i.category})`).join('\n')}

Generate a professional policy document with the following sections. Use scientific data, CPCB standards, and practical implementation strategies:

1. **POLICY OBJECTIVE** (2-3 sentences):
   - Clear, measurable goal statement
   - Alignment with National Clean Air Programme (NCAP)
   - Target AQI improvement and health benefits

2. **POLICY RECOMMENDATIONS** (4-6 recommendations):
   For each recommendation provide:
   - Title (action-oriented, specific)
   - Description (2-3 sentences explaining what, why, how)
   - Priority: critical/high/medium/low
   - Category: enforcement/infrastructure/awareness/technology/regulatory
   - Expected Impact (quantified where possible)
   - Timeframe (immediate/1-2 weeks/1-3 months/3-12 months)
   - Stakeholders (specific agencies/departments)
   - Key Performance Indicators (2-3 measurable KPIs)

3. **IMPLEMENTATION PLAN** (4 phases):
   Divide into sequential phases covering the full implementation lifecycle:
   - Phase 1: Immediate/Emergency Actions (0-2 weeks)
   - Phase 2: Short-term Measures (2 weeks - 3 months)
   - Phase 3: Medium-term Infrastructure (3-6 months)
   - Phase 4: Long-term Sustainability (6-12 months)
   
   For each phase:
   - Phase name with specific timeframe
   - Specific actions (3-5 per phase)
   - Required resources (technical, human, equipment)
   - Expected milestones and deliverables

4. **RISK ASSESSMENT & MITIGATION** (3-4 risks):
   For each risk:
   - Risk description
   - Likelihood: high/medium/low
   - Mitigation strategy (specific, actionable)

**IMPORTANT GUIDELINES:**
- Base all recommendations on the actual interventions proposed
- Use CPCB terminology and Indian context
- Be specific about Delhi NCR agencies (DPCC, CPCB, Traffic Police, Municipal Corporations)
- Include realistic timeframes based on Indian bureaucratic processes
- Consider political, social, and economic feasibility
- Reference relevant acts (Air Act 1981, Environment Protection Act 1986, Motor Vehicles Act)
- No generic statements - everything must be data-driven and actionable

Return ONLY a valid JSON object with this exact structure (no markdown, no code blocks, pure JSON):

{
  "objective": "string",
  "recommendations": [
    {
      "title": "string",
      "description": "string",
      "priority": "critical|high|medium|low",
      "category": "string",
      "expectedImpact": "string",
      "timeframe": "string",
      "stakeholders": ["string"],
      "kpis": ["string"]
    }
  ],
  "implementationPlan": [
    {
      "phase": "string",
      "actions": ["string"],
      "resources": ["string"]
    }
  ],
  "riskAssessment": [
    {
      "risk": "string",
      "likelihood": "high|medium|low",
      "mitigation": "string"
    }
  ]
}`;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    const generatedText = data.candidates[0].content.parts[0].text;
    
    // Clean up the response - remove markdown code blocks if present
    let cleanedText = generatedText.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/g, '');
    }
    
    // Parse the JSON response
    const policyContent = JSON.parse(cleanedText);
    
    return policyContent;
  } catch (error) {
    console.error('Error generating policy with Gemini:', error);
    // Fallback to a basic structure if API fails
    return generateFallbackPolicy(context);
  }
}

function generateFallbackPolicy(context: PolicyGenerationContext) {
  return {
    objective: `Reduce Air Quality Index from ${context.currentAQI} to ${context.predictedAQI} in ${context.location} through targeted interventions affecting key pollution sources, benefiting ${context.affectedPopulation.toLocaleString()} residents.`,
    recommendations: [
      {
        title: "Implement Proposed Interventions",
        description: `Execute the ${context.interventions.length} identified interventions to achieve ${context.aqiReduction} point AQI reduction through systematic source control.`,
        priority: "critical",
        category: "enforcement",
        expectedImpact: `${context.aqiReduction} point AQI reduction`,
        timeframe: context.timeframe,
        stakeholders: ["DPCC", "CPCB", "Municipal Corporation"],
        kpis: ["AQI reduction", "Compliance rate", "Pollutant concentration"]
      }
    ],
    implementationPlan: [
      {
        phase: "Phase 1: Immediate Actions (0-2 weeks)",
        actions: [
          "Deploy monitoring teams",
          "Issue compliance notices",
          "Begin enforcement activities"
        ],
        resources: [
          "Enforcement personnel",
          "Monitoring equipment",
          "Communication systems"
        ]
      }
    ],
    riskAssessment: [
      {
        risk: "Non-compliance by stakeholders",
        likelihood: "medium",
        mitigation: "Implement penalty mechanisms and regular monitoring"
      }
    ]
  };
}