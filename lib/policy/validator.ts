/**
 * Policy Validation Engine
 * Validates expenses against company policies
 */

import {
  ExpensePolicy,
  ExtractedReceiptData,
  PolicyValidationResult,
  PolicyViolation,
} from '@/types';

/**
 * Validate expense against policy
 * @param expenseData - Extracted receipt data
 * @param policy - Applicable expense policy
 * @param providedFields - Fields provided by user (for required field check)
 * @returns Validation result with violations and citations
 */
export function validateExpenseAgainstPolicy(
  expenseData: ExtractedReceiptData,
  policy: ExpensePolicy,
  providedFields?: Record<string, any>
): PolicyValidationResult {
  const violations: PolicyViolation[] = [];
  const policyCitations: string[] = [];

  // Check 1: Category allowance
  if (!policy.allowed) {
    violations.push({
      type: 'CATEGORY_NOT_ALLOWED',
      message: policy.rejectionMessage || `Expenses in category "${policy.category}" are not allowed for ${policy.department} department`,
      policyReference: `Policy ${policy.id} v${policy.version}: Category "${policy.category}" is disallowed`,
      overage: undefined,
    });
    policyCitations.push(`Policy ${policy.id} v${policy.version}: Category "${policy.category}" not allowed`);
  }

  // Check 2: Amount limit
  const amountViolation = checkAmountLimit(expenseData.totalAmount, policy);
  if (amountViolation) {
    violations.push(amountViolation);
    policyCitations.push(
      `Policy ${policy.id} v${policy.version}: Limit $${policy.limit}, Amount $${expenseData.totalAmount}`
    );
  }

  // Check 3: Required fields
  const requiredFieldViolations = checkRequiredFields(
    policy.requiredFields,
    expenseData,
    providedFields
  );
  if (requiredFieldViolations.length > 0) {
    violations.push(...requiredFieldViolations);
    policyCitations.push(
      `Policy ${policy.id} v${policy.version}: Required fields: ${policy.requiredFields.join(', ')}`
    );
  }

  return {
    isValid: violations.length === 0,
    violations,
    requiredFields: policy.requiredFields,
    policyCitations,
  };
}

/**
 * Check if expense amount exceeds policy limit
 * @param amount - Expense amount
 * @param policy - Expense policy
 * @returns Violation if amount exceeds limit, null otherwise
 */
export function checkAmountLimit(
  amount: number,
  policy: ExpensePolicy
): PolicyViolation | null {
  if (amount > policy.limit) {
    const overage = amount - policy.limit;
    return {
      type: 'AMOUNT_EXCEEDED',
      message: `Expense amount $${amount.toFixed(2)} exceeds policy limit of $${policy.limit.toFixed(2)} by $${overage.toFixed(2)}`,
      policyReference: `Policy ${policy.id} v${policy.version}: Maximum limit $${policy.limit}`,
      overage,
    };
  }
  return null;
}

/**
 * Check if expense is within auto-approve threshold
 * @param amount - Expense amount
 * @param policy - Expense policy
 * @returns True if within auto-approve threshold
 */
export function isWithinAutoApproveThreshold(
  amount: number,
  policy: ExpensePolicy
): boolean {
  return amount <= policy.autoApproveThreshold;
}

/**
 * Check if all required fields are provided
 * @param requiredFields - List of required field names
 * @param expenseData - Extracted receipt data
 * @param providedFields - Additional fields provided by user
 * @returns Array of violations for missing fields
 */
export function checkRequiredFields(
  requiredFields: string[],
  expenseData: ExtractedReceiptData,
  providedFields?: Record<string, any>
): PolicyViolation[] {
  const violations: PolicyViolation[] = [];
  const allFields = { ...expenseData, ...providedFields };

  for (const fieldName of requiredFields) {
    const value = allFields[fieldName as keyof typeof allFields];
    
    // Check if field is missing or empty
    if (value === undefined || value === null || value === '') {
      violations.push({
        type: 'MISSING_REQUIRED_FIELD',
        message: `Required field "${fieldName}" is missing or empty`,
        policyReference: `Policy requires field: ${fieldName}`,
        overage: undefined,
      });
    }
  }

  return violations;
}

/**
 * Check if category is allowed by policy
 * @param policy - Expense policy
 * @returns True if category is allowed
 */
export function isCategoryAllowed(policy: ExpensePolicy): boolean {
  return policy.allowed;
}

/**
 * Calculate overage amount
 * @param amount - Expense amount
 * @param limit - Policy limit
 * @returns Overage amount (0 if within limit)
 */
export function calculateOverage(amount: number, limit: number): number {
  return Math.max(0, amount - limit);
}

/**
 * Format validation result for display
 * @param result - Policy validation result
 * @returns Formatted string with violations and citations
 */
export function formatValidationResult(result: PolicyValidationResult): string {
  if (result.isValid) {
    return 'Expense complies with all policy requirements';
  }

  const lines: string[] = ['Policy Violations:'];
  
  result.violations.forEach((violation, index) => {
    lines.push(`${index + 1}. ${violation.message}`);
    if (violation.overage) {
      lines.push(`   Overage: $${violation.overage.toFixed(2)}`);
    }
  });

  if (result.policyCitations.length > 0) {
    lines.push('');
    lines.push('Policy Citations:');
    result.policyCitations.forEach((citation, index) => {
      lines.push(`${index + 1}. ${citation}`);
    });
  }

  if (result.requiredFields.length > 0) {
    lines.push('');
    lines.push('Required Fields:');
    lines.push(result.requiredFields.join(', '));
  }

  return lines.join('\n');
}

/**
 * Get violation summary
 * @param violations - Array of policy violations
 * @returns Summary string
 */
export function getViolationSummary(violations: PolicyViolation[]): string {
  if (violations.length === 0) {
    return 'No violations';
  }

  const counts = {
    AMOUNT_EXCEEDED: 0,
    CATEGORY_NOT_ALLOWED: 0,
    MISSING_REQUIRED_FIELD: 0,
  };

  violations.forEach(v => counts[v.type]++);

  const parts: string[] = [];
  if (counts.AMOUNT_EXCEEDED > 0) parts.push(`${counts.AMOUNT_EXCEEDED} amount violation(s)`);
  if (counts.CATEGORY_NOT_ALLOWED > 0) parts.push(`${counts.CATEGORY_NOT_ALLOWED} category violation(s)`);
  if (counts.MISSING_REQUIRED_FIELD > 0) parts.push(`${counts.MISSING_REQUIRED_FIELD} missing field(s)`);

  return parts.join(', ');
}
