/**
 * Analyze Receipt Image Tool
 * Uses Claude Vision API to extract structured data from receipt images
 */

import Anthropic from '@anthropic-ai/sdk';
import { AgentTool } from './base';
import { ExtractedReceiptData, ExpenseCategory } from '@/types';

interface AnalyzeReceiptInput {
  imageBase64: string;
  mimeType: string;
}

/**
 * Tool for analyzing receipt images using Claude Vision
 */
export class AnalyzeReceiptTool implements AgentTool<AnalyzeReceiptInput, ExtractedReceiptData> {
  name = 'analyze_receipt_image';
  description = 'Analyzes a receipt image using Claude Vision API to extract structured data including vendor, date, amount, items, and category. Returns confidence scores for each field.';
  sponsor = 'Anthropic' as const;
  
  inputSchema = {
    type: 'object' as const,
    properties: {
      imageBase64: {
        type: 'string',
        description: 'Base64-encoded receipt image',
      },
      mimeType: {
        type: 'string',
        description: 'MIME type of the image (e.g., image/jpeg, image/png)',
      },
    },
    required: ['imageBase64', 'mimeType'],
  };

  private client: Anthropic;

  constructor() {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY environment variable is required');
    }
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async execute(params: AnalyzeReceiptInput): Promise<ExtractedReceiptData> {
    const { imageBase64, mimeType } = params;

    const prompt = `Analyze this receipt image and extract the following information in JSON format:

{
  "vendor": "name of the business/vendor",
  "date": "date in YYYY-MM-DD format",
  "totalAmount": number (total amount as a number),
  "tax": number (tax amount as a number, 0 if not found),
  "items": [
    {
      "description": "item description",
      "quantity": number,
      "unitPrice": number,
      "totalPrice": number
    }
  ],
  "category": "one of: Meals & Entertainment, Travel, Office Supplies, Personal Care, Other",
  "confidence": {
    "vendor": number between 0 and 1,
    "date": number between 0 and 1,
    "amount": number between 0 and 1
  }
}

Important:
- Extract ALL items from the receipt
- Confidence scores should reflect how clear/readable each field is
- Use confidence < 0.7 for unclear or partially visible fields
- Category should be your best guess based on the vendor and items
- If a field is not found, use reasonable defaults (empty string, 0, empty array)
- Return ONLY valid JSON, no additional text`;

    try {
      const response = await this.client.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: mimeType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
                  data: imageBase64,
                },
              },
              {
                type: 'text',
                text: prompt,
              },
            ],
          },
        ],
      });

      // Extract JSON from response
      const content = response.content[0];
      if (content.type !== 'text') {
        throw new Error('Unexpected response type from Claude Vision API');
      }

      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to extract JSON from Claude Vision response');
      }

      const extracted = JSON.parse(jsonMatch[0]);

      // Validate and normalize the extracted data
      const result: ExtractedReceiptData = {
        vendor: extracted.vendor || 'Unknown Vendor',
        date: extracted.date || new Date().toISOString().split('T')[0],
        totalAmount: Number(extracted.totalAmount) || 0,
        tax: Number(extracted.tax) || 0,
        items: Array.isArray(extracted.items) ? extracted.items.map((item: any) => ({
          description: item.description || '',
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0,
          totalPrice: Number(item.totalPrice) || 0,
        })) : [],
        category: this.validateCategory(extracted.category),
        confidence: {
          vendor: this.normalizeConfidence(extracted.confidence?.vendor),
          date: this.normalizeConfidence(extracted.confidence?.date),
          amount: this.normalizeConfidence(extracted.confidence?.amount),
        },
      };

      return result;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to analyze receipt: ${error.message}`);
      }
      throw new Error('Failed to analyze receipt: Unknown error');
    }
  }

  /**
   * Validate and normalize expense category
   */
  private validateCategory(category: string): ExpenseCategory {
    const validCategories: ExpenseCategory[] = [
      'Meals & Entertainment',
      'Travel',
      'Office Supplies',
      'Personal Care',
      'Other',
    ];

    if (validCategories.includes(category as ExpenseCategory)) {
      return category as ExpenseCategory;
    }

    return 'Other';
  }

  /**
   * Normalize confidence score to 0-1 range
   */
  private normalizeConfidence(value: any): number {
    const num = Number(value);
    if (isNaN(num)) return 0.5;
    return Math.max(0, Math.min(1, num));
  }
}
