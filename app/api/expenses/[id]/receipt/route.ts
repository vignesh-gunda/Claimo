/**
 * GET /api/expenses/:id/receipt
 * Retrieve receipt image by expense ID
 */

import { NextRequest, NextResponse } from 'next/server';
import { getReceiptImage } from '@/lib/redis';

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

    // Retrieve receipt from Redis
    const receiptKey = `expense:${expenseId}:receipt`;
    const receiptData = await getReceiptImage(receiptKey);

    if (!receiptData) {
      return NextResponse.json(
        { 
          error: { 
            code: 'RECEIPT_NOT_FOUND', 
            message: 'Receipt not found. It may have expired or the ID is invalid.',
            retryable: false 
          } 
        },
        { status: 404 }
      );
    }

    // Return image with appropriate content type
    return new NextResponse(receiptData.imageBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': receiptData.contentType,
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      },
    });
  } catch (error) {
    console.error('Error retrieving receipt:', error);

    const isRedisError = error instanceof Error && 
      (error.message.includes('Redis') || error.message.includes('ECONNREFUSED'));

    return NextResponse.json(
      {
        error: {
          code: isRedisError ? 'REDIS_FAILURE' : 'RETRIEVAL_ERROR',
          message: error instanceof Error ? error.message : 'Failed to retrieve receipt',
          retryable: isRedisError,
        },
      },
      { status: 500 }
    );
  }
}
