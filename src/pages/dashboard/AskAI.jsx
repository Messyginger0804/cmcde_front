'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { showErrorSwal, showSuccessSwal } from '@/utils/alertHandlers';
import { useJobStore, useAIStore } from '@/stores';

import LoadingScreen, { ButtonLoading } from '@/components/LoadingScreen';
import DashboardHeader from '@/components/DashboardHeader';
import ExpertCorrectionInput from '@/components/ExpertCorrectionInput';

export default function AskAIPage() {
  const router = useRouter();

  
  const currentJobId = useJobStore((state) => state.currentJobId);
  const vehicleData = useJobStore((state) => state.vehicleData);
  
  
  

  const aiResponse = useAIStore((state) => state.aiResponse);
  const loading = useAIStore((state) => state.loading);
  const estimateRepairHours = useAIStore((state) => state.estimateRepairHours);
  const clearAI = useAIStore((state) => state.clearAI);

  useEffect(() => {
    const { loadFromSession } = useJobStore.getState();
    const { loadFromSession: loadAIFromSession } = useAIStore.getState();

    loadFromSession();
    loadAIFromSession();

    if (!hasActiveJob()) {
      router.push('/dashboard/vin-upload');
      return;
    }

    
    useJobStore.getState().fetchJobData(currentJobId);
  }, [router, currentJobId, hasActiveJob]);

  const handleEstimateRepairHours = async () => {
    try {
      await estimateRepairHours(currentJobId, vehicleData, jobData.images);
    } catch (error) {
      showErrorSwal('AI Estimation Failed', error.message);
    }
  };

  if (loading) {
    return <LoadingScreen message="Getting AI Estimate..." />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
      <DashboardHeader title="Step 3: Ask AI & Correct" />

      
      <div className="bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6 border border-gray-700 mb-6">
        <h3 className="text-lg sm:text-xl font-semibold mb-6 text-white">🤖 AI Repair Time Estimation</h3>

        <button
          onClick={handleEstimateRepairHours}
          disabled={loading || aiResponse}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-lg font-semibold"
        >
          <ButtonLoading loading={loading} loadingText="AI is analyzing damages...">
            🔍 Get Repair Time Estimate
          </ButtonLoading>
        </button>
      </div>

      
      {aiResponse && (
        <div className="bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6 border border-gray-700 mb-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4 text-green-400">🤖 AI Repair Time Estimation</h3>
          
          
          <div className={`bg-gray-700 rounded-lg p-4 mb-6 ${aiResponse.isFallback ? 'border-2 border-orange-500' : ''}`}>
            <div className="text-center">
              <div className={`text-2xl sm:text-3xl font-bold mb-2 ${aiResponse.isFallback ? 'text-orange-400' : 'text-green-400'}`}>
                {aiResponse.estimatedHours || aiResponse.answer || aiResponse}
              </div>
              <p className="text-gray-300">Estimated Labor Hours</p>
              {aiResponse.isFallback && (
                <p className="text-orange-500 text-xs mt-2">{aiResponse.answer}</p>
              )}
            </div>
          </div>

          
          <div className="border-2 border-yellow-500 p-4 rounded-lg mb-4">
            <p className="text-yellow-400 text-xs mb-2">🔧 EXPERT CORRECTION SECTION</p>
            <ExpertCorrectionInput 
              aiEstimate={aiResponse.estimatedHours || aiResponse.answer || aiResponse} 
              currentJobId={currentJobId} 
              onCorrectionSubmitted={() => {
                showSuccessSwal('Expert Correction Submitted!', 'Thank you for your correction!');
                useJobStore.getState().setHighestCompletedStep(3);
                router.push('/dashboard/feedback');
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}