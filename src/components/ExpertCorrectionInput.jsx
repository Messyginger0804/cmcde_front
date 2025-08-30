'use client';

import React, { useState } from 'react';
import { ButtonLoading } from '@/components/LoadingScreen';
import Swal from 'sweetalert2';

export default function ExpertCorrectionInput({ aiEstimate, currentJobId, onCorrectionSubmitted }) {
  const [expertHours, setExpertHours] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmitCorrection = async () => {
    if (!expertHours || parseFloat(expertHours) <= 0) {
      Swal.fire({
        title: 'Missing Information',
        text: 'Please provide the correct labor hours.',
        icon: 'warning',
        background: '#1a1a1a',
        color: '#ffffff',
      });
      return;
    }

    
      

    setLoading(true);
    try {
      const response = await fetch('/api/expert-corrections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: currentJobId,
          correctionType: 'expert_correction',
          message: null,
          actualHours: parseFloat(expertHours),
          rating: null,
          aiEstimate: parseFloat(aiEstimate)
        }),
      });

      
      const data = await response.json();
      
      
      if (response.ok && data.success) {
        Swal.fire({
          title: 'Expert Correction Submitted!',
          text: 'Thank you for your correction. This will help improve our AI model.',
          icon: 'success',
          background: '#1a1a1a',
          color: '#ffffff',
        });
        onCorrectionSubmitted();
      } else {
        throw new Error(data.message || 'Failed to submit correction');
      }
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: 'Failed to submit expert correction. Please try again.',
        icon: 'error',
        background: '#1a1a1a',
        color: '#ffffff',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border-t border-gray-600 pt-4">
      <h4 className="font-medium text-orange-400 mb-4">👨‍🔧 Expert Correction</h4>
      
      <div className="space-y-4">
        <div className="bg-gray-700 p-3 rounded-lg mb-4">
          <p className="text-sm text-gray-300">
            AI Estimate: <span className="font-semibold text-white">{aiEstimate} hours</span>
          </p>
        </div>

        <div>
          <label htmlFor="expertHours" className="block text-sm font-medium text-gray-300 mb-2">
            Correct Labor Hours <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            id="expertHours"
            value={expertHours}
            onChange={(e) => setExpertHours(e.target.value)}
            placeholder="Enter correct hours (e.g., 3.5)"
            step="0.1"
            min="0"
            className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        <button
          onClick={handleSubmitCorrection}
          disabled={loading || !expertHours}
          className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-lg font-semibold transition duration-300"
        >
          <ButtonLoading loading={loading} loadingText="Submitting Correction...">
            ✅ Submit Expert Correction & Complete Job
          </ButtonLoading>
        </button>

        <div className="bg-gray-700 p-3 rounded-lg">
          <p className="text-xs text-gray-300">
            🎯 Your expert correction helps train our AI to provide more accurate estimates for similar damage patterns.
          </p>
        </div>
      </div>
    </div>
  );
}
