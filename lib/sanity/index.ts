/**
 * Sanity CMS Module
 * 
 * Exports all Sanity-related functionality
 */

// Client functions
export {
  getSanityClient,
  fetchPolicyByCategoryAndDepartment,
  fetchAllPolicies,
  fetchPoliciesByDepartment,
  createPolicy,
  updatePolicy,
  deletePolicy,
  checkSanityHealth,
  withSanityRetry,
  SanityError,
} from './client';

// Schema and configuration
export {
  expensePolicySchema,
  schemas,
  sanityConfig,
  isValidExpenseCategory,
  isValidDepartment,
} from './schema';
