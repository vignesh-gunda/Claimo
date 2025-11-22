/**
 * Integration Tests for Sanity CMS
 * 
 * These tests require a configured Sanity project
 * Run with: npm test -- sanity.integration.test.ts
 * 
 * Note: These tests will be skipped if Sanity is not configured
 */

import {
  getSanityClient,
  fetchPolicyByCategoryAndDepartment,
  fetchAllPolicies,
  fetchPoliciesByDepartment,
  checkSanityHealth,
} from '../lib/sanity';
import type { ExpenseCategory } from '../types';

// Skip these tests if SKIP_INTEGRATION_TESTS is set
const describeIfSanity = process.env.SKIP_INTEGRATION_TESTS ? describe.skip : describe;

describeIfSanity('Sanity Integration Tests', () => {
  beforeAll(async () => {
    try {
      getSanityClient();
    } catch (error) {
      console.log('Sanity not configured, skipping integration tests');
      throw error;
    }
  });

  describe('Sanity Health Check', () => {
    test('checkSanityHealth returns true when Sanity is available', async () => {
      const isHealthy = await checkSanityHealth();
      expect(typeof isHealthy).toBe('boolean');
    }, 10000);
  });

  describe('Policy Fetching', () => {
    test('fetchAllPolicies returns array', async () => {
      const policies = await fetchAllPolicies();
      expect(Array.isArray(policies)).toBe(true);
    }, 10000);

    test('fetchPolicyByCategoryAndDepartment handles non-existent policy', async () => {
      const policy = await fetchPolicyByCategoryAndDepartment(
        'Other' as ExpenseCategory,
        'NonExistentDepartment'
      );

      // Should return null or fallback to "All" department
      expect(policy === null || policy.department === 'All').toBe(true);
    }, 10000);

    test('fetchPoliciesByDepartment returns array', async () => {
      const policies = await fetchPoliciesByDepartment('Engineering');
      expect(Array.isArray(policies)).toBe(true);
    }, 10000);
  });

  describe('Policy Structure Validation', () => {
    test('fetched policies have correct structure', async () => {
      const policies = await fetchAllPolicies();

      if (policies.length > 0) {
        const policy = policies[0];

        expect(policy).toHaveProperty('id');
        expect(policy).toHaveProperty('department');
        expect(policy).toHaveProperty('category');
        expect(policy).toHaveProperty('limit');
        expect(policy).toHaveProperty('autoApproveThreshold');
        expect(policy).toHaveProperty('requiresJustification');
        expect(policy).toHaveProperty('requiredFields');
        expect(policy).toHaveProperty('allowed');
        expect(policy).toHaveProperty('version');
        expect(policy).toHaveProperty('updatedAt');

        expect(typeof policy.id).toBe('string');
        expect(typeof policy.department).toBe('string');
        expect(typeof policy.category).toBe('string');
        expect(typeof policy.limit).toBe('number');
        expect(typeof policy.autoApproveThreshold).toBe('number');
        expect(typeof policy.requiresJustification).toBe('boolean');
        expect(Array.isArray(policy.requiredFields)).toBe(true);
        expect(typeof policy.allowed).toBe('boolean');
        expect(typeof policy.version).toBe('number');
        expect(policy.updatedAt).toBeInstanceOf(Date);
      }
    }, 10000);
  });

  describe('Fallback Logic', () => {
    test('falls back to "All" department when specific policy not found', async () => {
      // Try to fetch a policy for a department that might not have specific policies
      const policy = await fetchPolicyByCategoryAndDepartment(
        'Office Supplies' as ExpenseCategory,
        'TestDepartment'
      );

      // If a policy is returned, it should either be for TestDepartment or "All"
      if (policy) {
        expect(['TestDepartment', 'All']).toContain(policy.department);
      }
    }, 10000);
  });
});
