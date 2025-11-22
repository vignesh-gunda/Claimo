/**
 * Agent Tools Index
 * Exports all agent tools and provides a default registry
 */

export { AgentTool, ToolRegistry, ToolExecutionResult, executeToolSafely } from './base';
export { AnalyzeReceiptTool } from './analyze-receipt';
export { StoreInRedisTool } from './store-redis';
export { FetchPolicyTool } from './fetch-policy';
export { VaultSensitiveDataTool } from './vault-pii';
export { DetectFraudTool } from './detect-fraud';

import { ToolRegistry } from './base';
import { AnalyzeReceiptTool } from './analyze-receipt';
import { StoreInRedisTool } from './store-redis';
import { FetchPolicyTool } from './fetch-policy';
import { VaultSensitiveDataTool } from './vault-pii';
import { DetectFraudTool } from './detect-fraud';

/**
 * Create and configure the default tool registry
 */
export function createDefaultToolRegistry(): ToolRegistry {
  const registry = new ToolRegistry();

  // Register all tools
  registry.register(new AnalyzeReceiptTool());
  registry.register(new StoreInRedisTool());
  registry.register(new FetchPolicyTool());
  
  // Register Skyflow tool only if available (optional)
  try {
    registry.register(new VaultSensitiveDataTool());
  } catch (error) {
    console.warn('⚠️  Skyflow vaulting tool not available, PII vaulting will be skipped');
  }
  
  registry.register(new DetectFraudTool());

  return registry;
}

/**
 * Default tool registry instance
 */
export const defaultToolRegistry = createDefaultToolRegistry();
