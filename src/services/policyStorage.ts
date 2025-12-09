import { GeneratedPolicy, GeneratedPolicyWithValidation, DataLineage } from './policySimulation';

const STORAGE_KEY = 'saved_policies';
const BACKUP_KEY = 'policies_backup';

export interface SavedPolicyMetadata extends GeneratedPolicy {
  status: 'draft' | 'active' | 'completed' | 'archived';
  publishedAt?: Date;
  lastModifiedAt: Date;
  author: string;
  tags: string[];
  dataLineage?: DataLineage; // Optional for backward compatibility
  validationScore?: number;   // Quick access to validation score
}

// Create automatic backup
function createBackup() {
  const current = localStorage.getItem(STORAGE_KEY);
  if (current) {
    localStorage.setItem(BACKUP_KEY, current);
  }
}

// Restore from backup if main storage is empty
function restoreFromBackup() {
  const backup = localStorage.getItem(BACKUP_KEY);
  const current = localStorage.getItem(STORAGE_KEY);
  
  if (!current && backup) {
    console.log('Restoring from backup...');
    localStorage.setItem(STORAGE_KEY, backup);
    return true;
  }
  return false;
}

// Get all saved policies
export function getSavedPolicies(): SavedPolicyMetadata[] {
  try {
    // Try to restore from backup if main storage is empty
    restoreFromBackup();
    
    const stored = localStorage.getItem(STORAGE_KEY);
    console.log('Loading policies from localStorage, key:', STORAGE_KEY);
    
    if (!stored) {
      console.log('No policies found in localStorage');
      return [];
    }
    
    const policies = JSON.parse(stored);
    console.log('Loaded policies:', policies.length);
    
    // Convert date strings back to Date objects
    return policies.map((policy: any) => ({
      ...policy,
      createdAt: new Date(policy.createdAt),
      publishedAt: policy.publishedAt ? new Date(policy.publishedAt) : undefined,
      lastModifiedAt: new Date(policy.lastModifiedAt)
    }));
  } catch (error) {
    console.error('Error loading saved policies:', error);
    return [];
  }
}

// Save a new policy (accepts both regular and validated policies)
export function savePolicy(
  policy: GeneratedPolicy | GeneratedPolicyWithValidation,
  status: 'draft' | 'active' = 'draft',
  author: string = 'Current User'
): SavedPolicyMetadata {
  const policies = getSavedPolicies();
  
  // Check if policy has validation data
  const hasValidation = 'dataLineage' in policy;
  
  const savedPolicy: SavedPolicyMetadata = {
    ...policy,
    status,
    lastModifiedAt: new Date(),
    author,
    tags: generateTags(policy),
    ...(hasValidation && {
      dataLineage: (policy as GeneratedPolicyWithValidation).dataLineage,
      validationScore: (policy as GeneratedPolicyWithValidation).dataLineage.overallValidationScore
    })
  };
  
  if (status === 'active') {
    savedPolicy.publishedAt = new Date();
  }
  
  // Check if policy with same ID exists
  const existingIndex = policies.findIndex(p => p.id === policy.id);
  if (existingIndex >= 0) {
    policies[existingIndex] = savedPolicy;
  } else {
    policies.push(savedPolicy);
  }
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(policies));
    createBackup(); // Create backup after every save
    console.log('Policy saved successfully:', savedPolicy.id, 'Total policies:', policies.length);
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    throw error;
  }
  
  return savedPolicy;
}

// Publish a policy (change status from draft to active)
export function publishPolicy(policyId: string): SavedPolicyMetadata | null {
  const policies = getSavedPolicies();
  const policy = policies.find(p => p.id === policyId);
  
  if (!policy) return null;
  
  policy.status = 'active';
  policy.publishedAt = new Date();
  policy.lastModifiedAt = new Date();
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(policies));
  return policy;
}

// Update policy status
export function updatePolicyStatus(
  policyId: string,
  status: 'draft' | 'active' | 'completed' | 'archived'
): boolean {
  const policies = getSavedPolicies();
  const policy = policies.find(p => p.id === policyId);
  
  if (!policy) return false;
  
  policy.status = status;
  policy.lastModifiedAt = new Date();
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(policies));
  return true;
}

// Delete a policy
export function deletePolicy(policyId: string): boolean {
  const policies = getSavedPolicies();
  const filtered = policies.filter(p => p.id !== policyId);
  
  if (filtered.length === policies.length) return false;
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

// Get policy by ID
export function getPolicyById(policyId: string): SavedPolicyMetadata | null {
  const policies = getSavedPolicies();
  return policies.find(p => p.id === policyId) || null;
}

// Get policies by station
export function getPoliciesByStation(stationName: string): SavedPolicyMetadata[] {
  const policies = getSavedPolicies();
  return policies.filter(p => p.station === stationName);
}

// Get policies by status
export function getPoliciesByStatus(status: 'draft' | 'active' | 'completed' | 'archived'): SavedPolicyMetadata[] {
  const policies = getSavedPolicies();
  return policies.filter(p => p.status === status);
}

// Generate tags based on policy content
function generateTags(policy: GeneratedPolicy): string[] {
  const tags: string[] = [];
  
  // Add severity tag
  if (policy.currentSituation.aqi > 300) {
    tags.push('Critical');
  } else if (policy.currentSituation.aqi > 200) {
    tags.push('Severe');
  } else if (policy.currentSituation.aqi > 150) {
    tags.push('High Priority');
  }
  
  // Add source tags
  policy.currentSituation.dominantSources.forEach(source => {
    if (source.includes('vehicular')) tags.push('Traffic');
    if (source.includes('stubble')) tags.push('Agriculture');
    if (source.includes('industrial')) tags.push('Industrial');
    if (source.includes('construction')) tags.push('Construction');
  });
  
  // Add impact tag
  if (policy.simulationResults.aqiChangePercentage < -20) {
    tags.push('High Impact');
  } else if (policy.simulationResults.aqiChangePercentage < -10) {
    tags.push('Medium Impact');
  }
  
  // Add recommendation count
  if (policy.recommendations.length > 0) {
    const criticalCount = policy.recommendations.filter(r => r.priority === 'critical').length;
    if (criticalCount > 0) tags.push(`${criticalCount} Critical Actions`);
  }
  
  return tags;
}

// Export policies as JSON
export function exportPolicies(): string {
  const policies = getSavedPolicies();
  return JSON.stringify(policies, null, 2);
}

// Download policies as JSON file
export function downloadPoliciesAsFile(): void {
  const policies = getSavedPolicies();
  const dataStr = JSON.stringify(policies, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `air-quality-policies-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  console.log('Policies exported successfully');
}

// Import policies from JSON
export function importPolicies(jsonData: string): boolean {
  try {
    const policies = JSON.parse(jsonData);
    if (!Array.isArray(policies)) {
      throw new Error('Invalid data format');
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(policies));
    createBackup();
    return true;
  } catch (error) {
    console.error('Error importing policies:', error);
    return false;
  }
}

// Import policies from file upload
export function importPoliciesFromFile(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedPolicies = JSON.parse(content);
        
        if (!Array.isArray(importedPolicies)) {
          throw new Error('Invalid file format');
        }
        
        // Merge with existing policies (avoid duplicates)
        const existingPolicies = getSavedPolicies();
        const mergedPolicies = [...existingPolicies];
        
        let newCount = 0;
        importedPolicies.forEach((imported: SavedPolicyMetadata) => {
          const existingIndex = mergedPolicies.findIndex(p => p.id === imported.id);
          if (existingIndex >= 0) {
            mergedPolicies[existingIndex] = imported;
          } else {
            mergedPolicies.push(imported);
            newCount++;
          }
        });
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedPolicies));
        createBackup();
        console.log(`Imported ${importedPolicies.length} policies (${newCount} new)`);
        resolve(importedPolicies.length);
      } catch (error) {
        console.error('Error importing policies:', error);
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

// Get policy statistics
export interface PolicyStatistics {
  total: number;
  byStatus: {
    draft: number;
    active: number;
    completed: number;
    archived: number;
  };
  averageAQIImprovement: number;
  totalAffectedPopulation: number;
  totalEconomicImpact: number;
  recentPolicies: SavedPolicyMetadata[];
}

export function getPolicyStatistics(): PolicyStatistics {
  const policies = getSavedPolicies();
  
  const stats: PolicyStatistics = {
    total: policies.length,
    byStatus: {
      draft: policies.filter(p => p.status === 'draft').length,
      active: policies.filter(p => p.status === 'active').length,
      completed: policies.filter(p => p.status === 'completed').length,
      archived: policies.filter(p => p.status === 'archived').length
    },
    averageAQIImprovement: 0,
    totalAffectedPopulation: 0,
    totalEconomicImpact: 0,
    recentPolicies: []
  };
  
  if (policies.length > 0) {
    const totalAQIChange = policies.reduce((sum, p) => sum + Math.abs(p.simulationResults.aqiChange), 0);
    stats.averageAQIImprovement = totalAQIChange / policies.length;
    
    stats.totalAffectedPopulation = policies.reduce((sum, p) => sum + p.simulationResults.healthImpact.affectedPopulation, 0);
    stats.totalEconomicImpact = policies.reduce((sum, p) => sum + p.simulationResults.economicImpact.totalCost, 0);
    
    // Get 5 most recent policies
    stats.recentPolicies = [...policies]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5);
  }
  
  return stats;
}
