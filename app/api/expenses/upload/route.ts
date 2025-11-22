/**
 * POST /api/expenses/upload
 * Upload receipt image and store in Redis
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateExpenseId, generateRedisKey } from '@/lib/redis/utils';
import { storeReceiptImage } from '@/lib/redis';

const ACCEPTED_FORMATS = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Validate file format
 */
function validateFileFormat(contentType: string): { accepted: boolean; format?: string; error?: string } {
  if (!contentType) {
    return { accepted: false, error: 'No content type provided' };
  }

  const normalizedType = contentType.toLowerCase();
  
  if (ACCEPTED_FORMATS.includes(normalizedType)) {
    return { accepted: true, format: normalizedType };
  }

  return { 
    accepted: false, 
    error: `Invalid file format. Accepted formats: JPG, PNG, PDF. Received: ${contentType}` 
  };
}

export async function POST(request: NextRequest) {
  try {
    // Parse form data
    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    const userId = formData.get('userId') as string | null;
    const department = formData.get('department') as string | null;

    // Validate required fields
    if (!file) {
      return NextResponse.json(
        { error: { code: 'MISSING_FILE', message: 'No image file provided', retryable: false } },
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

    // Validate file format
    const validation = validateFileFormat(file.type);
    if (!validation.accepted) {
      return NextResponse.json(
        { 
          error: { 
            code: 'INVALID_FILE_FORMAT', 
            message: validation.error || 'Invalid file format',
            retryable: false 
          } 
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { 
          error: { 
            code: 'FILE_TOO_LARGE', 
            message: `File size exceeds maximum of ${MAX_FILE_SIZE / 1024 / 1024}MB`,
            retryable: false 
          } 
        },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Generate unique expense ID
    const expenseId = generateExpenseId();
    const redisKey = generateRedisKey(expenseId, 'receipt');

    // Store receipt in Redis
    await storeReceiptImage(redisKey, buffer, file.type, userId);

    // Return success response
    return NextResponse.json(
      {
        expenseId,
        redisKey,
        message: 'Receipt uploaded successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error uploading receipt:', error);

    // Check if it's a Redis error
    const isRedisError = error instanceof Error && 
      (error.message.includes('Redis') || error.message.includes('ECONNREFUSED'));

    return NextResponse.json(
      {
        error: {
          code: isRedisError ? 'REDIS_FAILURE' : 'UPLOAD_ERROR',
          message: error instanceof Error ? error.message : 'Failed to upload receipt',
          retryable: isRedisError,
        },
      },
      { status: 500 }
    );
  }
}
