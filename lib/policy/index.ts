/**
 * Policy Validation Module
 * Exports all policy validation functionality
 */

export {
  validateExpenseAgainstPolicy,
  checkAmountLimit,
  isWithinAutoApproveThreshold,
  checkRequiredFields,
  isCategoryAllowed,
  calculateOverage,
  formatValidationResult,
  getViolationSummary,
} from './validator';
