import { PolicyImplementation, AIInsight, FieldObservation, PolicyReview } from './policyImplementation';

const GEMINI_API_KEY = import.meta.env.DEV ? import.meta.env.VITE_GEMINI_API_KEY : undefined;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

interface GeminiResponse {
  candidates: {
    content: {
      parts: {
        text: string;
      }[];
    };
  }[];
}

async function callGeminiAPI(prompt: string): Promise<string> {
  try {
    if (!GEMINI_API_KEY) throw new Error('Gemini integration is not configured');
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
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data: GeminiResponse = await response.json();
    return data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error('Gemini API call failed:', error);
    throw error;
  }
}

export async function analyzeImplementationPerformance(
  implementation: PolicyImplementation
): Promise<AIInsight> {
  const completedMilestones = implementation.milestones.filter(m => m.status === 'completed').length;
  const totalMilestones = implementation.milestones.length;
  const delayedMilestones = implementation.milestones.filter(m => m.status === 'delayed').length;
  
  const performanceMetrics = implementation.performanceIndicators.map(pi => ({
    name: pi.name,
    current: pi.currentValue,
    target: pi.targetValue,
    unit: pi.unit,
    achievement: ((pi.currentValue / pi.targetValue) * 100).toFixed(1) + '%',
    trend: pi.trend
  }));

  const prompt = `As an expert in government policy implementation and environmental management, analyze this air quality policy implementation:

Policy: ${implementation.policyTitle}
Location: ${implementation.station}
Phase: ${implementation.currentPhase}
Progress: ${implementation.overallProgress}%
Compliance Score: ${implementation.complianceScore}%

Milestones: ${completedMilestones}/${totalMilestones} completed, ${delayedMilestones} delayed

Performance Indicators:
${performanceMetrics.map(pm => `- ${pm.name}: ${pm.current} ${pm.unit} (Target: ${pm.target} ${pm.unit}, Achievement: ${pm.achievement}, Trend: ${pm.trend})`).join('\n')}

Environmental Impact:
- Baseline AQI: ${implementation.environmentalImpact.baselineAQI}
- Current AQI: ${implementation.environmentalImpact.currentAQI}
- Target AQI: ${implementation.environmentalImpact.targetAQI}
- Improvement Rate: ${implementation.environmentalImpact.improvementRate}%

Status Flags:
- On Track: ${implementation.isOnTrack}
- Has Blockers: ${implementation.hasBlockers}
- Requires Intervention: ${implementation.requiresIntervention}

Provide a concise analysis (max 200 words) covering:
1. Overall performance assessment
2. Key strengths and concerns
3. Specific actionable recommendations (3-4 points)
4. Priority level for intervention (low/medium/high/critical)

Format: Return JSON with structure: {"analysis": "...", "recommendations": ["...", "..."], "priority": "..."}`;

  try {
    const response = await callGeminiAPI(prompt);
    
    
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    let parsedResponse;
    
    if (jsonMatch) {
      parsedResponse = JSON.parse(jsonMatch[0]);
    } else {
      
      parsedResponse = {
        analysis: response,
        recommendations: [
          "Continue monitoring key performance indicators",
          "Strengthen stakeholder engagement",
          "Address identified blockers promptly"
        ],
        priority: "medium"
      };
    }

    const insight: AIInsight = {
      id: `ai-${implementation.id}-${Date.now()}`,
      generatedDate: new Date(),
      category: 'performance',
      title: 'Policy Implementation Performance Analysis',
      analysis: parsedResponse.analysis,
      dataPoints: performanceMetrics.map(pm => ({
        metric: pm.name,
        value: `${pm.current} ${pm.unit} (${pm.achievement})`
      })),
      confidence: 85,
      recommendations: parsedResponse.recommendations,
      priority: (parsedResponse.priority as AIInsight['priority']) || 'medium'
    };

    return insight;
  } catch (error) {
    console.error('Error analyzing implementation:', error);
    
    
    return generateFallbackPerformanceInsight(implementation, performanceMetrics);
  }
}

export async function analyzeComplianceStatus(
  implementation: PolicyImplementation,
  observations: FieldObservation[]
): Promise<AIInsight> {
  const criticalObservations = observations.filter(o => o.severity === 'critical' || o.severity === 'major').length;
  const openIssues = observations.filter(o => o.status === 'open' || o.status === 'investigating').length;
  
  const nonCompliantIndicators = implementation.performanceIndicators.filter(
    pi => pi.currentValue < pi.complianceThreshold
  );

  const prompt = `Analyze compliance status for this environmental policy implementation:

Policy: ${implementation.policyTitle}
Overall Compliance Score: ${implementation.complianceScore}%

Field Observations:
- Total: ${observations.length}
- Critical/Major Issues: ${criticalObservations}
- Open Issues: ${openIssues}

Non-Compliant Performance Indicators:
${nonCompliantIndicators.map(pi => 
  `- ${pi.name}: ${pi.currentValue} ${pi.unit} (Threshold: ${pi.complianceThreshold} ${pi.unit})`
).join('\n') || 'All indicators within compliance thresholds'}

Recent Observations:
${observations.slice(0, 3).map(o => 
  `- [${o.severity}] ${o.description.substring(0, 100)}...`
).join('\n')}

Provide compliance analysis (max 150 words) with:
1. Compliance status assessment
2. Critical compliance gaps
3. Recommendations for achieving full compliance
4. Risk level (low/medium/high/critical)

Format: Return JSON with structure: {"analysis": "...", "recommendations": ["...", "..."], "priority": "..."}`;

  try {
    const response = await callGeminiAPI(prompt);
    
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    let parsedResponse;
    
    if (jsonMatch) {
      parsedResponse = JSON.parse(jsonMatch[0]);
    } else {
      parsedResponse = {
        analysis: response,
        recommendations: [
          "Address critical field observations",
          "Enhance monitoring of non-compliant indicators",
          "Strengthen enforcement mechanisms"
        ],
        priority: criticalObservations > 0 ? "high" : "medium"
      };
    }

    const insight: AIInsight = {
      id: `ai-${implementation.id}-${Date.now()}`,
      generatedDate: new Date(),
      category: 'compliance',
      title: 'Compliance Status Analysis',
      analysis: parsedResponse.analysis,
      dataPoints: [
        { metric: 'Compliance Score', value: `${implementation.complianceScore}%` },
        { metric: 'Critical Issues', value: criticalObservations.toString() },
        { metric: 'Open Issues', value: openIssues.toString() },
        { metric: 'Non-Compliant Indicators', value: nonCompliantIndicators.length.toString() }
      ],
      confidence: 80,
      recommendations: parsedResponse.recommendations,
      priority: (parsedResponse.priority as AIInsight['priority']) || 'medium'
    };

    return insight;
  } catch (error) {
    console.error('Error analyzing compliance:', error);
    return generateFallbackComplianceInsight(implementation, observations, criticalObservations);
  }
}

export async function generateImpactAssessment(
  implementation: PolicyImplementation,
  reviews: PolicyReview[]
): Promise<AIInsight> {
  const { environmentalImpact } = implementation;
  const aqiImprovement = environmentalImpact.baselineAQI - environmentalImpact.currentAQI;
  const targetAchievement = ((environmentalImpact.baselineAQI - environmentalImpact.currentAQI) / 
                            (environmentalImpact.baselineAQI - environmentalImpact.targetAQI)) * 100;

  const latestReview = reviews.sort((a, b) => b.conductedDate.getTime() - a.conductedDate.getTime())[0];

  const prompt = `Assess the environmental impact of this air quality policy:

Policy: ${implementation.policyTitle}
Implementation Duration: ${Math.floor((Date.now() - implementation.initiationDate.getTime()) / (1000 * 60 * 60 * 24))} days

Environmental Impact:
- Baseline AQI: ${environmentalImpact.baselineAQI}
- Current AQI: ${environmentalImpact.currentAQI}
- Target AQI: ${environmentalImpact.targetAQI}
- AQI Improvement: ${aqiImprovement} points
- Target Achievement: ${targetAchievement.toFixed(1)}%

Pollutant Reductions:
${environmentalImpact.pollutantReductions.map(pr => {
  const reduction = ((pr.baseline - pr.current) / pr.baseline * 100).toFixed(1);
  return `- ${pr.pollutant}: ${pr.baseline} → ${pr.current} (${reduction}% reduction)`;
}).join('\n')}

${latestReview ? `Latest Review Findings:
Strengths: ${latestReview.findings.strengths.join(', ')}
Weaknesses: ${latestReview.findings.weaknesses.join(', ')}
Overall Rating: ${latestReview.overallRating}/100` : ''}

Provide impact assessment (max 180 words):
1. Overall environmental impact evaluation
2. Achievement against targets
3. Areas needing improvement
4. Recommendations to maximize impact

Format: Return JSON with structure: {"analysis": "...", "recommendations": ["...", "..."], "priority": "..."}`;

  try {
    const response = await callGeminiAPI(prompt);
    
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    let parsedResponse;
    
    if (jsonMatch) {
      parsedResponse = JSON.parse(jsonMatch[0]);
    } else {
      parsedResponse = {
        analysis: response,
        recommendations: [
          "Intensify interventions in underperforming areas",
          "Scale up successful measures",
          "Enhance real-time monitoring capabilities"
        ],
        priority: targetAchievement < 50 ? "high" : "medium"
      };
    }

    const insight: AIInsight = {
      id: `ai-${implementation.id}-${Date.now()}`,
      generatedDate: new Date(),
      category: 'impact',
      title: 'Environmental Impact Assessment',
      analysis: parsedResponse.analysis,
      dataPoints: [
        { metric: 'AQI Improvement', value: `${aqiImprovement} points` },
        { metric: 'Target Achievement', value: `${targetAchievement.toFixed(1)}%` },
        { metric: 'Current AQI', value: environmentalImpact.currentAQI.toString() },
        { metric: 'Improvement Rate', value: `${environmentalImpact.improvementRate}%` }
      ],
      confidence: 88,
      recommendations: parsedResponse.recommendations,
      priority: (parsedResponse.priority as AIInsight['priority']) || 'medium'
    };

    return insight;
  } catch (error) {
    console.error('Error generating impact assessment:', error);
    return generateFallbackImpactInsight(implementation, aqiImprovement, targetAchievement);
  }
}

export async function identifyRisks(implementation: PolicyImplementation): Promise<AIInsight> {
  const delayedMilestones = implementation.milestones.filter(m => m.status === 'delayed');
  const blockedMilestones = implementation.milestones.filter(m => m.status === 'blocked');
  const decliningIndicators = implementation.performanceIndicators.filter(pi => pi.trend === 'declining');

  const prompt = `Identify risks and challenges in this policy implementation:

Policy: ${implementation.policyTitle}
Phase: ${implementation.currentPhase}
Progress: ${implementation.overallProgress}%

Issues:
- Delayed Milestones: ${delayedMilestones.length}
${delayedMilestones.map(m => `  * ${m.title}: ${m.assignedDepartment}`).join('\n')}

- Blocked Milestones: ${blockedMilestones.length}
${blockedMilestones.map(m => `  * ${m.title}: ${m.blockers?.join(', ')}`).join('\n')}

- Declining Performance Indicators: ${decliningIndicators.length}
${decliningIndicators.map(pi => `  * ${pi.name}: ${pi.currentValue} ${pi.unit} (trending down)`).join('\n')}

Existing Risks:
${implementation.risks.map(r => `- [${r.riskType}] ${r.description} (${r.status})`).join('\n') || 'No risks recorded'}

Status: ${implementation.isOnTrack ? 'On track' : 'Off track'}, Blockers: ${implementation.hasBlockers}, Intervention needed: ${implementation.requiresIntervention}

Identify and analyze risks (max 180 words):
1. Critical risks requiring immediate attention
2. Potential future challenges
3. Risk mitigation strategies
4. Priority level

Format: Return JSON with structure: {"analysis": "...", "recommendations": ["...", "..."], "priority": "..."}`;

  try {
    const response = await callGeminiAPI(prompt);
    
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    let parsedResponse;
    
    if (jsonMatch) {
      parsedResponse = JSON.parse(jsonMatch[0]);
    } else {
      parsedResponse = {
        analysis: response,
        recommendations: [
          "Establish risk monitoring dashboard",
          "Develop contingency plans for identified risks",
          "Increase coordination between departments"
        ],
        priority: (delayedMilestones.length + blockedMilestones.length) > 2 ? "high" : "medium"
      };
    }

    const insight: AIInsight = {
      id: `ai-${implementation.id}-${Date.now()}`,
      generatedDate: new Date(),
      category: 'risk',
      title: 'Risk Identification and Analysis',
      analysis: parsedResponse.analysis,
      dataPoints: [
        { metric: 'Delayed Milestones', value: delayedMilestones.length.toString() },
        { metric: 'Blocked Milestones', value: blockedMilestones.length.toString() },
        { metric: 'Declining Indicators', value: decliningIndicators.length.toString() },
        { metric: 'Active Risks', value: implementation.risks.length.toString() }
      ],
      confidence: 82,
      recommendations: parsedResponse.recommendations,
      priority: (parsedResponse.priority as AIInsight['priority']) || 'medium'
    };

    return insight;
  } catch (error) {
    console.error('Error identifying risks:', error);
    return generateFallbackRiskInsight(implementation, delayedMilestones.length, blockedMilestones.length);
  }
}


function generateFallbackPerformanceInsight(
  implementation: PolicyImplementation,
  metrics: any[]
): AIInsight {
  const onTrackMetrics = metrics.filter(m => parseFloat(m.achievement) >= 80).length;
  const performanceRate = (onTrackMetrics / metrics.length) * 100;
  
  return {
    id: `ai-${implementation.id}-${Date.now()}`,
    generatedDate: new Date(),
    category: 'performance',
    title: 'Policy Implementation Performance Analysis',
    analysis: `The policy "${implementation.policyTitle}" is currently in ${implementation.currentPhase} phase with ${implementation.overallProgress}% overall progress. ${onTrackMetrics} out of ${metrics.length} performance indicators are meeting or exceeding targets (${performanceRate.toFixed(0)}%). ${implementation.isOnTrack ? 'The implementation is on track' : 'The implementation is facing delays'}.${implementation.hasBlockers ? ' Critical blockers have been identified that require immediate attention.' : ''} Current compliance score of ${implementation.complianceScore}% indicates ${implementation.complianceScore >= 85 ? 'strong' : 'moderate'} adherence to policy guidelines.`,
    dataPoints: metrics.map(pm => ({
      metric: pm.name,
      value: `${pm.current} ${pm.unit} (${pm.achievement})`
    })),
    confidence: 75,
    recommendations: [
      implementation.overallProgress < 50 ? 'Accelerate implementation efforts to meet timeline' : 'Maintain current implementation pace',
      'Enhance monitoring of underperforming indicators',
      'Strengthen stakeholder engagement and communication',
      'Address identified blockers through inter-departmental coordination'
    ].filter(Boolean),
    priority: implementation.requiresIntervention ? 'high' : (implementation.overallProgress < 40 ? 'medium' : 'low')
  };
}

function generateFallbackComplianceInsight(
  implementation: PolicyImplementation,
  observations: FieldObservation[],
  criticalCount: number
): AIInsight {
  return {
    id: `ai-${implementation.id}-${Date.now()}`,
    generatedDate: new Date(),
    category: 'compliance',
    title: 'Compliance Status Analysis',
    analysis: `Compliance assessment for "${implementation.policyTitle}" shows a score of ${implementation.complianceScore}%. ${criticalCount > 0 ? `${criticalCount} critical field observations require immediate attention.` : 'No critical compliance issues identified.'} ${observations.length} total field observations have been recorded, with ${observations.filter(o => o.status === 'open').length} still open. ${implementation.complianceScore >= 85 ? 'Overall compliance is satisfactory.' : 'Compliance improvements are needed to meet government standards.'}`,
    dataPoints: [
      { metric: 'Compliance Score', value: `${implementation.complianceScore}%` },
      { metric: 'Critical Issues', value: criticalCount.toString() },
      { metric: 'Open Issues', value: observations.filter(o => o.status === 'open').length.toString() }
    ],
    confidence: 78,
    recommendations: [
      'Conduct comprehensive compliance audit',
      'Implement corrective actions for non-compliant areas',
      'Enhance field monitoring and reporting',
      'Provide compliance training to implementation teams'
    ],
    priority: criticalCount > 0 ? 'critical' : (implementation.complianceScore < 70 ? 'high' : 'medium')
  };
}

function generateFallbackImpactInsight(
  implementation: PolicyImplementation,
  aqiImprovement: number,
  targetAchievement: number
): AIInsight {
  return {
    id: `ai-${implementation.id}-${Date.now()}`,
    generatedDate: new Date(),
    category: 'impact',
    title: 'Environmental Impact Assessment',
    analysis: `Environmental impact analysis for "${implementation.policyTitle}" shows ${aqiImprovement > 0 ? 'positive progress' : 'limited progress'} with ${Math.abs(aqiImprovement)} AQI points ${aqiImprovement > 0 ? 'improvement' : 'change'}. Current achievement is ${targetAchievement.toFixed(1)}% of the target. ${targetAchievement >= 75 ? 'The policy is demonstrating strong effectiveness.' : targetAchievement >= 50 ? 'Moderate effectiveness observed, with room for improvement.' : 'Policy effectiveness needs significant enhancement.'} Continued monitoring and potential adjustments may be required to achieve desired environmental outcomes.`,
    dataPoints: [
      { metric: 'AQI Improvement', value: `${aqiImprovement} points` },
      { metric: 'Target Achievement', value: `${targetAchievement.toFixed(1)}%` },
      { metric: 'Current AQI', value: implementation.environmentalImpact.currentAQI.toString() }
    ],
    confidence: 80,
    recommendations: [
      targetAchievement < 50 ? 'Review and adjust intervention strategies' : 'Scale successful interventions',
      'Deploy additional monitoring equipment in critical zones',
      'Enhance enforcement of policy guidelines',
      'Engage community stakeholders for better compliance'
    ],
    priority: targetAchievement < 40 ? 'high' : (targetAchievement < 70 ? 'medium' : 'low')
  };
}

function generateFallbackRiskInsight(
  implementation: PolicyImplementation,
  delayedCount: number,
  blockedCount: number
): AIInsight {
  const totalIssues = delayedCount + blockedCount;
  
  return {
    id: `ai-${implementation.id}-${Date.now()}`,
    generatedDate: new Date(),
    category: 'risk',
    title: 'Risk Identification and Analysis',
    analysis: `Risk assessment for "${implementation.policyTitle}" identifies ${totalIssues} implementation challenges: ${delayedCount} delayed milestones and ${blockedCount} blocked activities. ${totalIssues === 0 ? 'No significant risks detected at this time.' : totalIssues > 3 ? 'Multiple risks require coordinated mitigation efforts.' : 'Moderate risk level with manageable challenges.'} ${implementation.hasBlockers ? 'Critical blockers are impacting implementation progress.' : 'Implementation is proceeding without major blockers.'} ${implementation.requiresIntervention ? 'Immediate intervention recommended.' : 'Continue monitoring risk indicators.'}`,
    dataPoints: [
      { metric: 'Delayed Milestones', value: delayedCount.toString() },
      { metric: 'Blocked Milestones', value: blockedCount.toString() },
      { metric: 'Overall Risk Level', value: totalIssues > 3 ? 'High' : totalIssues > 1 ? 'Medium' : 'Low' }
    ],
    confidence: 76,
    recommendations: [
      'Establish weekly risk review meetings',
      'Develop contingency plans for critical milestones',
      'Increase inter-departmental coordination',
      'Allocate additional resources to high-risk areas'
    ],
    priority: totalIssues > 3 ? 'critical' : (totalIssues > 1 ? 'high' : 'medium')
  };
}
