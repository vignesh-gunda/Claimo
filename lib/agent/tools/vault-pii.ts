/**
 * Vault Sensitive Data Tool
 * Tokenizes PII using Skyflow
 */

import { AgentTool } from './base';
import { vaultPII } from '@/lib/skyflow/vaulting';

interface VaultPIIInput {
  data: Record<string, string | string[]>;
  expenseId: string;
}

interface VaultPIIOutput {
  tokens: Record<string, string | string[]>;
  vaultedFields: string[];
}

/**
 * Tool for vaulting sensitive PII data using Skyflow
 */
export class VaultSensitiveDataTool implements AgentTool<VaultPIIInput, VaultPIIOutput> {
  name = 'vault_sensitive_data';
  description = 'Tokenizes personally identifiable information (PII) using Skyflow vault. Detects and vaults employee names, client names, and credit card numbers. Returns tokens that can be used in place of the original sensitive data.';
  sponsor = 'Skyflow' as const;
  
  inputSchema = {
    type: 'object' as const,
    properties: {
      data: {
        type: 'object',
        description: 'Object containing fields to vault. Keys are field names, values are the sensitive data.',
      },
      expenseId: {
        type: 'string',
        description: 'Unique expense ID to associate with the vaulted data',
      },
    },
    required: ['data', 'expenseId'],
  };

  async execute(params: VaultPIIInput): Promise<VaultPIIOutput> {
    const { data, expenseId } = params;

    try {
      // Vault the PII data
      const tokens = await vaultPII(data, expenseId);

      // Track which fields were vaulted
      const vaultedFields = Object.keys(tokens);

      return {
        tokens,
        vaultedFields,
      };
    } catch (error) {
      // Log the error but don't block submission
      console.warn('⚠️  Skyflow vaulting failed, continuing without PII vaulting:', error);
      
      // Return empty result instead of throwing
      return {
        tokens: {},
        vaultedFields: [],
      };
    }
  }
}
