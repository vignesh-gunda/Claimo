/**
 * Agent Tools Tests
 * Tests for the agent tool system
 */

import { ToolRegistry, createDefaultToolRegistry } from '@/lib/agent/tools';
import { AnalyzeReceiptTool } from '@/lib/agent/tools/analyze-receipt';
import { StoreInRedisTool } from '@/lib/agent/tools/store-redis';
import { FetchPolicyTool } from '@/lib/agent/tools/fetch-policy';
import { VaultSensitiveDataTool } from '@/lib/agent/tools/vault-pii';
import { DetectFraudTool } from '@/lib/agent/tools/detect-fraud';

describe('ToolRegistry', () => {
  it('should register tools without duplicates', () => {
    const registry = new ToolRegistry();
    const tool = new StoreInRedisTool();

    registry.register(tool);
    expect(registry.has('store_in_redis')).toBe(true);

    // Should throw on duplicate registration
    expect(() => registry.register(tool)).toThrow('already registered');
  });

  it('should retrieve registered tools', () => {
    const registry = new ToolRegistry();
    const tool = new StoreInRedisTool();

    registry.register(tool);
    const retrieved = registry.get('store_in_redis');

    expect(retrieved).toBe(tool);
    expect(retrieved?.name).toBe('store_in_redis');
  });

  it('should return all registered tools', () => {
    const registry = new ToolRegistry();
    registry.register(new StoreInRedisTool());
    registry.register(new FetchPolicyTool());

    const all = registry.getAll();
    expect(all).toHaveLength(2);
  });

  it('should generate tool definitions for Anthropic API', () => {
    const registry = new ToolRegistry();
    registry.register(new StoreInRedisTool());

    const definitions = registry.getToolDefinitions();
    expect(definitions).toHaveLength(1);
    expect(definitions[0]).toHaveProperty('name');
    expect(definitions[0]).toHaveProperty('description');
    expect(definitions[0]).toHaveProperty('input_schema');
  });
});

describe('Default Tool Registry', () => {
  it('should create registry with all 5 tools', () => {
    const registry = createDefaultToolRegistry();
    const tools = registry.getAll();

    expect(tools).toHaveLength(5);
    expect(registry.has('analyze_receipt_image')).toBe(true);
    expect(registry.has('store_in_redis')).toBe(true);
    expect(registry.has('fetch_company_policy')).toBe(true);
    expect(registry.has('vault_sensitive_data')).toBe(true);
    expect(registry.has('detect_fraud_patterns')).toBe(true);
  });

  it('should have correct sponsor assignments', () => {
    const registry = createDefaultToolRegistry();

    expect(registry.get('analyze_receipt_image')?.sponsor).toBe('Anthropic');
    expect(registry.get('store_in_redis')?.sponsor).toBe('Redis');
    expect(registry.get('fetch_company_policy')?.sponsor).toBe('Sanity');
    expect(registry.get('vault_sensitive_data')?.sponsor).toBe('Skyflow');
    expect(registry.get('detect_fraud_patterns')?.sponsor).toBe('Anthropic');
  });
});

describe('Tool Schemas', () => {
  it('should have valid input schemas', () => {
    const tools = [
      new AnalyzeReceiptTool(),
      new StoreInRedisTool(),
      new FetchPolicyTool(),
      new VaultSensitiveDataTool(),
      new DetectFraudTool(),
    ];

    tools.forEach(tool => {
      expect(tool.inputSchema).toHaveProperty('type', 'object');
      expect(tool.inputSchema).toHaveProperty('properties');
      expect(typeof tool.inputSchema.properties).toBe('object');
    });
  });

  it('should have required fields defined', () => {
    const analyzeReceipt = new AnalyzeReceiptTool();
    expect(analyzeReceipt.inputSchema.required).toContain('imageBase64');
    expect(analyzeReceipt.inputSchema.required).toContain('mimeType');

    const fetchPolicy = new FetchPolicyTool();
    expect(fetchPolicy.inputSchema.required).toContain('category');
    expect(fetchPolicy.inputSchema.required).toContain('department');
  });
});

describe('Tool Metadata', () => {
  it('should have descriptive names and descriptions', () => {
    const tools = createDefaultToolRegistry().getAll();

    tools.forEach(tool => {
      expect(tool.name).toBeTruthy();
      expect(tool.name.length).toBeGreaterThan(0);
      expect(tool.description).toBeTruthy();
      expect(tool.description.length).toBeGreaterThan(10);
    });
  });

  it('should use snake_case for tool names', () => {
    const tools = createDefaultToolRegistry().getAll();

    tools.forEach(tool => {
      expect(tool.name).toMatch(/^[a-z_]+$/);
    });
  });
});
