/**
 * PII Detection and Vaulting Utilities
 * Detects personally identifiable information in expense data
 */

import { ExtractedReceiptData } from '@/types';

export interface PIIDetectionResult {
  hasPII: boolean;
  piiFields: {
    employeeNames?: string[];
    clientNames?: string[];
    creditCardNumbers?: string[];
  };
  fieldsToVault: Record<string, string>;
}

/**
 * Detect PII in extracted receipt data
 * @param data - Extracted receipt data
 * @returns Detection result with identified PII
 */
export function detectPII(data: ExtractedReceiptData): PIIDetectionResult {
  const result: PIIDetectionResult = {
    hasPII: false,
    piiFields: {},
    fieldsToVault: {},
  };

  // Check for employee names in vendor field or items
  const employeeNames = extractEmployeeNames(data);
  if (employeeNames.length > 0) {
    result.hasPII = true;
    result.piiFields.employeeNames = employeeNames;
    employeeNames.forEach((name, index) => {
      result.fieldsToVault[`employeeName_${index}`] = name;
    });
  }

  // Check for client names in vendor field or items
  const clientNames = extractClientNames(data);
  if (clientNames.length > 0) {
    result.hasPII = true;
    result.piiFields.clientNames = clientNames;
    clientNames.forEach((name, index) => {
      result.fieldsToVault[`clientName_${index}`] = name;
    });
  }

  // Check for attendee names in meal metadata
  if (data.mealMetadata?.attendees) {
    result.hasPII = true;
    const attendeeNames: string[] = [];
    data.mealMetadata.attendees.forEach((attendee, index) => {
      result.fieldsToVault[`attendee_${index}_name`] = attendee.name;
      attendeeNames.push(attendee.name);
      if (attendee.company) {
        result.fieldsToVault[`attendee_${index}_company`] = attendee.company;
      }
    });
    result.piiFields.employeeNames = attendeeNames;
  }

  // Check for credit card numbers in items or descriptions
  const creditCardNumbers = extractCreditCardNumbers(data);
  if (creditCardNumbers.length > 0) {
    result.hasPII = true;
    result.piiFields.creditCardNumbers = creditCardNumbers;
    creditCardNumbers.forEach((cardNumber, index) => {
      result.fieldsToVault[`creditCard_${index}`] = cardNumber;
    });
  }

  return result;
}

/**
 * Extract employee names from receipt data
 * Looks for common patterns like "Employee: John Doe" or "Server: Jane Smith"
 */
function extractEmployeeNames(data: ExtractedReceiptData): string[] {
  const names: string[] = [];
  const employeePatterns = [
    /employee:\s*([a-z\s]+)/i,
    /server:\s*([a-z\s]+)/i,
    /staff:\s*([a-z\s]+)/i,
    /served by:\s*([a-z\s]+)/i,
  ];

  // Check vendor field
  if (data.vendor) {
    for (const pattern of employeePatterns) {
      const match = data.vendor.match(pattern);
      if (match && match[1]) {
        names.push(match[1].trim());
      }
    }
  }

  // Check items descriptions
  if (data.items) {
    for (const item of data.items) {
      for (const pattern of employeePatterns) {
        const match = item.description.match(pattern);
        if (match && match[1]) {
          names.push(match[1].trim());
        }
      }
    }
  }

  return Array.from(new Set(names)); // Remove duplicates
}

/**
 * Extract client names from receipt data
 * Looks for patterns like "Client: ABC Corp" or "Customer: John Doe"
 */
function extractClientNames(data: ExtractedReceiptData): string[] {
  const names: string[] = [];
  const clientPatterns = [
    /client:\s*([a-z\s]+)/i,
    /customer:\s*([a-z\s]+)/i,
    /guest:\s*([a-z\s]+)/i,
    /for:\s*([a-z\s]+)/i,
  ];

  // Check vendor field
  if (data.vendor) {
    for (const pattern of clientPatterns) {
      const match = data.vendor.match(pattern);
      if (match && match[1]) {
        names.push(match[1].trim());
      }
    }
  }

  // Check items descriptions
  if (data.items) {
    for (const item of data.items) {
      for (const pattern of clientPatterns) {
        const match = item.description.match(pattern);
        if (match && match[1]) {
          names.push(match[1].trim());
        }
      }
    }
  }

  return Array.from(new Set(names)); // Remove duplicates
}

/**
 * Extract credit card numbers from receipt data
 * Looks for patterns matching credit card formats (last 4 digits or full numbers)
 */
function extractCreditCardNumbers(data: ExtractedReceiptData): string[] {
  const cardNumbers: string[] = [];
  
  // Pattern for full credit card numbers (with or without spaces/dashes)
  const fullCardPattern = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g;
  
  // Pattern for last 4 digits (common on receipts)
  const last4Pattern = /(?:card|visa|mastercard|amex|discover)[\s#:]*(?:ending in|xxxx)?[\s-]*(\d{4})/gi;

  // Check vendor field
  if (data.vendor) {
    const fullMatches = data.vendor.match(fullCardPattern);
    if (fullMatches) {
      cardNumbers.push(...fullMatches.map(m => m.replace(/[\s-]/g, '')));
    }
    
    const last4Matches = Array.from(data.vendor.matchAll(last4Pattern));
    if (last4Matches.length > 0) {
      cardNumbers.push(...last4Matches.map(m => `****${m[1]}`));
    }
  }

  // Check items descriptions
  if (data.items) {
    for (const item of data.items) {
      const fullMatches = item.description.match(fullCardPattern);
      if (fullMatches) {
        cardNumbers.push(...fullMatches.map(m => m.replace(/[\s-]/g, '')));
      }
      
      const last4Matches = Array.from(item.description.matchAll(last4Pattern));
      if (last4Matches.length > 0) {
        cardNumbers.push(...last4Matches.map(m => `****${m[1]}`));
      }
    }
  }

  return Array.from(new Set(cardNumbers)); // Remove duplicates
}

/**
 * Replace PII in extracted data with tokens
 * @param data - Original extracted data
 * @param tokens - Mapping of field names to tokens
 * @returns Data with PII replaced by tokens
 */
export function replacePIIWithTokens(
  data: ExtractedReceiptData,
  tokens: Record<string, string>
): ExtractedReceiptData {
  const sanitizedData = { ...data };

  // Store tokens in the piiTokens field
  sanitizedData.piiTokens = {
    employeeNames: [],
    clientNames: [],
    creditCardNumbers: [],
  };

  // Replace employee names
  Object.entries(tokens).forEach(([fieldName, token]) => {
    if (fieldName.startsWith('employeeName_')) {
      sanitizedData.piiTokens!.employeeNames!.push(token);
    } else if (fieldName.startsWith('clientName_')) {
      sanitizedData.piiTokens!.clientNames!.push(token);
    } else if (fieldName.startsWith('creditCard_')) {
      sanitizedData.piiTokens!.creditCardNumbers!.push(token);
    }
  });

  return sanitizedData;
}

/**
 * Validate that no PII remains in the data
 * @param data - Data to validate
 * @returns True if no PII detected, false otherwise
 */
export function validateNoPII(data: ExtractedReceiptData): boolean {
  const detection = detectPII(data);
  return !detection.hasPII;
}
