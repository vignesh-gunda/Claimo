'use client';

/**
 * Decision Display Component
 * Displays the expense decision with reasoning, policy citations, and fraud indicators
 */

import { ExpenseDecision, DecisionType } from '@/types';

interface DecisionDisplayProps {
  decision: ExpenseDecision;
}

export default function DecisionDisplay({ decision }: DecisionDisplayProps) {
  /**
   * Get decision styling based on type
   */
  const getDecisionStyle = (decisionType: DecisionType) => {
    switch (decisionType) {
      case 'APPROVED':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          text: 'text-green-800',
          icon: (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ),
        };
      case 'REJECTED':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800',
          icon: (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ),
        };
      case 'NEEDS_REVIEW':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          icon: (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          ),
        };
    }
  };

  const style = getDecisionStyle(decision.decision);

  return (
    <div className="space-y-6">
      {/* Decision Header */}
      <div className={`${style.bg} ${style.border} border-2 rounded-lg p-6`}>
        <div className="flex items-center space-x-3">
          <div className={style.text}>{style.icon}</div>
          <div>
            <h2 className={`text-2xl font-bold ${style.text}`}>
              {decision.decision === 'APPROVED' && 'Expense Approved'}
              {decision.decision === 'REJECTED' && 'Expense Rejected'}
              {decision.decision === 'NEEDS_REVIEW' && 'Manual Review Required'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Expense ID: {decision.expenseId}
            </p>
          </div>
        </div>

        {/* Approval Details */}
        {decision.decision === 'APPROVED' && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-gray-700">
              <span className="font-medium">Amount:</span> ${decision.extractedData.totalAmount.toFixed(2)}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-medium">Category:</span> {decision.extractedData.category}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-medium">Vendor:</span> {decision.extractedData.vendor}
            </p>
          </div>
        )}
      </div>

      {/* Policy Violations (for REJECTED) */}
      {decision.decision === 'REJECTED' && decision.policyValidation.violations.length > 0 && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Policy Violations</h3>
          <ul className="space-y-3">
            {decision.policyValidation.violations.map((violation, index) => (
              <li key={index} className="flex items-start space-x-3">
                <svg className="h-5 w-5 text-red-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-gray-900">{violation.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{violation.policyReference}</p>
                </div>
              </li>
            ))}
          </ul>

          {decision.policyValidation.policyCitations.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Policy Citations</h4>
              <ul className="space-y-1">
                {decision.policyValidation.policyCitations.map((citation, index) => (
                  <li key={index} className="text-xs text-gray-600">• {citation}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Fraud Indicators (for NEEDS_REVIEW) */}
      {decision.decision === 'NEEDS_REVIEW' && decision.fraudAnalysis.indicators.length > 0 && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Fraud Indicators</h3>
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Risk Score</span>
              <span className="text-sm font-bold text-gray-900">{decision.fraudAnalysis.riskScore}/100</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  decision.fraudAnalysis.riskScore > 70
                    ? 'bg-red-600'
                    : decision.fraudAnalysis.riskScore > 40
                    ? 'bg-yellow-600'
                    : 'bg-green-600'
                }`}
                style={{ width: `${decision.fraudAnalysis.riskScore}%` }}
              />
            </div>
          </div>

          <ul className="space-y-3">
            {decision.fraudAnalysis.indicators.map((indicator, index) => (
              <li key={index} className="flex items-start space-x-3">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    indicator.severity === 'HIGH'
                      ? 'bg-red-100 text-red-800'
                      : indicator.severity === 'MEDIUM'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {indicator.severity}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{indicator.type.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-gray-500 mt-1">{indicator.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Agent Reasoning */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg rounded-lg p-6 border-2 border-blue-200">
        <div className="flex items-center space-x-2 mb-4">
          <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
          <h3 className="text-xl font-bold text-gray-900">Processing Log</h3>
        </div>
        <div className="space-y-3">
          {decision.reasoning.map((step) => (
            <div key={step.step} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-sm font-bold shadow-md">
                    {step.step}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <p className="text-base font-semibold text-gray-900">{step.action}</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      step.sponsor === 'Anthropic' ? 'bg-purple-100 text-purple-800' :
                      step.sponsor === 'Redis' ? 'bg-red-100 text-red-800' :
                      step.sponsor === 'Sanity' ? 'bg-orange-100 text-orange-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {step.sponsor}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{step.result}</p>
                  {step.confidence !== undefined && (
                    <div className="mt-2 flex items-center space-x-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all"
                          style={{ width: `${step.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-600">
                        {(step.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Extracted Data Summary */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Expense Details</h3>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-gray-500">Vendor</dt>
            <dd className="mt-1 text-sm text-gray-900">{decision.extractedData.vendor}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Date</dt>
            <dd className="mt-1 text-sm text-gray-900">{decision.extractedData.date}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Total Amount</dt>
            <dd className="mt-1 text-sm text-gray-900">${decision.extractedData.totalAmount.toFixed(2)}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Tax</dt>
            <dd className="mt-1 text-sm text-gray-900">${decision.extractedData.tax.toFixed(2)}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Category</dt>
            <dd className="mt-1 text-sm text-gray-900">{decision.extractedData.category}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Processed</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {new Date(decision.timestamp).toLocaleString()}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
