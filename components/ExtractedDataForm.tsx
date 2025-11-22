'use client';

/**
 * Extracted Data Review Form
 * Allows users to review and edit extracted receipt data
 */

import { useState, useEffect } from 'react';
import { ExtractedReceiptData, ExpenseCategory, ExpensePolicy, Attendee } from '@/types';

interface ExtractedDataFormProps {
  extractedData: ExtractedReceiptData;
  policy: ExpensePolicy | null;
  onSubmit: (editedData: Partial<ExtractedReceiptData>) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Meals & Entertainment',
  'Travel',
  'Office Supplies',
  'Personal Care',
  'Other',
];

export default function ExtractedDataForm({
  extractedData,
  policy,
  onSubmit,
  onCancel,
  isSubmitting,
}: ExtractedDataFormProps) {
  const [formData, setFormData] = useState({
    vendor: extractedData.vendor || '',
    date: extractedData.date || '',
    totalAmount: extractedData.totalAmount?.toString() || '',
    tax: extractedData.tax?.toString() || '',
    category: extractedData.category || 'Other',
    justification: '',
    mealPurpose: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lowConfidenceFields, setLowConfidenceFields] = useState<string[]>([]);
  
  // Attendee management for Meals & Entertainment
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [showAttendeeWarning, setShowAttendeeWarning] = useState(false);

  // Check for low confidence fields
  useEffect(() => {
    const lowConf: string[] = [];
    if (extractedData.confidence.vendor < 0.7) lowConf.push('vendor');
    if (extractedData.confidence.date < 0.7) lowConf.push('date');
    if (extractedData.confidence.amount < 0.7) lowConf.push('totalAmount');
    setLowConfidenceFields(lowConf);
  }, [extractedData]);

  /**
   * Handle input change
   */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    // Show attendee warning if category changed to Meals & Entertainment
    if (name === 'category' && value === 'Meals & Entertainment' && attendees.length === 0) {
      setShowAttendeeWarning(true);
    }
  };

  /**
   * Add new attendee
   */
  const addAttendee = () => {
    setAttendees([...attendees, { name: '', role: '', company: '', employeeId: '', isClient: false }]);
    setShowAttendeeWarning(false);
  };

  /**
   * Remove attendee
   */
  const removeAttendee = (index: number) => {
    setAttendees(attendees.filter((_, i) => i !== index));
  };

  /**
   * Update attendee field
   */
  const updateAttendee = (index: number, field: string, value: string | boolean) => {
    const updated = [...attendees];
    if (field === 'type') {
      updated[index].isClient = value === 'client';
    } else {
      (updated[index] as any)[field] = value;
    }
    setAttendees(updated);
  };

  /**
   * Validate form data
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Check required fields from policy
    if (policy) {
      policy.requiredFields.forEach((field) => {
        const value = formData[field as keyof typeof formData];
        if (!value || value.toString().trim() === '') {
          newErrors[field] = `${field} is required by policy`;
        }
      });
    }

    // Validate vendor
    if (!formData.vendor.trim()) {
      newErrors.vendor = 'Vendor name is required';
    }

    // Validate date
    if (!formData.date) {
      newErrors.date = 'Date is required';
    } else {
      const dateObj = new Date(formData.date);
      if (isNaN(dateObj.getTime())) {
        newErrors.date = 'Invalid date format';
      }
    }

    // Validate amount
    if (!formData.totalAmount) {
      newErrors.totalAmount = 'Amount is required';
    } else {
      const amount = parseFloat(formData.totalAmount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.totalAmount = 'Amount must be a positive number';
      }
    }

    // Validate tax
    if (formData.tax) {
      const tax = parseFloat(formData.tax);
      if (isNaN(tax) || tax < 0) {
        newErrors.tax = 'Tax must be a non-negative number';
      }
    }

    // Check justification if required
    if (policy?.requiresJustification && !formData.justification.trim()) {
      newErrors.justification = 'Justification is required by policy';
    }

    // Validate attendees for Meals & Entertainment
    if (formData.category === 'Meals & Entertainment') {
      if (attendees.length === 0) {
        newErrors.attendees = 'At least one attendee is required for meal expenses';
      } else {
        // Validate each attendee
        attendees.forEach((attendee, index) => {
          if (!attendee.name.trim()) {
            newErrors[`attendee_${index}_name`] = 'Attendee name is required';
          }
          if (!attendee.role.trim()) {
            newErrors[`attendee_${index}_role`] = 'Attendee role is required';
          }
          if (attendee.isClient && !attendee.company?.trim()) {
            newErrors[`attendee_${index}_company`] = 'Company name is required for clients';
          }
        });
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Prepare edited data
    const editedData: Partial<ExtractedReceiptData> = {
      vendor: formData.vendor,
      date: formData.date,
      totalAmount: parseFloat(formData.totalAmount),
      tax: parseFloat(formData.tax) || 0,
      category: formData.category as ExpenseCategory,
    };

    // Add meal metadata if Meals & Entertainment
    if (formData.category === 'Meals & Entertainment' && attendees.length > 0) {
      editedData.mealMetadata = {
        attendees: attendees,
        purpose: formData.mealPurpose || 'Business meal',
      };
    }

    onSubmit(editedData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Review Extracted Data
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          Please review and edit the extracted information as needed. Fields marked with * are required.
        </p>

        <div className="space-y-4">
          {/* Vendor */}
          <div>
            <label htmlFor="vendor" className="block text-sm font-medium text-gray-700">
              Vendor Name *
              {lowConfidenceFields.includes('vendor') && (
                <span className="ml-2 text-xs text-yellow-600">(Low confidence - please verify)</span>
              )}
            </label>
            <input
              type="text"
              id="vendor"
              name="vendor"
              value={formData.vendor}
              onChange={handleChange}
              className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                errors.vendor
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                  : lowConfidenceFields.includes('vendor')
                  ? 'border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500'
                  : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
              }`}
              disabled={isSubmitting}
            />
            {errors.vendor && (
              <p className="mt-1 text-sm text-red-600">{errors.vendor}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700">
              Date *
              {lowConfidenceFields.includes('date') && (
                <span className="ml-2 text-xs text-yellow-600">(Low confidence - please verify)</span>
              )}
            </label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                errors.date
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                  : lowConfidenceFields.includes('date')
                  ? 'border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500'
                  : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
              }`}
              disabled={isSubmitting}
            />
            {errors.date && (
              <p className="mt-1 text-sm text-red-600">{errors.date}</p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="totalAmount" className="block text-sm font-medium text-gray-700">
              Total Amount * {policy && `(Limit: $${policy.limit})`}
              {lowConfidenceFields.includes('totalAmount') && (
                <span className="ml-2 text-xs text-yellow-600">(Low confidence - please verify)</span>
              )}
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">$</span>
              </div>
              <input
                type="number"
                id="totalAmount"
                name="totalAmount"
                step="0.01"
                value={formData.totalAmount}
                onChange={handleChange}
                className={`block w-full pl-7 pr-12 rounded-md sm:text-sm ${
                  errors.totalAmount
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                    : lowConfidenceFields.includes('totalAmount')
                    ? 'border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500'
                    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                }`}
                disabled={isSubmitting}
              />
            </div>
            {errors.totalAmount && (
              <p className="mt-1 text-sm text-red-600">{errors.totalAmount}</p>
            )}
          </div>

          {/* Tax */}
          <div>
            <label htmlFor="tax" className="block text-sm font-medium text-gray-700">
              Tax Amount
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">$</span>
              </div>
              <input
                type="number"
                id="tax"
                name="tax"
                step="0.01"
                value={formData.tax}
                onChange={handleChange}
                className={`block w-full pl-7 pr-12 rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                  errors.tax ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''
                }`}
                disabled={isSubmitting}
              />
            </div>
            {errors.tax && (
              <p className="mt-1 text-sm text-red-600">{errors.tax}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700">
              Category *
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              disabled={isSubmitting}
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Attendee Information for Meals & Entertainment */}
          {formData.category === 'Meals & Entertainment' && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-md font-medium text-gray-900 mb-2">
                Meal/Entertainment Details
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Required for fraud prevention and compliance
              </p>

              {/* Purpose */}
              <div className="mb-4">
                <label htmlFor="mealPurpose" className="block text-sm font-medium text-gray-700">
                  Purpose *
                </label>
                <select
                  id="mealPurpose"
                  name="mealPurpose"
                  value={formData.mealPurpose}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  disabled={isSubmitting}
                >
                  <option value="">Select purpose...</option>
                  <option value="Team dinner">Team Dinner</option>
                  <option value="Client meeting">Client Meeting</option>
                  <option value="Business lunch">Business Lunch</option>
                  <option value="Conference">Conference/Event</option>
                </select>
              </div>

              {/* Attendees */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Attendees * (Required for compliance)
                </label>
                
                {showAttendeeWarning && attendees.length === 0 && (
                  <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Attendee information is required for meal expenses to prevent fraud
                    </p>
                  </div>
                )}

                {errors.attendees && (
                  <p className="mb-2 text-sm text-red-600">{errors.attendees}</p>
                )}
                
                {attendees.map((attendee, index) => (
                  <div key={index} className="mb-3 p-3 bg-white rounded border border-gray-300">
                    <div className="grid grid-cols-2 gap-3 mb-2">
                      <div>
                        <input
                          type="text"
                          placeholder="Full Name *"
                          value={attendee.name}
                          onChange={(e) => updateAttendee(index, 'name', e.target.value)}
                          className="w-full rounded-md border-gray-300 text-sm"
                          disabled={isSubmitting}
                        />
                        {errors[`attendee_${index}_name`] && (
                          <p className="mt-1 text-xs text-red-600">{errors[`attendee_${index}_name`]}</p>
                        )}
                      </div>
                      <div>
                        <input
                          type="text"
                          placeholder="Role/Position *"
                          value={attendee.role}
                          onChange={(e) => updateAttendee(index, 'role', e.target.value)}
                          className="w-full rounded-md border-gray-300 text-sm"
                          disabled={isSubmitting}
                        />
                        {errors[`attendee_${index}_role`] && (
                          <p className="mt-1 text-xs text-red-600">{errors[`attendee_${index}_role`]}</p>
                        )}
                      </div>
                      <div>
                        <select
                          value={attendee.isClient ? 'client' : 'employee'}
                          onChange={(e) => updateAttendee(index, 'type', e.target.value)}
                          className="w-full rounded-md border-gray-300 text-sm"
                          disabled={isSubmitting}
                        >
                          <option value="employee">Internal Employee</option>
                          <option value="client">External Client</option>
                        </select>
                      </div>
                      <div>
                        {attendee.isClient ? (
                          <>
                            <input
                              type="text"
                              placeholder="Company Name *"
                              value={attendee.company || ''}
                              onChange={(e) => updateAttendee(index, 'company', e.target.value)}
                              className="w-full rounded-md border-gray-300 text-sm"
                              disabled={isSubmitting}
                            />
                            {errors[`attendee_${index}_company`] && (
                              <p className="mt-1 text-xs text-red-600">{errors[`attendee_${index}_company`]}</p>
                            )}
                          </>
                        ) : (
                          <input
                            type="text"
                            placeholder="Employee ID (optional)"
                            value={attendee.employeeId || ''}
                            onChange={(e) => updateAttendee(index, 'employeeId', e.target.value)}
                            className="w-full rounded-md border-gray-300 text-sm"
                            disabled={isSubmitting}
                          />
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttendee(index)}
                      className="text-sm text-red-600 hover:text-red-800"
                      disabled={isSubmitting}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                
                <button
                  type="button"
                  onClick={addAttendee}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                  disabled={isSubmitting}
                >
                  + Add Attendee
                </button>
              </div>
            </div>
          )}

          {/* Justification (if required) */}
          {policy?.requiresJustification && (
            <div>
              <label htmlFor="justification" className="block text-sm font-medium text-gray-700">
                Justification *
              </label>
              <textarea
                id="justification"
                name="justification"
                rows={3}
                value={formData.justification}
                onChange={handleChange}
                placeholder="Please provide a justification for this expense..."
                className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                  errors.justification
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                }`}
                disabled={isSubmitting}
              />
              {errors.justification && (
                <p className="mt-1 text-sm text-red-600">{errors.justification}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {isSubmitting ? 'Processing...' : 'Submit Expense'}
        </button>
      </div>
    </form>
  );
}
