'use client';

import React, { useEffect } from 'react';
import { useJobStore } from '@/stores';
import { LoadingSpinner } from '@/components/LoadingScreen';

export default function UploadedImages({ jobId }) {
  const jobData = useJobStore((state) => state.jobData);
  const loading = useJobStore((state) => state.loading);
  const fetchJobData = useJobStore((state) => state.fetchJobData);

  const images = jobData?.images || [];

  useEffect(() => {
    if (jobId && !jobData) {
      fetchJobData(jobId);
    }
  }, [jobId, jobData, fetchJobData]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (!jobId) {
    return null;
  }

  return (
    <div className="mt-6 border-t border-gray-600 pt-6">
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-md font-semibold text-white">
          Uploaded Images ({images.length})
        </h4>
        <button
          onClick={() => fetchJobData(jobId)}
          disabled={loading}
          className="text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-3 py-1 rounded transition duration-300"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {loading && images.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="large" message="Loading images..." />
        </div>
      ) : images.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p>No images uploaded yet for this job.</p>
          <p className="text-sm mt-1">Upload your first image using the form above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((image) => (
            <div key={image.id} className="bg-gray-800 rounded-lg p-4 border border-gray-600">
              <div className="aspect-video bg-gray-900 rounded-lg mb-3 overflow-hidden">
                <img
                  src={image.imagePath}
                  alt={`Job ${jobId} image`}
                  width={300} // Placeholder width
                  height={300} // Placeholder height
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300 cursor-pointer"
                  onClick={() => window.open(image.imagePath, '_blank')}
                />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-400">
                  Image ID: {image.id.slice(-8)}...
                </p>
                <p className="text-xs text-gray-400">
                  Uploaded: {formatDate(image.uploadedAt)}
                </p>
                <a
                  href={image.imagePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded transition duration-300"
                >
                  View Full Size
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}