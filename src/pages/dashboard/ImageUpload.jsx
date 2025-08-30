'use client';

import UploadedImages from '@/components/UploadedImages';
import ImageUploadWithCascadingLabels from '@/components/ImageUploadWithCascadingLabels';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { showWarningSwal, showSuccessSwal } from '@/utils/alertHandlers';
import { useJobStore } from '@/stores';
import LoadingScreen from '@/components/LoadingScreen';
import DashboardHeader from '@/components/DashboardHeader';

export default function ImageUploadPage() {
  const router = useRouter();
  const [isStoreReady, setIsStoreReady] = useState(false);

  
  const currentJobId = useJobStore((state) => state.currentJobId);
  const vehicleData = useJobStore((state) => state.vehicleData);
  const hasActiveJob = useJobStore((state) => state.hasActiveJob);
  const highestCompletedStep = useJobStore((state) => state.highestCompletedStep);

  useEffect(() => {
    
    useJobStore.getState().loadFromSession();
    setIsStoreReady(true);
  }, []);

  useEffect(() => {
    
    const { hasActiveJob } = useJobStore.getState();
    if (isStoreReady && !hasActiveJob()) {
      
      showWarningSwal('No Active Job', 'Please complete Step 1: Upload VIN first.');
      router.push('/dashboard/vin-upload');
    }
  }, [isStoreReady, router]);

  const handleUploadSuccess = (results) => {
    
    useJobStore.getState().setHighestCompletedStep(2);
    showSuccessSwal('Success!', 'Images uploaded with detailed truck section and part labels.');
    router.push('/dashboard/ask-ai');
  };

  
  if (!isStoreReady || !hasActiveJob()) {
    return <LoadingScreen message="Loading Job Details..." />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
      <DashboardHeader title="Step 2: Upload & Label Images" />
      
      {vehicleData && (
        <div className="mb-6 p-4 bg-blue-900/20 border border-blue-700 rounded-lg">
          <h3 className="font-medium text-blue-400 mb-2">Active Job</h3>
          <p className="text-sm text-gray-300">
            Vehicle: <strong>{vehicleData.make} {vehicleData.model} ({vehicleData.year})</strong> | 
            Job ID: <code className="bg-gray-700 px-2 py-1 rounded ml-2">{currentJobId}</code>
          </p>
        </div>
      )}

      <ImageUploadWithCascadingLabels 
        jobId={currentJobId} 
        onUploadSuccess={handleUploadSuccess}
        disabled={highestCompletedStep >= 2}
      />

      <div className="mt-8">
        <UploadedImages jobId={currentJobId} />
      </div>
    </div>
  );
}