'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { showErrorSwal, showSuccessSwal, showInfoSwal } from '@/utils/alertHandlers';
import { useJobStore } from '@/stores';
import { ButtonLoading } from '@/components/LoadingScreen';
import DashboardHeader from '@/components/DashboardHeader';

export default function FeedbackPage() {
  const router = useRouter();
  const [siteFeedback, setSiteFeedback] = useState('');
  const [jobFeedback, setJobFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  
  
  const currentJobId = useJobStore((state) => state.currentJobId);
  const vehicleData = useJobStore((state) => state.vehicleData);

  useEffect(() => {
    const { loadFromSession } = useJobStore.getState();
    loadFromSession();
  }, []);

  const handleSubmitFeedback = async () => {
    if (!siteFeedback.trim() && !jobFeedback.trim()) {
      handleSkipFeedback();
      return;
    }

    setLoading(true);
    try {
      const feedbackPromises = [];
      
      
      if (siteFeedback.trim()) {
        feedbackPromises.push(
          fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              feedbackType: 'app',
              message: siteFeedback,
              jobId: null
            })
          })
        );
      }

      
      if (jobFeedback.trim() && currentJobId) {
        feedbackPromises.push(
          fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              feedbackType: 'job', 
              message: jobFeedback,
              jobId: currentJobId
            })
          })
        );
      }

      await Promise.all(feedbackPromises);


      useJobStore.getState().setHighestCompletedStep(4);

      showSuccessSwal('Feedback Submitted!', 'Thank you for your feedback. Your job is now complete.');


    } catch {
      showErrorSwal('Submission Failed', 'Failed to submit feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  
    const handleSkipFeedback = () => {
    useJobStore.getState().setHighestCompletedStep(4);

    showInfoSwal('Job Complete!', 'You have skipped feedback. Your job is now complete.');
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
      <DashboardHeader title="Optional: Share Feedback" />
      
      
      {vehicleData && (
        <div className="mb-6 p-4 bg-blue-900/20 border border-blue-700 rounded-lg">
          <h3 className="font-medium text-blue-400 mb-2">Job Complete</h3>
          <p className="text-sm text-gray-300">
            Vehicle: <strong>{vehicleData.make} {vehicleData.model} ({vehicleData.year})</strong>
            {currentJobId && <span> | Job ID: <code className="bg-gray-700 px-2 py-1 rounded ml-2">{currentJobId}</code></span>}
          </p>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6 border border-gray-700 mb-6">
        <h3 className="text-lg sm:text-xl font-semibold mb-6 text-white">Your Feedback (Optional)</h3>
        
        <div className="space-y-6">
          
          <div>
            <label htmlFor="siteFeedback" className="block text-sm font-medium text-gray-300 mb-2">
              General App Feedback
            </label>
            <textarea
              id="siteFeedback"
              value={siteFeedback}
              onChange={(e) => setSiteFeedback(e.target.value)}
              placeholder="How was your experience using the app? Any suggestions for improvement..."
              rows={3}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-400 mt-1">
              Share thoughts about the user interface, workflow, or overall experience
            </p>
          </div>

          
          {currentJobId && (
            <div>
              <label htmlFor="jobFeedback" className="block text-sm font-medium text-gray-300 mb-2">
                This Job Feedback
              </label>
              <textarea
                id="jobFeedback"
                value={jobFeedback}
                onChange={(e) => setJobFeedback(e.target.value)}
                placeholder="Any specific feedback about this job, the AI estimate, or the damage assessment process..."
                rows={3}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-400 mt-1">
                Comments about this specific vehicle assessment
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleSubmitFeedback}
              disabled={loading}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 px-6 py-3 rounded-lg font-semibold transition duration-300"
            >
              <ButtonLoading loading={loading} loadingText="Submitting...">
                {(siteFeedback.trim() || jobFeedback.trim()) ? '✅ Submit Feedback & Complete' : '✅ Complete Job'}
              </ButtonLoading>
            </button>
            
            <button
              onClick={handleSkipFeedback}
              disabled={loading}
              className="flex-1 bg-gray-600 hover:bg-gray-700 disabled:opacity-50 px-6 py-3 rounded-lg font-semibold transition duration-300"
            >
              Skip & Complete Job
            </button>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-700 rounded-lg border border-gray-600">
          <h5 className="font-medium text-blue-400 mb-2">💬 Why Your Feedback Helps</h5>
          <p className="text-xs text-gray-300">
            Your feedback helps us improve the application experience and make the damage assessment process 
            more accurate and user-friendly for everyone.
          </p>
        </div>
      </div>
    </div>
  );
}