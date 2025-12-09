import jsPDF from 'jspdf';
import { GeneratedPolicy } from './policySimulation';

// Format currency in Indian Rupees
export function formatINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  } else if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakh`;
  } else {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
}

// Generate Government-style Policy PDF
export function generatePolicyPDF(policy: GeneratedPolicy): void {
  try {
    console.log('Starting PDF generation for policy:', policy.id);
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - 2 * margin;
    let yPosition = 20;

  // Government Header
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('GOVERNMENT OF INDIA', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 6;
  
  doc.text('MINISTRY OF ENVIRONMENT, FOREST AND CLIMATE CHANGE', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 6;
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Central Pollution Control Board (CPCB)', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 10;
  
  // Horizontal line
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 10;

  // Policy Title
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  const titleLines = doc.splitTextToSize(policy.title.toUpperCase(), contentWidth);
  doc.text(titleLines, pageWidth / 2, yPosition, { align: 'center' });
  yPosition += titleLines.length * 7 + 5;

  // File Number and Date
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`File No.: CPCB/AQM/${policy.id.toUpperCase()}`, margin, yPosition);
  yPosition += 5;
  doc.text(`Date of Issue: ${new Date(policy.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })}`, margin, yPosition);
  yPosition += 10;

  // Location/Station
  doc.setFont('helvetica', 'bold');
  doc.text(`Monitoring Station: `, margin, yPosition);
  doc.setFont('helvetica', 'normal');
  doc.text(policy.station, margin + 40, yPosition);
  yPosition += 10;

  // Section 1: Executive Summary
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. EXECUTIVE SUMMARY', margin, yPosition);
  yPosition += 7;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const summaryText = `This policy document outlines comprehensive measures for air quality management in ${policy.station} region. Current Air Quality Index (AQI) stands at ${policy.currentSituation.aqi}, categorized as ${policy.currentSituation.severity}. The proposed interventions are projected to achieve an AQI of ${policy.simulationResults.predictedAQI}, representing a ${Math.abs(policy.simulationResults.aqiChangePercentage).toFixed(1)}% ${policy.simulationResults.aqiChangePercentage < 0 ? 'improvement' : 'deterioration'}.`;
  const summaryLines = doc.splitTextToSize(summaryText, contentWidth);
  doc.text(summaryLines, margin, yPosition);
  yPosition += summaryLines.length * 5 + 10;

  // Current Situation
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('2. CURRENT AIR QUALITY STATUS', margin, yPosition);
  yPosition += 7;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('AQI Assessment:', margin + 5, yPosition);
  yPosition += 5;
  doc.setFont('helvetica', 'normal');
  doc.text(`• Current AQI: ${policy.currentSituation.aqi}`, margin + 10, yPosition);
  yPosition += 5;
  doc.text(`• Severity Level: ${policy.currentSituation.severity}`, margin + 10, yPosition);
  yPosition += 5;
  doc.text(`• Primary Pollutants: ${policy.currentSituation.primaryPollutants.join(', ')}`, margin + 10, yPosition);
  yPosition += 5;
  doc.text(`• Dominant Sources: ${policy.currentSituation.dominantSources.join(', ')}`, margin + 10, yPosition);
  yPosition += 10;

  // Health Impact
  doc.setFont('helvetica', 'bold');
  doc.text('Health Impact Assessment:', margin + 5, yPosition);
  yPosition += 5;
  doc.setFont('helvetica', 'normal');
  doc.text(`• Affected Population: ${policy.simulationResults.healthImpact.affectedPopulation.toLocaleString('en-IN')} citizens`, margin + 10, yPosition);
  yPosition += 5;
  doc.text(`• Current Risk Category: ${policy.simulationResults.healthImpact.currentRisk}`, margin + 10, yPosition);
  yPosition += 10;

  // Economic Impact
  doc.setFont('helvetica', 'bold');
  doc.text('Economic Impact Assessment:', margin + 5, yPosition);
  yPosition += 5;
  doc.setFont('helvetica', 'normal');
  doc.text(`• Healthcare Costs: ${formatINR(policy.simulationResults.economicImpact.healthcareCosts)}`, margin + 10, yPosition);
  yPosition += 5;
  doc.text(`• Productivity Loss: ${formatINR(policy.simulationResults.economicImpact.productivityLoss)}`, margin + 10, yPosition);
  yPosition += 5;
  doc.text(`• Total Economic Burden: ${formatINR(policy.simulationResults.economicImpact.totalCost)}`, margin + 10, yPosition);
  yPosition += 10;

  // Check if new page needed
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }

  // Section 3: Policy Objectives
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('3. POLICY OBJECTIVES', margin, yPosition);
  yPosition += 7;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const objectiveLines = doc.splitTextToSize(policy.policyObjective, contentWidth);
  doc.text(objectiveLines, margin + 5, yPosition);
  yPosition += objectiveLines.length * 5 + 10;

  // Section 4: Projected Outcomes
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('4. PROJECTED OUTCOMES', margin, yPosition);
  yPosition += 7;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`• Target AQI: ${policy.simulationResults.predictedAQI}`, margin + 5, yPosition);
  yPosition += 5;
  doc.text(`• Expected Improvement: ${Math.abs(policy.simulationResults.aqiChangePercentage).toFixed(1)}%`, margin + 5, yPosition);
  yPosition += 5;
  doc.text(`• Projected Risk Category: ${policy.simulationResults.healthImpact.predictedRisk}`, margin + 5, yPosition);
  yPosition += 10;

  // Add new page for implementation plan
  doc.addPage();
  yPosition = 20;

  // Section 5: Implementation Framework
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('5. IMPLEMENTATION FRAMEWORK', margin, yPosition);
  yPosition += 10;

  policy.implementationPlan.forEach((phase, index) => {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`Phase ${index + 1}: ${phase.phase}`, margin + 5, yPosition);
    yPosition += 6;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Duration: ${phase.duration}`, margin + 10, yPosition);
    yPosition += 7;

    doc.setFont('helvetica', 'bold');
    doc.text('Actions:', margin + 10, yPosition);
    yPosition += 5;

    doc.setFont('helvetica', 'normal');
    phase.actions.forEach(action => {
      const actionLines = doc.splitTextToSize(`• ${action}`, contentWidth - 15);
      doc.text(actionLines, margin + 15, yPosition);
      yPosition += actionLines.length * 5;
    });
    yPosition += 3;

    doc.setFont('helvetica', 'bold');
    doc.text('Resources Required:', margin + 10, yPosition);
    yPosition += 5;

    doc.setFont('helvetica', 'normal');
    phase.resources.forEach(resource => {
      const resourceLines = doc.splitTextToSize(`• ${resource}`, contentWidth - 15);
      doc.text(resourceLines, margin + 15, yPosition);
      yPosition += resourceLines.length * 5;
    });
    yPosition += 8;
  });

  // Section 6: Monitoring Framework
  if (yPosition > 220) {
    doc.addPage();
    yPosition = 20;
  }

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('6. MONITORING AND EVALUATION FRAMEWORK', margin, yPosition);
  yPosition += 10;

  // Create table header
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Metric', margin + 5, yPosition);
  doc.text('Target', margin + 70, yPosition);
  doc.text('Frequency', margin + 135, yPosition);
  yPosition += 3;
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 5;

  // Table rows
  doc.setFont('helvetica', 'normal');
  policy.monitoringFramework.forEach(metric => {
    if (yPosition > 270) {
      doc.addPage();
      yPosition = 20;
    }

    const metricLines = doc.splitTextToSize(metric.metric, 60);
    const targetLines = doc.splitTextToSize(metric.target, 60);
    const freqLines = doc.splitTextToSize(metric.frequency, 45);
    const maxLines = Math.max(metricLines.length, targetLines.length, freqLines.length);

    doc.text(metricLines, margin + 5, yPosition);
    doc.text(targetLines, margin + 70, yPosition);
    doc.text(freqLines, margin + 135, yPosition);
    yPosition += maxLines * 5 + 3;
  });

  // Section 7: Risk Assessment
  doc.addPage();
  yPosition = 20;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('7. RISK ASSESSMENT AND MITIGATION', margin, yPosition);
  yPosition += 10;

  policy.riskAssessment.forEach(risk => {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(`Risk: ${risk.risk}`, margin + 5, yPosition);
    yPosition += 6;

    doc.setFont('helvetica', 'normal');
    doc.text(`Likelihood: ${risk.likelihood.toUpperCase()}`, margin + 10, yPosition);
    yPosition += 5;

    doc.setFont('helvetica', 'italic');
    const mitigationLines = doc.splitTextToSize(`Mitigation: ${risk.mitigation}`, contentWidth - 10);
    doc.text(mitigationLines, margin + 10, yPosition);
    yPosition += mitigationLines.length * 5 + 8;
  });

  // Section 8: Recommendations
  if (yPosition > 200) {
    doc.addPage();
    yPosition = 20;
  }

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('8. POLICY RECOMMENDATIONS', margin, yPosition);
  yPosition += 10;

  policy.recommendations.slice(0, 5).forEach((rec, index) => {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. ${rec.title}`, margin + 5, yPosition);
    yPosition += 6;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const descLines = doc.splitTextToSize(rec.description, contentWidth - 10);
    doc.text(descLines, margin + 10, yPosition);
    yPosition += descLines.length * 5 + 3;

    doc.text(`Priority: ${rec.priority.toUpperCase()} | Category: ${rec.category}`, margin + 10, yPosition);
    yPosition += 5;
    doc.text(`Expected Impact: ${rec.expectedImpact}`, margin + 10, yPosition);
    yPosition += 8;
  });

  // Footer
  doc.addPage();
  yPosition = 20;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('AUTHORIZATION AND APPROVALS', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 15;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('This policy document has been prepared under the provisions of:', margin, yPosition);
  yPosition += 6;
  doc.text('• The Air (Prevention and Control of Pollution) Act, 1981', margin + 5, yPosition);
  yPosition += 5;
  doc.text('• The Environment (Protection) Act, 1986', margin + 5, yPosition);
  yPosition += 5;
  doc.text('• National Clean Air Programme (NCAP), 2019', margin + 5, yPosition);
  yPosition += 15;

  doc.line(margin, yPosition, margin + 60, yPosition);
  yPosition += 5;
  doc.text('Authorized Signatory', margin, yPosition);
  yPosition += 5;
  doc.text('Member Secretary, CPCB', margin, yPosition);
  yPosition += 15;

  doc.line(margin + 110, yPosition - 20, margin + 170, yPosition - 20);
  yPosition -= 15;
  doc.text('Date', margin + 135, yPosition);

  // Add page numbers
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    doc.text(`File No.: CPCB/AQM/${policy.id.toUpperCase()}`, pageWidth - margin, doc.internal.pageSize.getHeight() - 10, { align: 'right' });
  }

  // Save the PDF
  const filename = `Policy_${policy.id}_${new Date().getTime()}.pdf`;
  console.log('Saving PDF with filename:', filename);
  doc.save(filename);
  console.log('PDF saved successfully');
  
  } catch (error) {
    console.error('Error in generatePolicyPDF:', error);
    throw new Error(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
