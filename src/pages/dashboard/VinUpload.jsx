'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/auth/AuthProvider';
import { showErrorSwal, showWarningSwal, showSuccessSwal } from '@/utils/alertHandlers';
import VehicleDetails from '@/components/VehicleDetails';
import { useJobStore, useSearchStore } from '@/stores';
import LoadingScreen, { ButtonLoading } from '@/components/LoadingScreen';
import DashboardHeader from '@/components/DashboardHeader';

export default function VinUploadPage() {
  const router = useRouter();
  const { status } = useAuth();

  const { currentJobId, vehicleData, createJob, highestCompletedStep } = useJobStore();
  const { vin, loading, setVin, lookupVIN } = useSearchStore();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    useJobStore.getState().loadFromSession();
  }, []);

  const handleVINSubmit = async (e) => {
    e.preventDefault();

    const trimmedVin = vin.trim();

    if (trimmedVin.length !== 17) {
      showWarningSwal('Invalid VIN', 'VIN must be exactly 17 characters long.');
      return;
    }

    if (trimmedVin.includes(' ')) {
      showWarningSwal('Invalid VIN', 'VIN cannot contain spaces.');
      return;
    }

    try {
      const result = await lookupVIN(trimmedVin);
      createJob(result.jobId, result.vehicle, result.existingJobs);
      useJobStore.getState().setHighestCompletedStep(1);
      showSuccessSwal('Success!', 'Vehicle data retrieved. Proceed to Step 2 to upload images.');
      router.push('/dashboard/image-upload');
    } catch (error) {
      const customErrorMessage = `This VIN didn't retrieve valid vehicle information from NHTSA. Please check the characters, make sure they are correct, and attempt again.`;
      showErrorSwal('Error!', error.message || customErrorMessage, 'error', 'Try Again');
    }
  };

  if (status === 'loading') {
    return <LoadingScreen message="Authenticating..." />;
  }

  if (status === 'unauthenticated') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-2 sm:p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <DashboardHeader title="Vehicle Analysis Report: Step 1 - Vehicle Identification" />

        <div className="bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6 border border-gray-700">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-white">VIN Lookup</h2>
          <form onSubmit={handleVINSubmit} className="flex flex-col sm:flex-row items-start gap-3">
            <div className="w-full">
              <label htmlFor="vin" className="sr-only">VIN Number</label>
              <input
                type="text"
                id="vin"
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                placeholder="Enter 17-character VIN (leading/trailing spaces ignored)..."
                maxLength={19}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono tracking-widest text-base"
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              disabled={loading || (highestCompletedStep > 0 && vehicleData)}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed px-8 py-4 rounded-lg font-semibold text-white transition-all duration-300 shadow-md hover:shadow-lg whitespace-nowrap"
            >
              <ButtonLoading loading={loading} loadingText="Searching...">Search VIN</ButtonLoading>
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-2">
            Provide the vehicle&apos;s 17-character VIN to retrieve its specifications and history. Leading and trailing spaces are ignored; internal spaces are not allowed.
          </p>
        </div>

        {vehicleData && (
          <div className="mt-6">
            <div className="bg-green-900/20 border-l-4 border-green-500 rounded-r-lg p-3 sm:p-4 mb-6 shadow-md">
              <h3 className="text-base sm:text-lg font-semibold text-green-400">Step 1 Complete!</h3>
              <p className="text-xs sm:text-sm text-green-300 mt-1 mb-2">
                Vehicle data found for Job ID: <code className="bg-green-800/50 text-green-200 px-1 py-0.5 rounded-md">{currentJobId}</code>. You can now proceed to the next step.
              </p>
              <button
                onClick={() => router.push('/dashboard/image-upload')}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300 shadow-sm hover:shadow-lg text-sm"
              >
                Step 2: Upload Images →
              </button>
            </div>
            <VehicleDetails vehicleData={vehicleData} />
          </div>
        )}
      </div>
    </div>
  );
}