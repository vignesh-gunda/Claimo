/**
 * Sanity CMS Client Wrapper
 * 
 * Provides functions to query and manage expense policies in Sanity CMS.
 * Includes error handling, retry logic, and policy versioning.
 */

import { createClient, type SanityClient } from '@sanity/client';
import type { ExpensePolicy, ExpenseCategory, ErrorCode } from '@/types';
import { sanityConfig } from './schema';

/**
 * Sanity client singleton
 */
let sanityClient: SanityClient | null = null;

/**
 * Get or create Sanity client instance
 */
export function getSanityClient(): SanityClient {
  if (sanityClient) {
    return sanityClient;
  }

  sanityClient = createClient({
    projectId: sanityConfig.projectId,
    dataset: sanityConfig.dataset,
    apiVersion: sanityConfig.apiVersion,
    useCdn: sanityConfig.useCdn,
    token: process.env.SANITY_TOKEN, // Optional: for write operations
  });

  return sanityClient;
}

/**
 * Fetch expense policy by category and department
 * 
 * @param category - Expense category
 * @param department - Department name
 * @returns Expense policy or null if not found
 */
export async function fetchPolicyByCategoryAndDepartment(
  category: ExpenseCategory,
  department: string
): Promise<ExpensePolicy | null> {
  const client = getSanityClient();

  try {
    // Query for exact match first
    const query = `*[_type == "expensePolicy" && category == $category && department == $department] | order(version desc)[0]`;
    const params = { category, department };

    let policy = await client.fetch(query, params);

    // If no exact match, try "All Departments" fallback
    if (!policy) {
      const fallbackQuery = `*[_type == "expensePolicy" && category == $category && department == "All"] | order(version desc)[0]`;
      policy = await client.fetch(fallbackQuery, { category });
    }

    if (!policy) {
      return null;
    }

    return mapSanityPolicyToExpensePolicy(policy);
  } catch (error) {
    console.error('Error fetching policy from Sanity:', error);
    throw new SanityError(
      'Failed to fetch expense policy',
      error as Error,
      'POLICY_UNAVAILABLE'
    );
  }
}

/**
 * Fetch all expense policies
 * 
 * @returns Array of all expense policies
 */
export async function fetchAllPolicies(): Promise<ExpensePolicy[]> {
  const client = getSanityClient();

  try {
    const query = `*[_type == "expensePolicy"] | order(department asc, category asc, version desc)`;
    const policies = await client.fetch(query);

    return policies.map(mapSanityPolicyToExpensePolicy);
  } catch (error) {
    console.error('Error fetching all policies from Sanity:', error);
    throw new SanityError(
      'Failed to fetch expense policies',
      error as Error,
      'POLICY_UNAVAILABLE'
    );
  }
}

/**
 * Fetch policies for a specific department
 * 
 * @param department - Department name
 * @returns Array of policies for the department
 */
export async function fetchPoliciesByDepartment(
  department: string
): Promise<ExpensePolicy[]> {
  const client = getSanityClient();

  try {
    const query = `*[_type == "expensePolicy" && (department == $department || department == "All")] | order(category asc, version desc)`;
    const params = { department };

    const policies = await client.fetch(query, params);

    return policies.map(mapSanityPolicyToExpensePolicy);
  } catch (error) {
    console.error('Error fetching department policies from Sanity:', error);
    throw new SanityError(
      `Failed to fetch policies for department: ${department}`,
      error as Error,
      'POLICY_UNAVAILABLE'
    );
  }
}

/**
 * Create a new expense policy
 * 
 * @param policy - Policy data to create
 * @returns Created policy
 */
export async function createPolicy(
  policy: Omit<ExpensePolicy, 'id' | 'updatedAt'>
): Promise<ExpensePolicy> {
  const client = getSanityClient();

  try {
    const doc = {
      _type: 'expensePolicy',
      department: policy.department,
      category: policy.category,
      limit: policy.limit,
      autoApproveThreshold: policy.autoApproveThreshold,
      requiresJustification: policy.requiresJustification,
      requiredFields: policy.requiredFields,
      allowed: policy.allowed,
      rejectionMessage: policy.rejectionMessage,
      version: policy.version,
      effectiveDate: new Date().toISOString(),
    };

    const created = await client.create(doc);

    return mapSanityPolicyToExpensePolicy(created);
  } catch (error) {
    console.error('Error creating policy in Sanity:', error);
    throw new SanityError(
      'Failed to create expense policy',
      error as Error,
      'POLICY_UNAVAILABLE'
    );
  }
}

/**
 * Update an existing expense policy (creates new version)
 * 
 * @param policyId - Sanity document ID
 * @param updates - Policy updates
 * @returns Updated policy
 */
export async function updatePolicy(
  policyId: string,
  updates: Partial<ExpensePolicy>
): Promise<ExpensePolicy> {
  const client = getSanityClient();

  try {
    // Fetch current policy to increment version
    const current = await client.getDocument(policyId);

    if (!current) {
      throw new Error(`Policy not found: ${policyId}`);
    }

    const newVersion = (current.version || 1) + 1;

    const updated = await client
      .patch(policyId)
      .set({
        ...updates,
        version: newVersion,
        effectiveDate: new Date().toISOString(),
      })
      .commit();

    return mapSanityPolicyToExpensePolicy(updated);
  } catch (error) {
    console.error('Error updating policy in Sanity:', error);
    throw new SanityError(
      'Failed to update expense policy',
      error as Error,
      'POLICY_UNAVAILABLE'
    );
  }
}

/**
 * Delete an expense policy
 * 
 * @param policyId - Sanity document ID
 */
export async function deletePolicy(policyId: string): Promise<void> {
  const client = getSanityClient();

  try {
    await client.delete(policyId);
  } catch (error) {
    console.error('Error deleting policy from Sanity:', error);
    throw new SanityError(
      'Failed to delete expense policy',
      error as Error,
      'POLICY_UNAVAILABLE'
    );
  }
}

/**
 * Check if Sanity CMS is available
 * 
 * @returns True if Sanity is reachable
 */
export async function checkSanityHealth(): Promise<boolean> {
  const client = getSanityClient();

  try {
    // Simple query to check if Sanity is reachable
    await client.fetch(`*[_type == "expensePolicy"][0]`);
    return true;
  } catch (error) {
    console.error('Sanity health check failed:', error);
    return false;
  }
}

/**
 * Map Sanity document to ExpensePolicy type
 */
function mapSanityPolicyToExpensePolicy(doc: any): ExpensePolicy {
  return {
    id: doc._id,
    department: doc.department,
    category: doc.category as ExpenseCategory,
    limit: doc.limit,
    autoApproveThreshold: doc.autoApproveThreshold,
    requiresJustification: doc.requiresJustification,
    requiredFields: doc.requiredFields || [],
    allowed: doc.allowed,
    rejectionMessage: doc.rejectionMessage,
    version: doc.version,
    updatedAt: new Date(doc._updatedAt || doc.effectiveDate || Date.now()),
  };
}

/**
 * Custom error for Sanity operations
 */
export class SanityError extends Error {
  public readonly code: string;
  public readonly originalError: Error;
  public readonly retryable = true;

  constructor(message: string, originalError: Error, code: string = 'POLICY_UNAVAILABLE') {
    super(message);
    this.name = 'SanityError';
    this.code = code;
    this.originalError = originalError;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, SanityError);
    }
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      originalError: {
        name: this.originalError.name,
        message: this.originalError.message,
      },
      retryable: this.retryable,
    };
  }
}

/**
 * Retry wrapper for Sanity operations
 * 
 * @param operation - Async function to execute
 * @param maxRetries - Maximum number of retries (default: 2)
 * @param delayMs - Delay between retries in milliseconds (default: 500)
 */
export async function withSanityRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 2,
  delayMs: number = 500
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxRetries) {
        console.log(`Sanity operation failed, retrying... (attempt ${attempt + 1}/${maxRetries})`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw new SanityError(
    `Sanity operation failed after ${maxRetries + 1} attempts`,
    lastError!,
    'POLICY_UNAVAILABLE'
  );
}
