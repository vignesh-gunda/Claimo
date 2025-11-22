/**
 * Base Agent Tool Interface
 * Defines the structure for all agent tools
 */

import { SponsorService } from '@/types';

/**
 * Base interface for all agent tools
 */
export interface AgentTool<TInput = any, TOutput = any> {
  name: string;
  description: string;
  sponsor: SponsorService;
  inputSchema: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
  execute(params: TInput): Promise<TOutput>;
}

/**
 * Tool execution result with metadata
 */
export interface ToolExecutionResult<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
    retryable: boolean;
  };
  executionTime: number;
  timestamp: Date;
}

/**
 * Tool registry for managing available tools
 */
export class ToolRegistry {
  private tools: Map<string, AgentTool> = new Map();

  /**
   * Register a tool
   */
  register(tool: AgentTool): void {
    if (this.tools.has(tool.name)) {
      throw new Error(`Tool "${tool.name}" is already registered`);
    }
    this.tools.set(tool.name, tool);
  }

  /**
   * Get a tool by name
   */
  get(name: string): AgentTool | undefined {
    return this.tools.get(name);
  }

  /**
   * Get all registered tools
   */
  getAll(): AgentTool[] {
    return Array.from(this.tools.values());
  }

  /**
   * Check if tool exists
   */
  has(name: string): boolean {
    return this.tools.has(name);
  }

  /**
   * Get tool definitions for Anthropic API
   */
  getToolDefinitions(): any[] {
    return this.getAll().map(tool => ({
      name: tool.name,
      description: tool.description,
      input_schema: tool.inputSchema,
    }));
  }
}

/**
 * Execute a tool with error handling and timing
 */
export async function executeToolSafely<T>(
  tool: AgentTool,
  params: any,
  userId?: string,
  expenseId?: string
): Promise<ToolExecutionResult<T>> {
  const startTime = Date.now();
  
  try {
    const data = await tool.execute(params);
    const executionTime = Date.now() - startTime;
    
    // Log successful execution
    const { logToolSuccess } = await import('../logger');
    logToolSuccess(tool.name, tool.sponsor, params, executionTime, userId, expenseId);
    
    return {
      success: true,
      data,
      executionTime,
      timestamp: new Date(),
    };
  } catch (error) {
    const executionTime = Date.now() - startTime;
    
    // Log failure
    const { logToolFailure } = await import('../logger');
    logToolFailure(
      tool.name,
      tool.sponsor,
      params,
      error instanceof Error ? error : new Error(String(error)),
      executionTime,
      userId,
      expenseId
    );
    
    return {
      success: false,
      error: {
        message: error instanceof Error ? error.message : String(error),
        code: 'TOOL_EXECUTION_ERROR',
        retryable: isRetryableError(error),
      },
      executionTime,
      timestamp: new Date(),
    };
  }
}

/**
 * Determine if error is retryable
 */
function isRetryableError(error: unknown): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return (
      message.includes('network') ||
      message.includes('timeout') ||
      message.includes('rate limit') ||
      message.includes('503') ||
      message.includes('502')
    );
  }
  return false;
}
