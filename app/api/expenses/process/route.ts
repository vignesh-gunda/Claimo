/**
 * POST /api/expenses/process
 * Process expense using ExpenseAgent
 */

import { NextRequest, NextResponse } from 'next/server';
import { ExpenseAgent } from '@/lib/agent';
import { getReceiptImage } from '@/lib/redis';
import { storeExpenseMetadata } from '@/lib/redis';
import { ProcessExpenseRequest, ProcessExpenseResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: ProcessExpenseRequest = await request.json();
    const { expenseId, redisKey, userId, department, userEdits } = body;

    // Validate required fields
    if (!expenseId) {
      return NextResponse.json(
        { error: { code: 'MISSING_EXPENSE_ID', message: 'Expense ID is required', retryable: false } },
        { status: 400 }
      );
    }

    if (!redisKey) {
      return NextResponse.json(
        { error: { code: 'MISSING_REDIS_KEY', message: 'Redis key is required', retryable: false } },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: { code: 'MISSING_USER_ID', message: 'User ID is required', retryable: false } },
        { status: 400 }
      );
    }

    if (!department) {
      return NextResponse.json(
        { error: { code: 'MISSING_DEPARTMENT', message: 'Department is required', retryable: false } },
        { status: 400 }
      );
    }

    // Retrieve receipt from Redis
    const receiptData = await getReceiptImage(redisKey);
    if (!receiptData) {
      return NextResponse.json(
        { 
          error: { 
            code: 'RECEIPT_NOT_FOUND', 
            message: 'Receipt not found. It may have expired or the key is invalid.',
            retryable: false 
          } 
        },
        { status: 404 }
      );
    }

    // Create expense agent
    const agent = new ExpenseAgent();

    // Process expense
    const decision = await agent.processExpense({
      receiptImage: receiptData.imageBuffer,
      userId,
      department,
      mimeType: receiptData.contentType,
      userEdits, // Pass user edits to agent so fraud detection sees attendee data
    });

    // User edits are now applied inside the agent before fraud detection

    // Store expense metadata in Redis
    await storeExpenseMetadata({
      expenseId,
      userId,
      department,
      status: 'COMPLETED',
      extractedData: decision.extractedData,
      decision,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Return decision
    const response: ProcessExpenseResponse = decision;
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Error processing expense:', error);

    // Determine error type
    let errorCode = 'PROCESSING_ERROR';
    let retryable = false;

    if (error instanceof Error) {
      const message = error.message.toLowerCase();
      
      if (message.includes('redis')) {
        errorCode = 'REDIS_FAILURE';
        retryable = true;
      } else if (message.includes('anthropic') || message.includes('vision')) {
        errorCode = 'VISION_API_ERROR';
        retryable = true;
      } else if (message.includes('sanity') || message.includes('policy')) {
        errorCode = 'POLICY_UNAVAILABLE';
        retryable = true;
      } else if (message.includes('skyflow')) {
        errorCode = 'SKYFLOW_ERROR';
        retryable = false; // Don't retry Skyflow errors for security
      } else if (message.includes('confidence')) {
        errorCode = 'LOW_CONFIDENCE';
        retryable = false;
      }
    }

    return NextResponse.json(
      {
        error: {
          code: errorCode,
          message: error instanceof Error ? error.message : 'Failed to process expense',
          retryable,
        },
      },
      { status: 500 }
    );
  }
}
