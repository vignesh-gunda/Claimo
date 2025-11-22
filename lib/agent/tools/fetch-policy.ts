/**
 * Fetch Company Policy Tool
 * Retrieves expense policies from Sanity CMS
 */

import { AgentTool } from './base';
import { ExpensePolicy, ExpenseCategory } from '@/types';
import { fetchPolicyByCategoryAndDepartment } from '@/lib/sanity';

interface FetchPolicyInput {
  category: ExpenseCategory;
  department: string;
}

/**
 * Tool for fetching company expense policies from Sanity CMS
 */
export class FetchPolicyTool implements AgentTool<FetchPolicyInput, ExpensePolicy> {
  name = 'fetch_company_policy';
  description = 'Fetches the applicable expense policy from Sanity CMS based on expense category and employee department. Returns policy limits, required fields, and approval thresholds.';
  sponsor = 'Sanity' as const;
  
  inputSchema = {
    type: 'object' as const,
    properties: {
      category: {
        type: 'string',
        description: 'Expense category (e.g., "Meals & Entertainment", "Travel", "Office Supplies")',
        enum: ['Meals & Entertainment', 'Travel', 'Office Supplies', 'Personal Care', 'Other'],
      },
      department: {
        type: 'string',
        description: 'Employee department (e.g., "Engineering", "Sales", "Marketing")',
      },
    },
    required: ['category', 'department'],
  };

  async execute(params: FetchPolicyInput): Promise<ExpensePolicy> {
    const { category, department } = params;

    try {
      const policy = await fetchPolicyByCategoryAndDepartment(category, department);

      if (!policy) {
        // Return default policy if none found in Sanity
        console.log(`⚠️  No policy found in Sanity for ${category}/${department}, using default policy`);
        return this.getDefaultPolicy(category, department);
      }

      return policy;
    } catch (error) {
      if (error instanceof Error) {
        // Check if this is a CMS unavailability error
        if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
          console.log('⚠️  Sanity CMS unavailable, using default policy');
          return this.getDefaultPolicy(category, department);
        }
        // For other errors, also fall back to default policy
        console.log(`⚠️  Error fetching policy: ${error.message}, using default policy`);
        return this.getDefaultPolicy(category, department);
      }
      return this.getDefaultPolicy(category, department);
    }
  }

  /**
   * Get default policy when Sanity is unavailable or no policy exists
   */
  private getDefaultPolicy(category: ExpenseCategory, department: string): ExpensePolicy {
    // Default limits by category
    const defaultLimits: Record<ExpenseCategory, { limit: number; autoApprove: number }> = {
      'Meals & Entertainment': { limit: 100, autoApprove: 75 },
      'Travel': { limit: 500, autoApprove: 300 },
      'Office Supplies': { limit: 200, autoApprove: 150 },
      'Personal Care': { limit: 50, autoApprove: 30 },
      'Other': { limit: 100, autoApprove: 50 },
    };

    const limits = defaultLimits[category];

    return {
      id: 'default-policy',
      department,
      category,
      limit: limits.limit,
      autoApproveThreshold: limits.autoApprove,
      requiresJustification: category === 'Travel' || category === 'Other',
      requiredFields: ['vendor', 'date', 'totalAmount'],
      allowed: true,
      version: 1,
      updatedAt: new Date(),
    };
  }
}
