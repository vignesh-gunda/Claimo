/**
 * High-level PII Vaulting Functions
 * Combines detection and vaulting into easy-to-use functions
 */

import { ExtractedReceiptData } from '@/types';
import { detectPII, replacePIIWithTokens, validateNoPII } from './pii-detector';
import { vaultData, detokenizeData } from './client';

export interface VaultingResult {
  sanitizedData: ExtractedReceiptData;
  tokens: Record<string, string>;
  hasPII: boolean;
  piiFields: {
    employeeNames?: string[];
    clientNames?: string[];
    creditCardNumbers?: string[];
  };
}

/**
 * Detect and vault all PII in extracted receipt data
 * @param data - Extracted receipt data
 * @param expenseId - Expense ID for tracking
 * @returns Sanitized data with PII replaced by tokens
 */
export async function detectAndVaultPII(
  data: ExtractedReceiptData,
  expenseId: string
): Promise<VaultingResult> {
  // Step 1: Detect PII
  const detection = detectPII(data);

  // If no PII found, return original data
  if (!detection.hasPII) {
    return {
      sanitizedData: data,
      tokens: {},
      hasPII: false,
      piiFields: {},
    };
  }

  // Step 2: Vault the detected PII
  const tokens = await vaultData(detection.fieldsToVault, expenseId);

  // Step 3: Replace PII with tokens in the data
  const sanitizedData = replacePIIWithTokens(data, tokens);

  return {
    sanitizedData,
    tokens,
    hasPII: true,
    piiFields: detection.piiFields,
  };
}

/**
 * Retrieve original PII values from tokens
 * @param data - Data containing tokens
 * @returns Data with original PII values restored
 */
export async function retrievePIIFromTokens(
  data: ExtractedReceiptData
): Promise<ExtractedReceiptData> {
  if (!data.piiTokens) {
    return data; // No tokens to retrieve
  }

  // Build token map
  const tokenMap: Record<string, string> = {};
  
  if (data.piiTokens.employeeNames) {
    data.piiTokens.employeeNames.forEach((token, index) => {
      tokenMap[`employeeName_${index}`] = token;
    });
  }
  
  if (data.piiTokens.clientNames) {
    data.piiTokens.clientNames.forEach((token, index) => {
      tokenMap[`clientName_${index}`] = token;
    });
  }
  
  if (data.piiTokens.creditCardNumbers) {
    data.piiTokens.creditCardNumbers.forEach((token, index) => {
      tokenMap[`creditCard_${index}`] = token;
    });
  }

  // Detokenize
  const originalValues = await detokenizeData(tokenMap);

  // Reconstruct data with original values
  const restoredData = { ...data };
  
  // Note: In a real implementation, you would need to track where in the
  // original data structure each PII value came from to restore it properly.
  // For now, we'll just store the original values in a metadata field.
  restoredData.piiTokens = {
    employeeNames: Object.entries(originalValues)
      .filter(([key]) => key.startsWith('employeeName_'))
      .map(([, value]) => value),
    clientNames: Object.entries(originalValues)
      .filter(([key]) => key.startsWith('clientName_'))
      .map(([, value]) => value),
    creditCardNumbers: Object.entries(originalValues)
      .filter(([key]) => key.startsWith('creditCard_'))
      .map(([, value]) => value),
  };

  return restoredData;
}

/**
 * Validate that PII vaulting was successful
 * @param originalData - Original data before vaulting
 * @param sanitizedData - Data after vaulting
 * @returns True if vaulting was successful
 */
export function validateVaulting(
  originalData: ExtractedReceiptData,
  sanitizedData: ExtractedReceiptData
): boolean {
  // Check that original data had PII
  const originalDetection = detectPII(originalData);
  if (!originalDetection.hasPII) {
    return true; // Nothing to vault
  }

  // Check that sanitized data has no PII
  const sanitizedDetection = detectPII(sanitizedData);
  if (sanitizedDetection.hasPII) {
    return false; // PII still present
  }

  // Check that tokens were created
  if (!sanitizedData.piiTokens) {
    return false; // No tokens created
  }

  return true;
}

/**
 * Simple wrapper for vaulting data (for backward compatibility)
 * @param data - Record of field names to sensitive values
 * @param expenseId - Expense ID for tracking
 * @returns Record of field names to tokens
 */
export async function vaultPII(
  data: Record<string, string | string[]>,
  expenseId: string
): Promise<Record<string, string | string[]>> {
  // Flatten any array values to strings and ensure all values are strings
  const flatData: Record<string, string> = {};
  for (const [key, value] of Object.entries(data)) {
    // Skip null, undefined, or empty values
    if (value === null || value === undefined) {
      continue;
    }
    
    // Convert to string
    if (Array.isArray(value)) {
      const stringArray = value.filter(v => v !== null && v !== undefined).map(v => String(v));
      if (stringArray.length > 0) {
        flatData[key] = stringArray.join(', ');
      }
    } else if (typeof value === 'string') {
      if (value.trim() !== '') {
        flatData[key] = value;
      }
    } else {
      // Convert other types to string
      const stringValue = String(value);
      if (stringValue && stringValue !== 'undefined' && stringValue !== 'null') {
        flatData[key] = stringValue;
      }
    }
  }

  // Vault the data
  const tokens = await vaultData(flatData, expenseId);
  
  return tokens;
}
