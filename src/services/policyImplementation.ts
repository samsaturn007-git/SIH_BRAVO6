import { SavedPolicyMetadata } from './policyStorage';

const IMPLEMENTATION_STORAGE_KEY = 'policy_implementations';
const REVIEWS_STORAGE_KEY = 'policy_reviews';
const OBSERVATIONS_STORAGE_KEY = 'policy_observations';


export type ImplementationPhase = 
  | 'initiation'           
  | 'planning'             
  | 'deployment'           
  | 'monitoring'           
  | 'evaluation'           
  | 'adjustment'           
  | 'completion'           
  | 'archival';            

export type ComplianceStatus = 'compliant' | 'partial' | 'non-compliant' | 'under-review';

export interface Milestone {
  id: string;
  phase: ImplementationPhase;
  title: string;
  description: string;
  dueDate: Date;
  completedDate?: Date;
  status: 'pending' | 'in-progress' | 'completed' | 'delayed' | 'blocked';
  assignedDepartment: string;
  deliverables: string[];
  dependencies: string[]; 
  blockers?: string[];
}

export interface PerformanceIndicator {
  id: string;
  name: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  measurementFrequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  dataSource: string;
  lastUpdated: Date;
  trend: 'improving' | 'stable' | 'declining';
  complianceThreshold: number; 
}

export interface StakeholderEngagement {
  id: string;
  name: string;
  type: 'government-agency' | 'ngo' | 'community-group' | 'industry' | 'academic' | 'citizen';
  role: string;
  engagementLevel: 'high' | 'medium' | 'low';
  lastContactDate: Date;
  feedbackProvided: string[];
  concerns: string[];
  supportLevel: 'supportive' | 'neutral' | 'opposed';
}

export interface PolicyReview {
  id: string;
  implementationId: string;
  reviewType: 'periodic' | 'triggered' | 'audit' | 'impact-assessment';
  conductedDate: Date;
  conductedBy: string;
  reviewPeriod: { startDate: Date; endDate: Date };
  findings: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  recommendations: string[];
  complianceStatus: ComplianceStatus;
  overallRating: number; 
  nextReviewDate: Date;
  actionItems: {
    id: string;
    description: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    assignedTo: string;
    dueDate: Date;
    status: 'pending' | 'in-progress' | 'completed';
  }[];
}

export interface FieldObservation {
  id: string;
  implementationId: string;
  observationType: 'site-visit' | 'survey' | 'monitoring' | 'complaint' | 'feedback';
  observedDate: Date;
  location: string;
  observedBy: string;
  description: string;
  evidenceType: 'photo' | 'document' | 'measurement' | 'testimony';
  severity: 'info' | 'minor' | 'moderate' | 'major' | 'critical';
  status: 'open' | 'investigating' | 'resolved' | 'escalated';
  impactOnPolicy: string;
  correctiveActions?: string[];
  followUpRequired: boolean;
  followUpDate?: Date;
}

export interface RiskAssessment {
  id: string;
  riskType: 'operational' | 'environmental' | 'social' | 'technical' | 'regulatory';
  description: string;
  likelihood: 'very-low' | 'low' | 'medium' | 'high' | 'very-high';
  impact: 'negligible' | 'minor' | 'moderate' | 'major' | 'severe';
  riskScore: number; 
  mitigationStrategy: string;
  owner: string;
  status: 'identified' | 'mitigating' | 'mitigated' | 'accepted';
  reviewDate: Date;
}

export interface AIInsight {
  id: string;
  generatedDate: Date;
  category: 'performance' | 'compliance' | 'efficiency' | 'impact' | 'risk';
  title: string;
  analysis: string;
  dataPoints: { metric: string; value: string }[];
  confidence: number; 
  recommendations: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface PolicyImplementation {
  id: string;
  policyId: string;
  policyTitle: string;
  station: string;
  
  
  currentPhase: ImplementationPhase;
  initiationDate: Date;
  expectedCompletionDate: Date;
  actualCompletionDate?: Date;
  
  
  overallProgress: number; 
  milestones: Milestone[];
  
  
  performanceIndicators: PerformanceIndicator[];
  complianceScore: number; 
  
  
  stakeholders: StakeholderEngagement[];
  
  
  reviews: string[]; 
  observations: string[]; 
  
  
  risks: RiskAssessment[];
  
  
  aiInsights: AIInsight[];
  lastAIAnalysisDate?: Date;
  
  
  environmentalImpact: {
    baselineAQI: number;
    currentAQI: number;
    targetAQI: number;
    pollutantReductions: { pollutant: string; baseline: number; current: number; target: number }[];
    improvementRate: number; 
  };
  
  
  leadDepartment: string;
  supportingDepartments: string[];
  projectManager: string;
  
  
  implementationPlan: string; 
  reportingFrequency: 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly';
  lastReportDate: Date;
  nextReportDate: Date;
  
  
  isOnTrack: boolean;
  hasBlockers: boolean;
  requiresIntervention: boolean;
}


export function getImplementations(): PolicyImplementation[] {
  try {
    const stored = localStorage.getItem(IMPLEMENTATION_STORAGE_KEY);
    if (!stored) return [];
    
    const implementations = JSON.parse(stored);
    return implementations.map((impl: any) => ({
      ...impl,
      initiationDate: new Date(impl.initiationDate),
      expectedCompletionDate: new Date(impl.expectedCompletionDate),
      actualCompletionDate: impl.actualCompletionDate ? new Date(impl.actualCompletionDate) : undefined,
      lastReportDate: new Date(impl.lastReportDate),
      nextReportDate: new Date(impl.nextReportDate),
      lastAIAnalysisDate: impl.lastAIAnalysisDate ? new Date(impl.lastAIAnalysisDate) : undefined,
      milestones: impl.milestones.map((m: any) => ({
        ...m,
        dueDate: new Date(m.dueDate),
        completedDate: m.completedDate ? new Date(m.completedDate) : undefined
      })),
      performanceIndicators: impl.performanceIndicators.map((pi: any) => ({
        ...pi,
        lastUpdated: new Date(pi.lastUpdated)
      })),
      stakeholders: impl.stakeholders.map((s: any) => ({
        ...s,
        lastContactDate: new Date(s.lastContactDate)
      })),
      risks: impl.risks.map((r: any) => ({
        ...r,
        reviewDate: new Date(r.reviewDate)
      })),
      aiInsights: impl.aiInsights.map((ai: any) => ({
        ...ai,
        generatedDate: new Date(ai.generatedDate)
      }))
    }));
  } catch (error) {
    console.error('Error loading implementations:', error);
    return [];
  }
}

export function saveImplementation(implementation: PolicyImplementation): void {
  const implementations = getImplementations();
  const existingIndex = implementations.findIndex(i => i.id === implementation.id);
  
  if (existingIndex >= 0) {
    implementations[existingIndex] = implementation;
  } else {
    implementations.push(implementation);
  }
  
  localStorage.setItem(IMPLEMENTATION_STORAGE_KEY, JSON.stringify(implementations));
}

export function getReviews(implementationId?: string): PolicyReview[] {
  try {
    const stored = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!stored) return [];
    
    const reviews = JSON.parse(stored).map((review: any) => ({
      ...review,
      conductedDate: new Date(review.conductedDate),
      reviewPeriod: {
        startDate: new Date(review.reviewPeriod.startDate),
        endDate: new Date(review.reviewPeriod.endDate)
      },
      nextReviewDate: new Date(review.nextReviewDate),
      actionItems: review.actionItems.map((ai: any) => ({
        ...ai,
        dueDate: new Date(ai.dueDate)
      }))
    }));
    
    return implementationId 
      ? reviews.filter((r: PolicyReview) => r.implementationId === implementationId)
      : reviews;
  } catch (error) {
    console.error('Error loading reviews:', error);
    return [];
  }
}

export function saveReview(review: PolicyReview): void {
  const reviews = getReviews();
  const existingIndex = reviews.findIndex(r => r.id === review.id);
  
  if (existingIndex >= 0) {
    reviews[existingIndex] = review;
  } else {
    reviews.push(review);
  }
  
  localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
}

export function getObservations(implementationId?: string): FieldObservation[] {
  try {
    const stored = localStorage.getItem(OBSERVATIONS_STORAGE_KEY);
    if (!stored) return [];
    
    const observations = JSON.parse(stored).map((obs: any) => ({
      ...obs,
      observedDate: new Date(obs.observedDate),
      followUpDate: obs.followUpDate ? new Date(obs.followUpDate) : undefined
    }));
    
    return implementationId
      ? observations.filter((o: FieldObservation) => o.implementationId === implementationId)
      : observations;
  } catch (error) {
    console.error('Error loading observations:', error);
    return [];
  }
}

export function saveObservation(observation: FieldObservation): void {
  const observations = getObservations();
  const existingIndex = observations.findIndex(o => o.id === observation.id);
  
  if (existingIndex >= 0) {
    observations[existingIndex] = observation;
  } else {
    observations.push(observation);
  }
  
  localStorage.setItem(OBSERVATIONS_STORAGE_KEY, JSON.stringify(observations));
}


export function initializeImplementation(policy: SavedPolicyMetadata): PolicyImplementation {
  const now = new Date();
  const expectedCompletion = new Date(now);
  expectedCompletion.setMonth(expectedCompletion.getMonth() + 6); 
  
  
  const milestones: Milestone[] = [
    {
      id: `${policy.id}-m1`,
      phase: 'initiation',
      title: 'Policy Approval and Resource Allocation',
      description: 'Obtain formal approval and allocate necessary resources',
      dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), 
      status: 'completed',
      assignedDepartment: 'Environmental Department',
      deliverables: ['Approval Document', 'Resource Plan', 'Team Assignment'],
      dependencies: []
    },
    {
      id: `${policy.id}-m2`,
      phase: 'planning',
      title: 'Detailed Implementation Plan',
      description: 'Develop comprehensive action plan with timelines and responsibilities',
      dueDate: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000), 
      status: 'in-progress',
      assignedDepartment: 'Planning Division',
      deliverables: ['Implementation Plan', 'Risk Assessment', 'Communication Strategy'],
      dependencies: [`${policy.id}-m1`]
    },
    {
      id: `${policy.id}-m3`,
      phase: 'deployment',
      title: 'Field Deployment',
      description: 'Begin on-ground implementation of policy measures',
      dueDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000), 
      status: 'pending',
      assignedDepartment: 'Operations Team',
      deliverables: ['Deployment Report', 'Initial Measurements', 'Stakeholder Briefing'],
      dependencies: [`${policy.id}-m2`]
    },
    {
      id: `${policy.id}-m4`,
      phase: 'monitoring',
      title: 'Continuous Monitoring Phase',
      description: 'Monitor implementation effectiveness and collect data',
      dueDate: new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000), 
      status: 'pending',
      assignedDepartment: 'Monitoring Cell',
      deliverables: ['Monthly Reports', 'Performance Data', 'Issue Logs'],
      dependencies: [`${policy.id}-m3`]
    },
    {
      id: `${policy.id}-m5`,
      phase: 'evaluation',
      title: 'Mid-term Evaluation',
      description: 'Assess policy performance and impact',
      dueDate: new Date(now.getTime() + 150 * 24 * 60 * 60 * 1000), 
      status: 'pending',
      assignedDepartment: 'Evaluation Committee',
      deliverables: ['Evaluation Report', 'Impact Analysis', 'Recommendations'],
      dependencies: [`${policy.id}-m4`]
    },
    {
      id: `${policy.id}-m6`,
      phase: 'completion',
      title: 'Policy Completion and Handover',
      description: 'Complete implementation and document outcomes',
      dueDate: expectedCompletion,
      status: 'pending',
      assignedDepartment: 'Project Management Office',
      deliverables: ['Final Report', 'Lessons Learned', 'Sustainability Plan'],
      dependencies: [`${policy.id}-m5`]
    }
  ];
  
  
  const performanceIndicators: PerformanceIndicator[] = [
    {
      id: `${policy.id}-pi1`,
      name: 'Air Quality Index (AQI)',
      description: 'Overall air quality measurement',
      targetValue: policy.simulationResults.predictedAQI,
      currentValue: policy.currentSituation.aqi,
      unit: 'AQI',
      measurementFrequency: 'daily',
      dataSource: 'CPCB Monitoring Stations',
      lastUpdated: now,
      trend: 'stable',
      complianceThreshold: policy.simulationResults.predictedAQI + 10
    },
    {
      id: `${policy.id}-pi2`,
      name: 'PM2.5 Concentration',
      description: 'Fine particulate matter level',
      targetValue: policy.simulationResults?.impactedPollutants.find((p: any) => p.pollutant === 'PM2.5')?.predictedValue || 0,
      currentValue: policy.simulationResults?.impactedPollutants.find((p: any) => p.pollutant === 'PM2.5')?.originalValue || 0,
      unit: 'µg/m³',
      measurementFrequency: 'daily',
      dataSource: 'CPCB Monitoring Stations',
      lastUpdated: now,
      trend: 'stable',
      complianceThreshold: (policy.simulationResults?.impactedPollutants.find((p: any) => p.pollutant === 'PM2.5')?.predictedValue || 0) * 1.15
    },
    {
      id: `${policy.id}-pi3`,
      name: 'Implementation Coverage',
      description: 'Geographical area covered by policy',
      targetValue: 100,
      currentValue: 20,
      unit: '%',
      measurementFrequency: 'weekly',
      dataSource: 'Field Reports',
      lastUpdated: now,
      trend: 'improving',
      complianceThreshold: 80
    },
    {
      id: `${policy.id}-pi4`,
      name: 'Stakeholder Compliance',
      description: 'Percentage of stakeholders following policy guidelines',
      targetValue: 95,
      currentValue: 75,
      unit: '%',
      measurementFrequency: 'monthly',
      dataSource: 'Compliance Audits',
      lastUpdated: now,
      trend: 'improving',
      complianceThreshold: 85
    }
  ];
  
  
  const stakeholders: StakeholderEngagement[] = [
    {
      id: `${policy.id}-sh1`,
      name: 'Central Pollution Control Board',
      type: 'government-agency',
      role: 'Regulatory Oversight',
      engagementLevel: 'high',
      lastContactDate: now,
      feedbackProvided: [],
      concerns: [],
      supportLevel: 'supportive'
    },
    {
      id: `${policy.id}-sh2`,
      name: 'State Pollution Control Board',
      type: 'government-agency',
      role: 'Implementation Partner',
      engagementLevel: 'high',
      lastContactDate: now,
      feedbackProvided: [],
      concerns: [],
      supportLevel: 'supportive'
    },
    {
      id: `${policy.id}-sh3`,
      name: 'Municipal Corporation',
      type: 'government-agency',
      role: 'Local Implementation',
      engagementLevel: 'high',
      lastContactDate: now,
      feedbackProvided: [],
      concerns: [],
      supportLevel: 'supportive'
    },
    {
      id: `${policy.id}-sh4`,
      name: 'Environmental NGOs',
      type: 'ngo',
      role: 'Community Mobilization',
      engagementLevel: 'medium',
      lastContactDate: now,
      feedbackProvided: [],
      concerns: [],
      supportLevel: 'supportive'
    },
    {
      id: `${policy.id}-sh5`,
      name: 'Local Community Groups',
      type: 'community-group',
      role: 'Beneficiary and Feedback',
      engagementLevel: 'medium',
      lastContactDate: now,
      feedbackProvided: [],
      concerns: [],
      supportLevel: 'neutral'
    }
  ];
  
  const implementation: PolicyImplementation = {
    id: `impl-${policy.id}`,
    policyId: policy.id,
    policyTitle: policy.title,
    station: policy.station,
    
    currentPhase: 'planning',
    initiationDate: now,
    expectedCompletionDate: expectedCompletion,
    
    overallProgress: 15,
    milestones,
    
    performanceIndicators,
    complianceScore: 85,
    
    stakeholders,
    
    reviews: [],
    observations: [],
    
    risks: [],
    
    aiInsights: [],
    
    environmentalImpact: {
      baselineAQI: policy.currentSituation.aqi,
      currentAQI: policy.currentSituation.aqi,
      targetAQI: policy.simulationResults.predictedAQI,
      pollutantReductions: policy.simulationResults?.impactedPollutants.map((pr: any) => ({
        pollutant: pr.name,
        baseline: pr.before,
        current: pr.before,
        target: pr.after
      })),
      improvementRate: 0
    },
    
    leadDepartment: 'Environmental Protection Department',
    supportingDepartments: ['Urban Development', 'Transport', 'Health', 'Public Works'],
    projectManager: 'Chief Environmental Officer',
    
    implementationPlan: `Policy Implementation Plan - ${policy.title}`,
    reportingFrequency: 'monthly',
    lastReportDate: now,
    nextReportDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
    
    isOnTrack: true,
    hasBlockers: false,
    requiresIntervention: false
  };
  
  return implementation;
}


export function calculateRiskScore(
  likelihood: RiskAssessment['likelihood'],
  impact: RiskAssessment['impact']
): number {
  const likelihoodScores = { 'very-low': 1, 'low': 2, 'medium': 3, 'high': 4, 'very-high': 5 };
  const impactScores = { 'negligible': 1, 'minor': 2, 'moderate': 3, 'major': 4, 'severe': 5 };
  
  return likelihoodScores[likelihood] * impactScores[impact] * 4; 
}


export function updateMilestoneStatus(
  implementationId: string,
  milestoneId: string,
  status: Milestone['status'],
  completedDate?: Date
): PolicyImplementation | null {
  const implementations = getImplementations();
  const impl = implementations.find(i => i.id === implementationId);
  
  if (!impl) return null;
  
  const milestone = impl.milestones.find(m => m.id === milestoneId);
  if (!milestone) return null;
  
  milestone.status = status;
  if (status === 'completed' && completedDate) {
    milestone.completedDate = completedDate;
  }
  
  
  const completedCount = impl.milestones.filter(m => m.status === 'completed').length;
  impl.overallProgress = Math.round((completedCount / impl.milestones.length) * 100);
  
  
  updateImplementationPhase(impl);
  
  
  impl.isOnTrack = !impl.milestones.some(m => 
    m.status === 'delayed' || (m.status !== 'completed' && new Date() > m.dueDate)
  );
  
  
  impl.hasBlockers = impl.milestones.some(m => m.status === 'blocked');
  
  saveImplementation(impl);
  return impl;
}


export function updatePerformanceIndicator(
  implementationId: string,
  indicatorId: string,
  currentValue: number,
  trend?: PerformanceIndicator['trend']
): PolicyImplementation | null {
  const implementations = getImplementations();
  const impl = implementations.find(i => i.id === implementationId);
  
  if (!impl) return null;
  
  const indicator = impl.performanceIndicators.find(pi => pi.id === indicatorId);
  if (!indicator) return null;
  
  indicator.currentValue = currentValue;
  indicator.lastUpdated = new Date();
  
  if (trend) {
    indicator.trend = trend;
  } else {
    
    const previousValue = indicator.currentValue;
    if (currentValue < previousValue * 0.95) indicator.trend = 'improving'; 
    else if (currentValue > previousValue * 1.05) indicator.trend = 'declining';
    else indicator.trend = 'stable';
  }
  
  
  if (indicator.name === 'Air Quality Index (AQI)') {
    impl.environmentalImpact.currentAQI = currentValue;
    
    const baseline = impl.environmentalImpact.baselineAQI;
    const target = impl.environmentalImpact.targetAQI;
    const improvement = ((baseline - currentValue) / (baseline - target)) * 100;
    impl.environmentalImpact.improvementRate = Math.max(0, Math.min(100, improvement));
  }
  
  
  updateComplianceScore(impl);
  
  saveImplementation(impl);
  return impl;
}


function updateImplementationPhase(impl: PolicyImplementation): void {
  const phaseOrder: ImplementationPhase[] = ['initiation', 'planning', 'deployment', 'monitoring', 'evaluation', 'adjustment', 'completion', 'archival'];
  
  
  let latestPhase: ImplementationPhase = 'initiation';
  
  for (const phase of phaseOrder) {
    const phaseMilestones = impl.milestones.filter(m => m.phase === phase);
    if (phaseMilestones.length === 0) continue;
    
    const allCompleted = phaseMilestones.every(m => m.status === 'completed');
    if (allCompleted) {
      latestPhase = phase;
    } else {
      break;
    }
  }
  
  
  const currentIndex = phaseOrder.indexOf(latestPhase);
  if (currentIndex < phaseOrder.length - 1) {
    impl.currentPhase = phaseOrder[currentIndex + 1];
  } else {
    impl.currentPhase = latestPhase;
  }
}


function updateComplianceScore(impl: PolicyImplementation): void {
  const compliantIndicators = impl.performanceIndicators.filter(
    pi => pi.currentValue <= pi.complianceThreshold 
  );
  
  impl.complianceScore = Math.round((compliantIndicators.length / impl.performanceIndicators.length) * 100);
  
  
  impl.requiresIntervention = impl.complianceScore < 70 || impl.hasBlockers;
}


export function addRiskAssessment(
  implementationId: string,
  risk: Omit<RiskAssessment, 'id'>
): PolicyImplementation | null {
  const implementations = getImplementations();
  const impl = implementations.find(i => i.id === implementationId);
  
  if (!impl) return null;
  
  const newRisk: RiskAssessment = {
    ...risk,
    id: `risk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  };
  
  impl.risks.push(newRisk);
  saveImplementation(impl);
  return impl;
}


export function addFieldObservation(
  observation: Omit<FieldObservation, 'id'>
): FieldObservation {
  const newObservation: FieldObservation = {
    ...observation,
    id: `obs-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  };
  
  saveObservation(newObservation);
  
  
  if (observation.severity === 'critical' || observation.severity === 'major') {
    const implementations = getImplementations();
    const impl = implementations.find(i => i.id === observation.implementationId);
    if (impl) {
      impl.requiresIntervention = true;
      saveImplementation(impl);
    }
  }
  
  return newObservation;
}


export function addPolicyReview(
  review: Omit<PolicyReview, 'id'>
): PolicyReview {
  const newReview: PolicyReview = {
    ...review,
    id: `review-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  };
  
  saveReview(newReview);
  
  
  const implementations = getImplementations();
  const impl = implementations.find(i => i.id === review.implementationId);
  if (impl) {
    impl.complianceScore = Math.max(impl.complianceScore, review.overallRating);
    impl.lastReportDate = new Date();
    impl.nextReportDate = review.nextReviewDate;
    saveImplementation(impl);
  }
  
  return newReview;
}


export function simulateProgress(implementationId: string, _days: number = 30): PolicyImplementation | null {
  const implementations = getImplementations();
  const impl = implementations.find(i => i.id === implementationId);
  
  if (!impl) return null;
  
  
  impl.milestones.forEach(m => {
    if (m.status === 'pending' && !m.dependencies.length) {
      m.status = 'in-progress';
    } else if (m.status === 'in-progress' && Math.random() > 0.5) {
      m.status = 'completed';
      m.completedDate = new Date();
    }
  });
  
  
  impl.performanceIndicators.forEach(pi => {
    if (pi.name.includes('AQI') || pi.name.includes('PM2.5')) {
      
      const improvement = (pi.currentValue - pi.targetValue) * 0.15;
      pi.currentValue = Math.max(pi.targetValue, pi.currentValue - improvement);
      pi.trend = 'improving';
    } else {
      
      const improvement = (pi.targetValue - pi.currentValue) * 0.15;
      pi.currentValue = Math.min(pi.targetValue, pi.currentValue + improvement);
      pi.trend = 'improving';
    }
    pi.lastUpdated = new Date();
  });
  
  
  const aqiIndicator = impl.performanceIndicators.find(pi => pi.name === 'Air Quality Index (AQI)');
  if (aqiIndicator) {
    impl.environmentalImpact.currentAQI = aqiIndicator.currentValue;
    const baseline = impl.environmentalImpact.baselineAQI;
    const target = impl.environmentalImpact.targetAQI;
    const improvement = ((baseline - aqiIndicator.currentValue) / (baseline - target)) * 100;
    impl.environmentalImpact.improvementRate = Math.max(0, Math.min(100, improvement));
  }
  
  
  const completedCount = impl.milestones.filter(m => m.status === 'completed').length;
  impl.overallProgress = Math.round((completedCount / impl.milestones.length) * 100);
  
  updateImplementationPhase(impl);
  updateComplianceScore(impl);
  
  saveImplementation(impl);
  return impl;
}
