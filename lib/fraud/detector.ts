/**
 * Fraud Detection Engine
 * Detects suspicious patterns in expense submissions
 */

import {
  ExtractedReceiptData,
  ExpensePolicy,
  FraudAnalysisResult,
  FraudIndicator,
  FraudIndicatorType,
  SeverityLevel,
} from '@/types';

/**
 * Baseline amounts for different vendor types (for unusual amount detection)
 */
const VENDOR_BASELINES: Record<string, { typical: number; max: number }> = {
  restaurant: { typical: 50, max: 200 },
  hotel: { typical: 150, max: 500 },
  taxi: { typical: 30, max: 100 },
  airline: { typical: 300, max: 1500 },
  office_supply: { typical: 50, max: 300 },
  gas_station: { typical: 60, max: 150 },
  default: { typical: 100, max: 500 },
};

/**
 * Risk score weights for different fraud indicators
 */
const RISK_WEIGHTS = {
  FUTURE_DATE: { LOW: 10, MEDIUM: 25, HIGH: 40 },
  UNUSUAL_AMOUNT: { LOW: 5, MEDIUM: 15, HIGH: 30 },
  DUPLICATE_RECEIPT: { LOW: 15, MEDIUM: 30, HIGH: 50 },
  SUSPICIOUS_VENDOR: { LOW: 5, MEDIUM: 10, HIGH: 20 },
  MISSING_ATTENDEES: { LOW: 20, MEDIUM: 35, HIGH: 50 },
  EXCESSIVE_AMOUNT_PER_PERSON: { LOW: 5, MEDIUM: 15, HIGH: 25 },
  DUPLICATE_ATTENDEES: { LOW: 20, MEDIUM: 35, HIGH: 50 },
};

/**
 * Analyze expense for fraud indicators
 * @param expenseData - Extracted receipt data
 * @param policy - Applicable expense policy
 * @returns Fraud analysis result with risk score and indicators
 */
export function analyzeExpenseForFraud(
  expenseData: ExtractedReceiptData,
  policy: ExpensePolicy
): FraudAnalysisResult {
  const indicators: FraudIndicator[] = [];

  // Check 1: Future date detection
  const futureDateIndicator = detectFutureDate(expenseData.date);
  if (futureDateIndicator) {
    indicators.push(futureDateIndicator);
  }

  // Check 2: Unusual amount detection
  const unusualAmountIndicator = detectUnusualAmount(
    expenseData.totalAmount,
    expenseData.vendor,
    policy
  );
  if (unusualAmountIndicator) {
    indicators.push(unusualAmountIndicator);
  }

  // Check 3: Attendee validation for Meals & Entertainment
  const attendeeIndicators = detectAttendeeIssues(expenseData);
  indicators.push(...attendeeIndicators);

  // Calculate risk score
  const riskScore = calculateRiskScore(indicators);

  // Determine recommendation
  const recommendation = determineRecommendation(riskScore, indicators);

  return {
    riskScore,
    indicators,
    recommendation,
  };
}

/**
 * Detect if receipt date is in the future
 * @param dateString - Receipt date string
 * @returns Fraud indicator if date is in future, null otherwise
 */
export function detectFutureDate(dateString: string): FraudIndicator | null {
  try {
    const receiptDate = new Date(dateString);
    
    // Check if date is invalid
    if (isNaN(receiptDate.getTime())) {
      return {
        type: 'FUTURE_DATE',
        severity: 'LOW',
        description: 'Receipt date format is invalid or unparseable',
        confidence: 0.5,
      };
    }
    
    const today = new Date();
    
    // Set time to start of day for fair comparison
    today.setHours(0, 0, 0, 0);
    receiptDate.setHours(0, 0, 0, 0);

    if (receiptDate > today) {
      const daysInFuture = Math.ceil(
        (receiptDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Determine severity based on how far in future
      let severity: SeverityLevel;
      if (daysInFuture > 30) {
        severity = 'HIGH';
      } else if (daysInFuture > 7) {
        severity = 'MEDIUM';
      } else {
        severity = 'LOW';
      }

      return {
        type: 'FUTURE_DATE',
        severity,
        description: `Receipt date is ${daysInFuture} day(s) in the future`,
        confidence: 1.0, // We're certain about date comparison
      };
    }

    return null;
  } catch (error) {
    // Invalid date format - could be suspicious
    return {
      type: 'FUTURE_DATE',
      severity: 'LOW',
      description: 'Receipt date format is invalid or unparseable',
      confidence: 0.5,
    };
  }
}

/**
 * Detect if amount is unusually high for vendor type
 * @param amount - Expense amount
 * @param vendor - Vendor name
 * @param policy - Expense policy
 * @returns Fraud indicator if amount is unusual, null otherwise
 */
export function detectUnusualAmount(
  amount: number,
  vendor: string,
  policy: ExpensePolicy
): FraudIndicator | null {
  // Determine vendor type from name
  const vendorType = categorizeVendor(vendor);
  const baseline = VENDOR_BASELINES[vendorType] || VENDOR_BASELINES.default;

  // Check if amount is unusually high
  if (amount > baseline.max) {
    const percentOver = ((amount - baseline.max) / baseline.max) * 100;

    // Determine severity
    let severity: SeverityLevel;
    if (percentOver > 200) {
      severity = 'HIGH';
    } else if (percentOver > 100) {
      severity = 'MEDIUM';
    } else {
      severity = 'LOW';
    }

    return {
      type: 'UNUSUAL_AMOUNT',
      severity,
      description: `Amount $${amount.toFixed(2)} is ${percentOver.toFixed(0)}% higher than typical maximum of $${baseline.max} for ${vendorType} vendors`,
      confidence: Math.min(0.9, 0.5 + percentOver / 400), // Higher confidence for larger deviations
    };
  }

  // Check if amount is suspiciously close to policy limit (possible manipulation)
  if (amount > policy.limit * 0.95 && amount <= policy.limit) {
    return {
      type: 'UNUSUAL_AMOUNT',
      severity: 'LOW',
      description: `Amount $${amount.toFixed(2)} is suspiciously close to policy limit of $${policy.limit}`,
      confidence: 0.6,
    };
  }

  return null;
}

/**
 * Categorize vendor by type based on name
 * @param vendor - Vendor name
 * @returns Vendor type category
 */
function categorizeVendor(vendor: string): string {
  const lowerVendor = vendor.toLowerCase();

  if (
    lowerVendor.includes('restaurant') ||
    lowerVendor.includes('cafe') ||
    lowerVendor.includes('diner') ||
    lowerVendor.includes('bistro') ||
    lowerVendor.includes('grill')
  ) {
    return 'restaurant';
  }

  if (
    lowerVendor.includes('hotel') ||
    lowerVendor.includes('inn') ||
    lowerVendor.includes('resort') ||
    lowerVendor.includes('motel')
  ) {
    return 'hotel';
  }

  if (
    lowerVendor.includes('taxi') ||
    lowerVendor.includes('uber') ||
    lowerVendor.includes('lyft') ||
    lowerVendor.includes('cab')
  ) {
    return 'taxi';
  }

  if (
    lowerVendor.includes('airline') ||
    lowerVendor.includes('airways') ||
    lowerVendor.includes('air ')
  ) {
    return 'airline';
  }

  if (
    lowerVendor.includes('office') ||
    lowerVendor.includes('staples') ||
    lowerVendor.includes('depot')
  ) {
    return 'office_supply';
  }

  if (
    lowerVendor.includes('gas') ||
    lowerVendor.includes('fuel') ||
    lowerVendor.includes('shell') ||
    lowerVendor.includes('exxon') ||
    lowerVendor.includes('chevron')
  ) {
    return 'gas_station';
  }

  return 'default';
}

/**
 * Calculate risk score from fraud indicators
 * @param indicators - Array of fraud indicators
 * @returns Risk score from 0 to 100
 */
export function calculateRiskScore(indicators: FraudIndicator[]): number {
  if (indicators.length === 0) {
    return 0;
  }

  let totalScore = 0;

  for (const indicator of indicators) {
    const weights = RISK_WEIGHTS[indicator.type];
    if (weights) {
      const baseScore = weights[indicator.severity];
      // Adjust by confidence
      totalScore += baseScore * indicator.confidence;
    }
  }

  // Cap at 100
  return Math.min(100, Math.round(totalScore));
}

/**
 * Determine recommendation based on risk score and indicators
 * @param riskScore - Calculated risk score
 * @param indicators - Array of fraud indicators
 * @returns Recommendation (APPROVE, REVIEW, or REJECT)
 */
export function determineRecommendation(
  riskScore: number,
  indicators: FraudIndicator[]
): 'APPROVE' | 'REVIEW' | 'REJECT' {
  // High risk score requires review
  if (riskScore > 50) {
    return 'REVIEW';
  }

  // Any HIGH severity indicator requires review
  if (indicators.some(i => i.severity === 'HIGH')) {
    return 'REVIEW';
  }

  // Multiple MEDIUM severity indicators require review
  const mediumCount = indicators.filter(i => i.severity === 'MEDIUM').length;
  if (mediumCount >= 2) {
    return 'REVIEW';
  }

  // Low risk can be approved (if policy validation passes)
  return 'APPROVE';
}

/**
 * Format fraud analysis result for display
 * @param result - Fraud analysis result
 * @returns Formatted string
 */
export function formatFraudAnalysis(result: FraudAnalysisResult): string {
  const lines: string[] = [];

  lines.push(`Risk Score: ${result.riskScore}/100`);
  lines.push(`Recommendation: ${result.recommendation}`);

  if (result.indicators.length > 0) {
    lines.push('');
    lines.push('Fraud Indicators:');
    result.indicators.forEach((indicator, index) => {
      lines.push(
        `${index + 1}. [${indicator.severity}] ${indicator.type}: ${indicator.description}`
      );
      lines.push(`   Confidence: ${(indicator.confidence * 100).toFixed(0)}%`);
    });
  } else {
    lines.push('');
    lines.push('No fraud indicators detected');
  }

  return lines.join('\n');
}

/**
 * Get fraud indicator summary
 * @param indicators - Array of fraud indicators
 * @returns Summary string
 */
export function getFraudIndicatorSummary(indicators: FraudIndicator[]): string {
  if (indicators.length === 0) {
    return 'No fraud indicators';
  }

  const counts = {
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };

  indicators.forEach(i => counts[i.severity]++);

  const parts: string[] = [];
  if (counts.HIGH > 0) parts.push(`${counts.HIGH} high severity`);
  if (counts.MEDIUM > 0) parts.push(`${counts.MEDIUM} medium severity`);
  if (counts.LOW > 0) parts.push(`${counts.LOW} low severity`);

  return `${indicators.length} indicator(s): ${parts.join(', ')}`;
}

/**
 * Detect fraud issues related to attendee information
 * @param expenseData - Extracted receipt data
 * @returns Array of fraud indicators
 */
export function detectAttendeeIssues(expenseData: ExtractedReceiptData): FraudIndicator[] {
  const indicators: FraudIndicator[] = [];

  // Only check for Meals & Entertainment
  if (expenseData.category !== 'Meals & Entertainment') {
    return indicators;
  }

  // Check if attendees are missing
  if (!expenseData.mealMetadata?.attendees || expenseData.mealMetadata.attendees.length === 0) {
    indicators.push({
      type: 'MISSING_ATTENDEES',
      severity: 'HIGH',
      description: 'Meal expense missing required attendee information',
      confidence: 1.0,
    });
    return indicators; // Don't check further if no attendees
  }

  const attendees = expenseData.mealMetadata.attendees;

  // Check for duplicate names
  const names = attendees.map(a => a.name.toLowerCase().trim());
  const uniqueNames = new Set(names);
  if (names.length !== uniqueNames.size) {
    indicators.push({
      type: 'DUPLICATE_ATTENDEES',
      severity: 'HIGH',
      description: 'Duplicate attendee names detected - possible fraudulent claim',
      confidence: 0.9,
    });
  }

  // Check for excessive amount per person
  const attendeeCount = attendees.length;
  const amountPerPerson = expenseData.totalAmount / attendeeCount;

  if (amountPerPerson > 150) {
    indicators.push({
      type: 'EXCESSIVE_AMOUNT_PER_PERSON',
      severity: 'HIGH',
      description: `$${amountPerPerson.toFixed(2)} per person is unusually high for a meal`,
      confidence: 0.8,
    });
  } else if (amountPerPerson > 100) {
    indicators.push({
      type: 'EXCESSIVE_AMOUNT_PER_PERSON',
      severity: 'MEDIUM',
      description: `$${amountPerPerson.toFixed(2)} per person is higher than typical`,
      confidence: 0.6,
    });
  }

  return indicators;
}
