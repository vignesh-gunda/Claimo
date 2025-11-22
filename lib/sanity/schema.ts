/**
 * Sanity CMS Schema for Expense Policies
 * 
 * Defines the structure for expense policy documents in Sanity CMS.
 * Finance teams can manage these policies through Sanity Studio.
 */

import type { ExpenseCategory } from '@/types';

/**
 * Expense Policy Schema Definition
 * 
 * This schema defines how expense policies are structured in Sanity CMS.
 * Each policy specifies rules for a specific department and expense category.
 */
export const expensePolicySchema = {
  name: 'expensePolicy',
  title: 'Expense Policy',
  type: 'document',
  fields: [
    {
      name: 'department',
      title: 'Department',
      type: 'string',
      description: 'Department this policy applies to (e.g., Engineering, Sales, Marketing)',
      validation: (Rule: any) => Rule.required(),
      options: {
        list: [
          { title: 'Engineering', value: 'Engineering' },
          { title: 'Sales', value: 'Sales' },
          { title: 'Marketing', value: 'Marketing' },
          { title: 'Finance', value: 'Finance' },
          { title: 'Operations', value: 'Operations' },
          { title: 'HR', value: 'HR' },
          { title: 'All Departments', value: 'All' },
        ],
      },
    },
    {
      name: 'category',
      title: 'Expense Category',
      type: 'string',
      description: 'Type of expense this policy covers',
      validation: (Rule: any) => Rule.required(),
      options: {
        list: [
          { title: 'Meals & Entertainment', value: 'Meals & Entertainment' },
          { title: 'Travel', value: 'Travel' },
          { title: 'Office Supplies', value: 'Office Supplies' },
          { title: 'Personal Care', value: 'Personal Care' },
          { title: 'Other', value: 'Other' },
        ],
      },
    },
    {
      name: 'limit',
      title: 'Spending Limit',
      type: 'number',
      description: 'Maximum amount allowed for this expense type (in dollars)',
      validation: (Rule: any) => Rule.required().min(0),
    },
    {
      name: 'autoApproveThreshold',
      title: 'Auto-Approve Threshold',
      type: 'number',
      description: 'Expenses below this amount are automatically approved (in dollars)',
      validation: (Rule: any) => Rule.required().min(0),
    },
    {
      name: 'requiresJustification',
      title: 'Requires Justification',
      type: 'boolean',
      description: 'Whether employees must provide justification for this expense type',
      validation: (Rule: any) => Rule.required(),
      initialValue: false,
    },
    {
      name: 'requiredFields',
      title: 'Required Fields',
      type: 'array',
      description: 'Fields that must be filled in for this expense type',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'Vendor', value: 'vendor' },
          { title: 'Date', value: 'date' },
          { title: 'Amount', value: 'amount' },
          { title: 'Tax', value: 'tax' },
          { title: 'Items', value: 'items' },
          { title: 'Justification', value: 'justification' },
          { title: 'Client Name', value: 'clientName' },
          { title: 'Project Code', value: 'projectCode' },
        ],
      },
    },
    {
      name: 'allowed',
      title: 'Category Allowed',
      type: 'boolean',
      description: 'Whether this expense category is allowed for this department',
      validation: (Rule: any) => Rule.required(),
      initialValue: true,
    },
    {
      name: 'rejectionMessage',
      title: 'Rejection Message',
      type: 'text',
      description: 'Message to display when an expense is rejected (optional)',
      rows: 3,
    },
    {
      name: 'version',
      title: 'Policy Version',
      type: 'number',
      description: 'Version number for audit trail',
      validation: (Rule: any) => Rule.required().min(1),
      initialValue: 1,
      readOnly: false,
    },
    {
      name: 'effectiveDate',
      title: 'Effective Date',
      type: 'datetime',
      description: 'When this policy version becomes effective',
      validation: (Rule: any) => Rule.required(),
      initialValue: () => new Date().toISOString(),
    },
    {
      name: 'notes',
      title: 'Internal Notes',
      type: 'text',
      description: 'Internal notes about this policy (not shown to employees)',
      rows: 3,
    },
  ],
  preview: {
    select: {
      department: 'department',
      category: 'category',
      limit: 'limit',
      allowed: 'allowed',
    },
    prepare(selection: any) {
      const { department, category, limit, allowed } = selection;
      const status = allowed ? '✅' : '❌';
      return {
        title: `${department} - ${category}`,
        subtitle: `${status} Limit: $${limit}`,
      };
    },
  },
};

/**
 * All Sanity schemas for the Claimo application
 */
export const schemas = [expensePolicySchema];

/**
 * Sanity configuration for the Claimo project
 */
export const sanityConfig = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID || '',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  useCdn: false, // Use CDN for production, false for development
};

/**
 * Type guard to check if a category is valid
 */
export function isValidExpenseCategory(category: string): category is ExpenseCategory {
  return [
    'Meals & Entertainment',
    'Travel',
    'Office Supplies',
    'Personal Care',
    'Other',
  ].includes(category);
}

/**
 * Type guard to check if a department is valid
 */
export function isValidDepartment(department: string): boolean {
  return [
    'Engineering',
    'Sales',
    'Marketing',
    'Finance',
    'Operations',
    'HR',
    'All',
  ].includes(department);
}
