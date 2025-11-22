/**
 * Retry Logic for Skyflow Operations
 * Implements retry with exponential backoff for Skyflow failures
 */

import { ExtractedReceiptData } from '@/types';
import { detectAndVaultPII, VaultingResult } from './vaulting';

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000; // 1 second

/**
 * Custom error for Skyflow failures
 */
export class SkyflowError extends Error {
  constructor(
    message: string,
    public readonly retryable: boolean = true,
    public readonly originalError?: Error
  ) {
    super(message);
    this.name = 'SkyflowError';
  }
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Vault PII with retry logic
 * @param data - Extracted receipt data
 * @param expenseId - Expense ID for tracking
 * @returns Vaulting result or throws error
 */
export async function vaultPIIWithRetry(
  data: ExtractedReceiptData,
  expenseId: string
): Promise<VaultingResult> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      // Attempt to vault PII
      const result = await detectAndVaultPII(data, expenseId);
      
      // Success - return result
      console.log(`Skyflow vaulting succeeded on attempt ${attempt + 1}`);
      return result;
      
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      console.error(
        `Skyflow vaulting attempt ${attempt + 1} failed:`,
        lastError.message
      );
      
      // If this was the last attempt, don't retry
      if (attempt === MAX_RETRIES) {
        break;
      }
      
      // Check if error is retryable
      if (!isRetryableError(error)) {
        console.error('Error is not retryable, aborting');
        break;
      }
      
      // Wait before retrying
      console.log(`Waiting ${RETRY_DELAY_MS}ms before retry...`);
      await sleep(RETRY_DELAY_MS);
    }
  }
  
  // All retries failed - throw error
  throw new SkyflowError(
    `Skyflow tokenization failed after ${MAX_RETRIES + 1} attempts. ` +
    `Expense submission blocked for security. Original error: ${lastError?.message}`,
    false,
    lastError || undefined
  );
}

/**
 * Determine if an error is retryable
 */
function isRetryableError(error: unknown): boolean {
  if (error instanceof SkyflowError) {
    return error.retryable;
  }
  
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    // Network errors are retryable
    if (
      message.includes('network') ||
      message.includes('timeout') ||
      message.includes('econnrefused') ||
      message.includes('enotfound')
    ) {
      return true;
    }
    
    // Rate limiting is retryable
    if (message.includes('rate limit') || message.includes('429')) {
      return true;
    }
    
    // Server errors (5xx) are retryable
    if (message.includes('500') || message.includes('502') || message.includes('503')) {
      return true;
    }
    
    // Authentication errors are not retryable
    if (
      message.includes('unauthorized') ||
      message.includes('forbidden') ||
      message.includes('401') ||
      message.includes('403')
    ) {
      return false;
    }
    
    // Validation errors are not retryable
    if (message.includes('invalid') || message.includes('validation')) {
      return false;
    }
  }
  
  // Default to retryable for unknown errors
  return true;
}

/**
 * Log Skyflow operation for debugging
 */
export function logSkyflowOperation(
  operation: string,
  expenseId: string,
  success: boolean,
  error?: Error
): void {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    operation,
    expenseId,
    success,
    error: error ? {
      message: error.message,
      name: error.name,
    } : undefined,
  };
  
  console.log('Skyflow Operation:', JSON.stringify(logEntry, null, 2));
}
