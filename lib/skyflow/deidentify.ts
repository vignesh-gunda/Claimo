/**
 * Skyflow DeIdentification (Detect) Integration
 * Uses Skyflow's AI-powered PII detection and tokenization
 */

import {
  Skyflow,
  DeidentifyTextRequest,
  DeidentifyTextOptions,
  ReidentifyTextRequest,
  ReidentifyTextOptions,
} from 'skyflow-node';
import { initializeSkyflowClient } from './client';
import { ExtractedReceiptData } from '@/types';

const VAULT_ID = process.env.SKYFLOW_VAULT_ID!;

/**
 * DeIdentify text containing PII using Skyflow Detect
 * @param text - Text containing potential PII
 * @param expenseId - Expense ID for tracking
 * @returns Tokenized text and token mapping
 */
export async function deidentifyText(
  text: string,
  expenseId: string
): Promise<{
  deidentifiedText: string;
  tokens: Record<string, string>;
}> {
  const skyflowClient = initializeSkyflowClient();

  try {
    // Create deidentify request
    const deidentifyRequest = new DeidentifyTextRequest(text);

    // Create deidentify options
    const deidentifyOptions = new DeidentifyTextOptions();
    
    // Set entity types to detect (optional - Skyflow auto-detects if not specified)
    // deidentifyOptions.setEntityTypes(['PERSON', 'CREDIT_CARD', 'EMAIL', 'PHONE']);

    // Perform deidentification
    const response = await skyflowClient
      .vault(VAULT_ID)
      .deidentifyText(deidentifyRequest, deidentifyOptions);

    // Extract tokens from response
    const tokens: Record<string, string> = {};
    if (response.tokens) {
      Object.entries(response.tokens).forEach(([key, value]) => {
        tokens[key] = value as string;
      });
    }

    return {
      deidentifiedText: response.deidentifiedText || text,
      tokens,
    };
  } catch (error) {
    console.error('Failed to deidentify text:', error);
    throw new Error(`Skyflow deidentification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * ReIdentify tokenized text back to original values
 * @param deidentifiedText - Text with tokens
 * @returns Original text with PII restored
 */
export async function reidentifyText(
  deidentifiedText: string
): Promise<string> {
  const skyflowClient = initializeSkyflowClient();

  try {
    // Create reidentify request
    const reidentifyRequest = new ReidentifyTextRequest(deidentifiedText);

    // Create reidentify options
    const reidentifyOptions = new ReidentifyTextOptions();

    // Perform reidentification
    const response = await skyflowClient
      .vault(VAULT_ID)
      .reidentifyText(reidentifyRequest, reidentifyOptions);

    return response.reidentifiedText || deidentifiedText;
  } catch (error) {
    console.error('Failed to reidentify text:', error);
    throw new Error(`Skyflow reidentification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * DeIdentify receipt data using Skyflow Detect
 * Automatically detects and tokenizes PII in all text fields
 * @param data - Extracted receipt data
 * @param expenseId - Expense ID for tracking
 * @returns Sanitized data with PII tokenized
 */
export async function deidentifyReceiptData(
  data: ExtractedReceiptData,
  expenseId: string
): Promise<{
  sanitizedData: ExtractedReceiptData;
  tokens: Record<string, string>;
}> {
  const allTokens: Record<string, string> = {};

  // Deidentify vendor field
  const vendorResult = await deidentifyText(data.vendor, expenseId);
  allTokens['vendor'] = JSON.stringify(vendorResult.tokens);

  // Deidentify items descriptions
  const sanitizedItems = await Promise.all(
    data.items.map(async (item, index) => {
      const itemResult = await deidentifyText(item.description, expenseId);
      allTokens[`item_${index}_description`] = JSON.stringify(itemResult.tokens);
      
      return {
        ...item,
        description: itemResult.deidentifiedText,
      };
    })
  );

  const sanitizedData: ExtractedReceiptData = {
    ...data,
    vendor: vendorResult.deidentifiedText,
    items: sanitizedItems,
    piiTokens: {
      employeeNames: Object.keys(allTokens).filter(k => k.includes('employee')),
      clientNames: Object.keys(allTokens).filter(k => k.includes('client')),
      creditCardNumbers: Object.keys(allTokens).filter(k => k.includes('card')),
    },
  };

  return {
    sanitizedData,
    tokens: allTokens,
  };
}

/**
 * ReIdentify receipt data back to original values
 * @param data - Sanitized receipt data with tokens
 * @returns Original data with PII restored
 */
export async function reidentifyReceiptData(
  data: ExtractedReceiptData
): Promise<ExtractedReceiptData> {
  // Reidentify vendor field
  const vendor = await reidentifyText(data.vendor);

  // Reidentify items descriptions
  const originalItems = await Promise.all(
    data.items.map(async (item) => {
      const description = await reidentifyText(item.description);
      return {
        ...item,
        description,
      };
    })
  );

  return {
    ...data,
    vendor,
    items: originalItems,
  };
}
