/**
 * Agent Tool Logger
 * Logs tool execution and failures with sanitized parameters
 */

import { SponsorService } from '@/types';

export interface ToolLogEntry {
  timestamp: Date;
  level: 'info' | 'error' | 'warn';
  toolName: string;
  sponsor: SponsorService;
  userId?: string;
  expenseId?: string;
  parameters: Record<string, any>;
  error?: {
    message: string;
    code: string;
    stack?: string;
  };
  executionTime?: number;
}

/**
 * Sanitize parameters to remove PII before logging
 */
function sanitizeParameters(params: any): any {
  if (!params || typeof params !== 'object') {
    return params;
  }

  const sanitized = { ...params };

  // List of fields that should be redacted
  const piiFields = [
    'imageBase64',
    'creditCard',
    'creditCardNumber',
    'ssn',
    'employeeName',
    'clientName',
    'email',
    'phone',
    'address',
  ];

  // Recursively sanitize nested objects
  for (const key in sanitized) {
    if (piiFields.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeParameters(sanitized[key]);
    }
  }

  return sanitized;
}

/**
 * Log tool execution
 */
export function logToolExecution(entry: Omit<ToolLogEntry, 'timestamp' | 'parameters'> & { parameters: any }): void {
  const logEntry: ToolLogEntry = {
    ...entry,
    timestamp: new Date(),
    parameters: sanitizeParameters(entry.parameters),
  };

  const logMessage = formatLogMessage(logEntry);

  if (entry.level === 'error') {
    console.error(logMessage);
  } else if (entry.level === 'warn') {
    console.warn(logMessage);
  } else {
    console.log(logMessage);
  }

  // In production, you would send this to a logging service
  // e.g., Datadog, CloudWatch, etc.
}

/**
 * Format log message for console output
 */
function formatLogMessage(entry: ToolLogEntry): string {
  const parts = [
    `[${entry.timestamp.toISOString()}]`,
    `[${entry.level.toUpperCase()}]`,
    `[${entry.sponsor}]`,
    `Tool: ${entry.toolName}`,
  ];

  if (entry.userId) {
    parts.push(`User: ${entry.userId}`);
  }

  if (entry.expenseId) {
    parts.push(`Expense: ${entry.expenseId}`);
  }

  if (entry.executionTime !== undefined) {
    parts.push(`Duration: ${entry.executionTime}ms`);
  }

  if (entry.error) {
    parts.push(`Error: ${entry.error.message}`);
    if (entry.error.code) {
      parts.push(`Code: ${entry.error.code}`);
    }
  }

  return parts.join(' | ');
}

/**
 * Log tool success
 */
export function logToolSuccess(
  toolName: string,
  sponsor: SponsorService,
  parameters: any,
  executionTime: number,
  userId?: string,
  expenseId?: string
): void {
  logToolExecution({
    level: 'info',
    toolName,
    sponsor,
    userId,
    expenseId,
    parameters,
    executionTime,
  });
}

/**
 * Log tool failure
 */
export function logToolFailure(
  toolName: string,
  sponsor: SponsorService,
  parameters: any,
  error: Error,
  executionTime: number,
  userId?: string,
  expenseId?: string
): void {
  logToolExecution({
    level: 'error',
    toolName,
    sponsor,
    userId,
    expenseId,
    parameters,
    error: {
      message: error.message,
      code: 'TOOL_EXECUTION_ERROR',
      stack: error.stack,
    },
    executionTime,
  });
}
