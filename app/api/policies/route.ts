/**
 * GET /api/policies
 * Retrieve all expense policies from Sanity CMS
 */

import { NextRequest, NextResponse } from 'next/server';
import { fetchAllPolicies } from '@/lib/sanity/client';
import { GetPoliciesResponse } from '@/types';

export async function GET(request: NextRequest) {
  try {
    // Retrieve all policies from Sanity
    const policies = await fetchAllPolicies();

    // Return policies
    const response: GetPoliciesResponse = {
      policies,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Error retrieving policies:', error);

    // Check if it's a Sanity error
    const isSanityError = error instanceof Error && 
      (error.message.includes('Sanity') || error.message.includes('CMS'));

    return NextResponse.json(
      {
        error: {
          code: isSanityError ? 'POLICY_UNAVAILABLE' : 'RETRIEVAL_ERROR',
          message: error instanceof Error 
            ? error.message 
            : 'Failed to retrieve policies',
          retryable: isSanityError,
        },
      },
      { status: 500 }
    );
  }
}
