'use client';

import { useState } from 'react';
import ReceiptUpload from '@/components/ReceiptUpload';
import ExtractedDataForm from '@/components/ExtractedDataForm';
import DecisionDisplay from '@/components/DecisionDisplay';
import { UploadReceiptResponse, ExtractedReceiptData, ExpenseDecision, ExpensePolicy } from '@/types';

type Step = 'upload' | 'review' | 'decision';

export default function ExpenseApp() {
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [uploadResponse, setUploadResponse] = useState<UploadReceiptResponse | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedReceiptData | null>(null);
  const [policy, setPolicy] = useState<ExpensePolicy | null>(null);
  const [decision, setDecision] = useState<ExpenseDecision | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Mock user data (in production, this would come from auth)
  const userId = 'user-123';
  const department = 'Engineering';

  /**
   * Handle successful upload
   */
  const handleUploadSuccess = async (response: UploadReceiptResponse) => {
    console.log('✅ Upload successful:', response);
    setUploadResponse(response);
    setError(null);
    setIsProcessing(true);
    
    try {
      console.log('🔄 Processing expense...');
      // Immediately process the expense to extract data
      const processResponse = await fetch('/api/expenses/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expenseId: response.expenseId,
          redisKey: response.redisKey,
          userId,
          department,
        }),
      });

      console.log('📥 Process response status:', processResponse.status);

      if (!processResponse.ok) {
        const error = await processResponse.json();
        console.error('❌ Process error:', error);
        throw new Error(error.error?.message || 'Failed to extract data');
      }

      const decisionData: ExpenseDecision = await processResponse.json();
      console.log('✅ Process successful:', decisionData);
      
      // Set extracted data and policy for review
      setExtractedData(decisionData.extractedData);
      
      // Create policy from validation result
      setPolicy({
        id: 'policy-1',
        department,
        category: decisionData.extractedData.category,
        limit: 100,
        autoApproveThreshold: 75,
        requiresJustification: false,
        requiredFields: ['vendor', 'date', 'totalAmount'],
        allowed: true,
        version: 1,
        updatedAt: new Date(),
      });
      
      // If decision is auto-approved or rejected, skip review
      if (decisionData.decision === 'APPROVED' || decisionData.decision === 'REJECTED') {
        console.log('📋 Moving to decision step');
        setDecision(decisionData);
        setCurrentStep('decision');
      } else {
        console.log('📝 Moving to review step');
        // Show review form for editing
        setCurrentStep('review');
      }
    } catch (error) {
      console.error('❌ Error in handleUploadSuccess:', error);
      setError(error instanceof Error ? error.message : 'Failed to process receipt');
      setCurrentStep('upload');
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Handle upload error
   */
  const handleUploadError = (errorMessage: string) => {
    setError(errorMessage);
  };

  /**
   * Handle form submission
   */
  const handleFormSubmit = async (editedData: Partial<ExtractedReceiptData>) => {
    if (!uploadResponse) return;

    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch('/api/expenses/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expenseId: uploadResponse.expenseId,
          redisKey: uploadResponse.redisKey,
          userId,
          department,
          userEdits: editedData,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Processing failed');
      }

      const decisionData: ExpenseDecision = await response.json();
      setDecision(decisionData);
      setCurrentStep('decision');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Processing failed');
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Handle form cancel
   */
  const handleFormCancel = () => {
    setCurrentStep('upload');
    setUploadResponse(null);
    setExtractedData(null);
    setPolicy(null);
    setError(null);
  };

  /**
   * Reset to start
   */
  const handleReset = () => {
    setCurrentStep('upload');
    setUploadResponse(null);
    setExtractedData(null);
    setPolicy(null);
    setDecision(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Claimo
          </h1>
          <p className="mt-3 text-xl text-gray-700 font-medium">
            AI-Powered Expense Management
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Upload, Review, and Approve in Seconds
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-10">
          <nav aria-label="Progress">
            <ol className="flex items-center justify-center space-x-2">
              <li className="flex flex-col items-center">
                <span className={`flex items-center justify-center w-12 h-12 rounded-full font-bold shadow-lg transition-all ${
                  currentStep === 'upload' 
                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white scale-110' 
                    : 'bg-white text-gray-400 border-2 border-gray-300'
                }`}>
                  1
                </span>
                <span className={`mt-2 text-sm font-semibold ${
                  currentStep === 'upload' ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  Upload
                </span>
              </li>
              <div className={`flex-1 h-1 rounded-full mx-3 transition-all ${
                currentStep === 'review' || currentStep === 'decision' 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600' 
                  : 'bg-gray-300'
              }`} />
              <li className="flex flex-col items-center">
                <span className={`flex items-center justify-center w-12 h-12 rounded-full font-bold shadow-lg transition-all ${
                  currentStep === 'review' 
                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white scale-110' 
                    : currentStep === 'decision'
                    ? 'bg-green-500 text-white'
                    : 'bg-white text-gray-400 border-2 border-gray-300'
                }`}>
                  2
                </span>
                <span className={`mt-2 text-sm font-semibold ${
                  currentStep === 'review' ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  Review
                </span>
              </li>
              <div className={`flex-1 h-1 rounded-full mx-3 transition-all ${
                currentStep === 'decision' 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600' 
                  : 'bg-gray-300'
              }`} />
              <li className="flex flex-col items-center">
                <span className={`flex items-center justify-center w-12 h-12 rounded-full font-bold shadow-lg transition-all ${
                  currentStep === 'decision' 
                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white scale-110' 
                    : 'bg-white text-gray-400 border-2 border-gray-300'
                }`}>
                  3
                </span>
                <span className={`mt-2 text-sm font-semibold ${
                  currentStep === 'decision' ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  Decision
                </span>
              </li>
            </ol>
          </nav>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-50 border-2 border-red-300 rounded-xl p-5 shadow-lg animate-pulse">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-bold text-red-900 mb-1">Error</h3>
                <p className="text-sm text-red-800 leading-relaxed">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-xl p-5 shadow-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <div className="ml-4 flex-1">
                <p className="text-base font-bold text-blue-900">Processing receipt...</p>
                <p className="text-sm text-blue-700 mt-1">Extracting data using AI vision</p>
                <div className="mt-3 w-full bg-blue-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step Content */}
        {currentStep === 'upload' && !isProcessing && (
          <ReceiptUpload
            userId={userId}
            department={department}
            onUploadSuccess={handleUploadSuccess}
            onUploadError={handleUploadError}
          />
        )}

        {currentStep === 'review' && extractedData && (
          <ExtractedDataForm
            extractedData={extractedData}
            policy={policy}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            isSubmitting={isProcessing}
          />
        )}

        {currentStep === 'decision' && decision && (
          <>
            <DecisionDisplay decision={decision} />
            <div className="mt-6 text-center">
              <button
                onClick={handleReset}
                className="px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Submit Another Expense
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
