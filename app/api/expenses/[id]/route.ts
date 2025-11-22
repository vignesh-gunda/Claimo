/**
 * GET /api/expenses/:id
 * Retrieve expense details by ID
 */

import { NextRequest, NextResponse } from 'next/server';
import { getExpenseMetadata, getReceiptImage } from '@/lib/redis';
import { GetExpenseResponse } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const expenseId = params.id;

    if (!expenseId) {
      return NextResponse.json(
        { error: { code: 'MISSING_EXPENSE_ID', message: 'Expense ID is required', retryable: false } },
        { status: 400 }
      );
    }

    // Retrieve expense metadata from Redis
    const metadata = await getExpenseMetadata(`expense:${expenseId}:metadata`);

    if (!metadata) {
      return NextResponse.json(
        { 
          error: { 
            code: 'EXPENSE_NOT_FOUND', 
            message: 'Expense not found. It may have expired or the ID is invalid.',
            retryable: false 
          } 
        },
        { status: 404 }
      );
    }

    // Check if expense has been processed
    if (!metadata.decision) {
      return NextResponse.json(
        { 
          error: { 
            code: 'EXPENSE_NOT_PROCESSED', 
            message: 'Expense has not been processed yet.',
            retryable: true 
          } 
        },
        { status: 400 }
      );
    }

    // Get receipt image URL (we'll return the Redis key for now)
    const receiptKey = `expense:${expenseId}:receipt`;
    const receiptData = await getReceiptImage(receiptKey);
    const receiptUrl = receiptData ? `/api/expenses/${expenseId}/receipt` : undefined;

    // Return expense details
    const response: GetExpenseResponse = {
      expense: metadata.decision,
      receiptUrl,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Error retrieving expense:', error);

    const isRedisError = error instanceof Error && 
      (error.message.includes('Redis') || error.message.includes('ECONNREFUSED'));

    return NextResponse.json(
      {
        error: {
          code: isRedisError ? 'REDIS_FAILURE' : 'RETRIEVAL_ERROR',
          message: error instanceof Error ? error.message : 'Failed to retrieve expense',
          retryable: isRedisError,
        },
      },
      { status: 500 }
    );
  }
}
