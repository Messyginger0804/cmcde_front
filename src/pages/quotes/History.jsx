'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { showErrorSwal, showSuccessSwal, showConfirmSwal } from '@/utils/alertHandlers';
import { useJobStore } from '@/stores';
import { ChevronLeft, ChevronRight, X, Search } from 'lucide-react';
import LoadingScreen from '@/components/LoadingScreen';
import DashboardHeader from '@/components/DashboardHeader';

const ImageScroller = ({ images, onImageClick }) => {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!images || images.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 p-2 bg-gray-700 rounded-lg border border-gray-600">
      <h3 className="text-base font-semibold mb-1">Uploaded Images:</h3>
      <div className="relative group">
        <div
          ref={scrollRef}
          className="flex overflow-x-auto space-x-4 p-2"
        >
          {images.map((image) => (
            <div
              key={image.id}
              className="flex-shrink-0 w-48 h-32 bg-gray-600 rounded overflow-hidden cursor-pointer"
              onClick={() => onImageClick(image)} // Pass the entire image object
            >
              <img
                src={image.imagePath}
                alt="Uploaded Vehicle"
                width={192}
                height={128}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
        <button
          onClick={() => scroll('left')}
          className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black bg-opacity-40 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-opacity-60"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          onClick={() => scroll('right')}
          className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black bg-opacity-40 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-opacity-60"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
};

export default function JobReportsHistory() {
  const router = useRouter();
  const [jobReports, setJobReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [modalImage, setModalImage] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    async function fetchJobReports() {
      try {
        const response = await fetch('/api/jobs');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        if (data.success) {
          setJobReports(data.jobs);
        } else {
          throw new Error(data.message || 'Failed to fetch job reports');
        }
      } catch (e) {
        setError(e.message);
        showErrorSwal('Error!', `Failed to fetch job reports: ${e.message}`);
      } finally {
        setLoading(false);
      }
    }

    fetchJobReports();
  }, []);

  const handleJobClick = (job) => {
    setSelectedJobId(job.id === selectedJobId ? null : job.id);
    
  };

  const handleDeleteJob = async (jobId) => {
    try {
      const result = await showConfirmSwal(
        'Are you sure?',
        "You won't be able to revert this!",
        'warning',
        'Yes, delete it!',
        'Cancel'
      );

      if (result.isConfirmed) {
        const response = await fetch(`/api/jobs/${jobId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to delete job');
        }

        setJobReports((prevReports) => prevReports.filter((job) => job.id !== jobId));
        useJobStore.getState().clearJob();
        setSelectedJobId(null);
        showSuccessSwal('Deleted!', 'Your job has been deleted.');
      }
    } catch (error) {
      showErrorSwal('Deletion Failed', error.message);
    }
  };

  const filteredJobReports = jobReports.filter((job) => {
    const matchesSearchText =
      searchText === '' ||
      job.id.toLowerCase().includes(searchText.toLowerCase()) ||
      job.vin.toLowerCase().includes(searchText.toLowerCase()) ||
      (job.vehicle && job.vehicle.make && job.vehicle.make.toLowerCase().includes(searchText.toLowerCase())) ||
      (job.vehicle && job.vehicle.model && job.vehicle.model.toLowerCase().includes(searchText.toLowerCase()));

    const jobDate = new Date(job.createdAt);
    const matchesStartDate = startDate === '' || jobDate >= new Date(startDate);
    const matchesEndDate = endDate === '' || jobDate <= new Date(endDate + 'T23:59:59'); // End of day

    return matchesSearchText && matchesStartDate && matchesEndDate;
  });

  
  const highlightText = (text, highlight) => {
    if (!highlight || highlight.trim() === '') {
      return text;
    }
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <span key={i} className="highlight">{part}</span>
          ) : (
            part
          )
        )}
      </>
    );
  };

  if (loading) {
    return <LoadingScreen message="Loading job reports history..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-red-500">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-2 sm:p-4 lg:p-8">
      <DashboardHeader title="Job Reports History" />

      <div className="mb-6 p-4 bg-gray-800 rounded-lg border border-gray-700">
        <h2 className="text-lg font-semibold mb-3">Search Job Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by ID, VIN, Make, Model..."
              className="w-full p-2 pl-10 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          </div>
          <div>
            <label htmlFor="startDate" className="sr-only">Start Date</label>
            <input
              type="date"
              id="startDate"
              className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="endDate" className="sr-only">End Date</label>
            <input
              type="date"
              id="endDate"
              className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredJobReports.length === 0 ? (
        <p className="text-gray-400">No job reports found matching your criteria.</p>
      ) : (
        <div className="space-y-4">
          {filteredJobReports.map((job) => (
            <div key={job.id} className="bg-gray-800 rounded-lg shadow-lg border border-gray-700">
              <div
                className={`p-3 cursor-pointer transition-all duration-200 ${selectedJobId === job.id ? 'bg-blue-900' : 'hover:bg-gray-700'}`}
                onClick={() => handleJobClick(job)}
              >
                <p className="font-semibold text-base">Report ID: {highlightText(job.id, searchText)}</p>
                {job.vehicle && (
                  <p className="text-gray-300 text-sm">Vehicle: {highlightText(job.vehicle.make, searchText)} {highlightText(job.vehicle.model, searchText)} ({job.vehicle.year})</p>
                )}
                <p className="text-gray-400 text-xs mt-1">
                  Created: {new Date(job.createdAt).toLocaleDateString()} at {new Date(job.createdAt).toLocaleTimeString()}
                </p>

                
                <div className="flex flex-wrap gap-1 mt-1">
                  
                  {job.repairEstimates && job.repairEstimates.length > 0 && job.repairEstimates[0].timeEstimate && (
                    <span className="bg-purple-900 px-1.5 py-0.5 rounded text-xs">
                      🤖 AI: {job.repairEstimates[0].timeEstimate}h
                    </span>
                  )}
                  

                  {job.feedbacks && job.feedbacks.length > 0 && job.feedbacks[0].actualHours && (
                    <span className="bg-orange-900 px-1.5 py-0.5 rounded text-xs">
                      👨‍🔧 Expert: {job.feedbacks[0].actualHours}h
                    </span>
                  )}
                  
                  
                  {job.actualRepairs && job.actualRepairs.length > 0 && (
                    <span className="bg-green-900 px-1.5 py-0.5 rounded text-xs">
                      ✅ Actual: {job.actualRepairs[0].actualHours}h
                    </span>
                  )}
                </div>

              </div>
              {selectedJobId === job.id && (
                <div className="p-3 sm:p-4 bg-gray-800 border-t border-gray-700">
                  <h2 className="text-lg sm:text-xl font-semibold mb-3">Details for Report ID: {highlightText(job.id, searchText)}</h2>
                  <p className="text-gray-300 text-sm mb-1">VIN: {highlightText(job.vin, searchText)}</p>
                  <p className="text-gray-300 text-sm mb-1">Uploaded By: {job.uploadedById}</p>
                  <p className="text-gray-400 text-xs mb-3">Created At: {new Date(job.createdAt).toLocaleString()}</p>

                  
                  <div className="mt-3 p-3 bg-gray-700 rounded-lg border border-gray-600">
                    <h3 className="text-base font-semibold mb-2 text-white">⏱️ Labor Hours</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      

                      {job.repairEstimates && job.repairEstimates.length > 0 && job.repairEstimates[0].timeEstimate ? (
                        <div className="bg-purple-900/30 border border-purple-700 rounded-lg p-2">
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-purple-400 text-sm">🤖</span>
                            <span className="font-medium text-purple-300 text-sm">AI Estimate</span>
                          </div>
                          <p className="text-white font-bold text-lg">{job.repairEstimates[0].timeEstimate} hours</p>
                          {job.repairEstimates[0].costEstimate && (
                            <p className="text-gray-400 text-xs mt-0.5">Cost: ${job.repairEstimates[0].costEstimate}</p>
                          )}
                          <p className="text-gray-400 text-xs mt-0.5">
                            {new Date(job.repairEstimates[0].createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ) : (
                        <div className="bg-gray-800 border border-gray-600 rounded-lg p-2">
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-gray-500 text-sm">🤖</span>
                            <span className="font-medium text-gray-500 text-sm">AI Estimate</span>
                          </div>
                          <p className="text-gray-500 text-xs">No AI estimate available</p>
                        </div>
                      )}

    
                      {job.feedbacks && job.feedbacks.length > 0 && job.feedbacks[0].actualHours ? (
                        <div className="bg-orange-900/30 border border-orange-700 rounded-lg p-2">
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-orange-400 text-sm">👨‍🔧</span>
                            <span className="font-medium text-orange-300 text-sm">Expert Correction</span>
                          </div>
                          <p className="text-white font-bold text-lg">{job.feedbacks[0].actualHours} hours</p>
                          <p className="text-gray-400 text-xs mt-0.5">
                            Submitted: {new Date(job.feedbacks[0].createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ) : (
                        <div className="bg-gray-800 border border-gray-600 rounded-lg p-2">
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-gray-500 text-sm">👨‍🔧</span>
                            <span className="font-medium text-gray-500 text-sm">Expert Correction</span>
                          </div>
                          <p className="text-gray-500 text-xs">No expert correction</p>
                        </div>
                      )}

                      
                      {job.actualRepairs && job.actualRepairs.length > 0 ? (
                        <div className="bg-green-900/30 border border-green-700 rounded-lg p-2">
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-green-400 text-sm">✅</span>
                            <span className="font-medium text-green-300 text-sm">Actual Repair</span>
                          </div>
                          <p className="text-white font-bold text-lg">{job.actualRepairs[0].actualHours} hours</p>
                          <p className="text-gray-400 text-xs mt-0.5">
                            Confirmed: {new Date(job.actualRepairs[0].confirmedAt).toLocaleDateString()}
                          </p>
                          {job.actualRepairs[0].notes && (
                            <p className="text-gray-400 text-xs mt-0.5">{job.actualRepairs[0].notes.slice(0, 50)}...</p>
                          )}
                        </div>
                      ) : (
                        <div className="bg-gray-800 border border-gray-600 rounded-lg p-2">
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-gray-500 text-sm">✅</span>
                            <span className="font-medium text-gray-500 text-sm">Actual Repair</span>
                          </div>
                          <p className="text-gray-500 text-xs">No actual repair recorded</p>
                        </div>
                      )}
                      
                    </div>
                  </div>

                  {job.vehicle && (
                    <div className="mt-3 p-3 bg-gray-700 rounded-lg border border-gray-600">
                      <h3 className="text-base font-semibold mb-1">Vehicle Details:</h3>
                      <p className="text-sm">Make: {highlightText(job.vehicle.make, searchText)}</p>
                      <p className="text-sm">Model: {highlightText(job.vehicle.model, searchText)}</p>
                      <p className="text-sm">Year: {job.vehicle.year}</p>
                      <p className="text-sm">Type: {job.vehicle.type}</p>
                      <p className="text-sm">Body Class: {job.vehicle.bodyClass}</p>
                    </div>
                  )}

                  <ImageScroller images={job.images} onImageClick={setModalImage} />

                  <button
                    onClick={() => handleDeleteJob(job.id)}
                    className="mt-4 w-full bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold transition duration-300"
                  >
                    Delete Job
                  </button>

                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modalImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
          onClick={() => setModalImage(null)}
        >
          <button
            onClick={() => setModalImage(null)}
            className="absolute top-5 right-5 text-white z-50"
          >
            <X size={32} />
          </button>
          <div
            className="relative bg-gray-800 rounded-lg shadow-lg p-3 sm:p-4 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold mb-3">Image Details</h2>
            <img
              src={modalImage.imagePath}
              alt="Full screen vehicle"
              width={1200}
              height={800}
              className="w-full h-auto object-contain rounded mb-3"
            />
            <div className="space-y-1 text-gray-300 text-sm">
              <p><strong>Truck Section:</strong> {modalImage.truckSection?.name || 'N/A'}</p>
              <p><strong>Damaged Parts:</strong> {modalImage.vehicleParts?.map(vp => vp.vehiclePart.name).join(', ') || 'N/A'}</p>
              <p><strong>Damage Types:</strong> {modalImage.damageTypes?.map(dt => dt.damageType.name).join(', ') || 'N/A'}</p>
              <p><strong>Severity:</strong> {modalImage.severity?.name || 'N/A'}</p>
              <p><strong>Notes:</strong> {modalImage.notes || 'N/A'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}