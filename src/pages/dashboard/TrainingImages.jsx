'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import DashboardHeader from '@/components/DashboardHeader';
import { showConfirmSwal } from '@/utils/alertHandlers';



const ANGLE_INSTRUCTIONS = {
  Front: 'Centered view of the front. Keep truck fully in frame and level. Avoid tilt and extreme close-ups.',
  'Front-Left Corner': '45° angle from the front-left. Include the bumper, LT fender, and door alignment.',
  'Left Side': 'Full side profile on the driver side. Keep wheels and panels aligned edge-to-edge.',
  'Rear-Left Corner': '45° angle from the rear-left. Include tail lamps, bumper/ICC, and sleeper rear panel.',
  Rear: 'Centered view of the rear. Capture the entire back including bumper/ICC and doors/panels.',
  'Rear-Right Corner': '45° angle from the rear-right. Include tail lamps, bumper/ICC, and panel seams.',
  'Right Side': 'Full side profile on the passenger side. Keep wheels and panels aligned edge-to-edge.',
  'Front-Right Corner': '45° angle from the front-right. Include bumper, RT fender, and door alignment.',
  Top: 'Roof/top view if available. Focus on sun visor, roof panel, and lights. Skip if not accessible.',
};

export default function TrainingImagesPage() {
  const { user } = useAuth();

  const [vin, setVin] = useState('');
  const [existingImages, setExistingImages] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [fileInputKey, setFileInputKey] = useState(Date.now());
  const [pending, setPending] = useState({});
  const [progress, setProgress] = useState({ totalFiles: 0, doneFiles: 0, current: '' });

  
  const angleIndex = (a) => TRAINING_ANGLES.indexOf(a);
  const hasAnyFor = (a) =>
    (pending[a] && pending[a].length > 0) || ((existingImages[a] || []).length > 0);
  const firstMissingIndex = TRAINING_ANGLES.findIndex((a) => !hasAnyFor(a));
  const currentAngle = firstMissingIndex >= 0 ? TRAINING_ANGLES[firstMissingIndex] : null;
  const allQueued = firstMissingIndex === -1 && TRAINING_ANGLES.length > 0;
  const totalPendingFiles = TRAINING_ANGLES.reduce((acc, a) => acc + ((pending[a] || []).length), 0);
  const isAdmin = user?.role === 'admin';

  const fetchImagesByVin = useCallback(async (currentVin) => {
    if (!currentVin) {
      setExistingImages({});
      return;
    }
    try {
      const response = await fetch(`/api/vehicle-database?vin=${currentVin}`);
      const data = await response.json();
      if (response.ok && data.success) {
        const grouped = data.images.reduce((acc, img) => {
          const angle = img.angle || 'Uncategorized';
          (acc[angle] ||= []).push(img);
          return acc;
        }, {});
        setExistingImages(grouped);
      } else {
        setExistingImages({});
      }
    } catch (err) {
      console.error('Error fetching existing images:', err);
      setExistingImages({});
    }
  }, []);

  useEffect(() => {
    if (vin) fetchImagesByVin(vin);
  }, [vin, fetchImagesByVin]);

  const queueFiles = (files, angle) => {
    const list = Array.from(files || []);
    if (list.length === 0) return;
    setPending((prev) => ({
      ...prev,
      [angle]: [...(prev[angle] || []), ...list],
    }));
    setMessage(`${list.length} file(s) queued for ${angle}.`);
  };

  const uploadAllPending = async () => {
    setLoading(true);
    setMessage('');
    setError('');
    try {
      if (!vin) {
        setError('Please enter a VIN first.');
        return;
      }
      const angles = Object.keys(pending).filter((a) => (pending[a] || []).length > 0);
      if (angles.length === 0) {
        setError('No images queued to upload.');
        return;
      }
      const totalFiles = angles.reduce((sum, a) => sum + (pending[a]?.length || 0), 0);
      setProgress((p) => ({ totalFiles, doneFiles: 0, current: angles[0] || '' }));

      for (const angle of angles) {
        const files = pending[angle];
        for (const file of files) {
          const formData = new FormData();
          formData.append('vin', vin);
          formData.append('images', file);
          formData.append('angle', angle);
          const res = await fetch('/api/vehicle-database', { method: 'POST', body: formData });
          const data = await res.json();
          if (!res.ok) throw new Error(data.message || `Failed to upload ${file.name} for ${angle}`);
          setProgress((p) => ({
            totalFiles: p.totalFiles,
            doneFiles: p.doneFiles + 1,
            current: `${angle}: ${file.name}`,
          }));
        }
      }
      setMessage('All queued images uploaded successfully.');
      setPending({});
      setFileInputKey(Date.now());
    } catch (err) {
      console.error('Upload all error:', err);
      setError(err.message || 'Failed to upload some images.');
    } finally {
      setLoading(false);
      setProgress({ totalFiles: 0, doneFiles: 0, current: '' });
      if (vin) fetchImagesByVin(vin);
    }
  };

  const removeQueued = (angle, idx) => {
    setPending((prev) => {
      const copy = { ...(prev || {}) };
      copy[angle] = (copy[angle] || []).filter((_, i) => i !== idx);
      if (copy[angle]?.length === 0) delete copy[angle];
      return copy;
    });
  };

  const deleteImage = async (id) => {
    const result = await showConfirmSwal(
      'Delete image?',
      'This will permanently remove the training image.',
      'warning',
      'Yes, delete',
      'Cancel'
    );
    if (!result.isConfirmed) return;
    try {
      const res = await fetch(`/api/vehicle-database?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete');
      setMessage('Image deleted.');
      fetchImagesByVin(vin);
    } catch (err) {
      console.error('Delete error:', err);
      setError(err.message || 'Failed to delete image.');
    }
  };

  return (
    <>
      <DashboardHeader title="Training Images: Walkaround Capture" />

      
      <div className="py-6">
        
        <div className="relative w-full max-w-5xl mx-auto px-4 lg:left-1/2 lg:-translate-x-1/2 text-white">
          
          <p className="text-sm text-gray-200">
            Enter a VIN and upload body-only reference images around the vehicle. Aim for clear, centered shots for each angle below.
          </p>

          
          <div className="mt-4 bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
            <label htmlFor="vin" className="block text-gray-200 text-sm font-semibold mb-2">
              Vehicle VIN
            </label>
            <input
              type="text"
              id="vin"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={vin}
              onChange={(e) => setVin(e.target.value)}
              onBlur={() => fetchImagesByVin(vin)}
              placeholder="Enter VIN to load/upload images"
            />
            {firstMissingIndex >= 0 && (
              <p className="mt-3 text-xs text-gray-300">
                Current step:{' '}
                <span className="text-blue-300 font-semibold">
                  {TRAINING_ANGLES[firstMissingIndex]}
                </span>{' '}
                ({firstMissingIndex + 1}/{TRAINING_ANGLES.length})
              </p>
            )}
          </div>

          
          {!allQueued && currentAngle && (
            <div className="my-6">
              <div className="bg-gray-800 border border-blue-700 rounded-lg p-6 text-center">
                <p className="text-sm text-blue-300 mb-1">
                  Step {firstMissingIndex + 1} of {TRAINING_ANGLES.length}
                </p>
                <h3 className="text-xl font-semibold mb-2">{currentAngle}: Required Shot</h3>
                <p className="text-gray-300 mb-4">
                  {ANGLE_INSTRUCTIONS[currentAngle] || 'Capture a clear, centered shot of this view.'}
                </p>

                <div className="mb-4 flex items-center justify-center gap-3">
                  {existingImages[currentAngle] && existingImages[currentAngle].length > 0 ? (
                    existingImages[currentAngle].slice(0, 2).map((img) => (
                      <div key={img.id} className="border border-gray-700 rounded p-1 bg-gray-900">
                        <img
                          src={img.imageUrl}
                          alt={`${currentAngle} example`}
                          width={160}
                          height={100}
                          className="rounded"
                        />
                      </div>
                    ))
                  ) : (
                    <div className="w-72 h-40 border-2 border-dashed border-gray-600 rounded flex items-center justify-center text-gray-400">
                      No example yet — your first upload becomes the reference.
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-center">
                  <input
                    type="file"
                    key={fileInputKey + '-center'}
                    className="block text-sm text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500"
                    onChange={(e) => queueFiles(e.target.files, currentAngle)}
                    accept="image/*"
                    multiple
                    disabled={loading}
                    aria-label={`Upload images for ${currentAngle}`}
                  />
                  <p className="text-xs text-gray-400 mt-2">Or drop onto the “{currentAngle}” card below.</p>
                </div>
              </div>
            </div>
          )}

          
          {message && <p className="mt-2 text-green-500 text-center">{message}</p>}
          {error && <p className="mt-2 text-red-500 text-center">{error}</p>}
          {loading && progress.totalFiles > 0 && (
            <div className="mt-2">
              <div className="h-2 bg-gray-700 rounded">
                <div
                  className="h-2 bg-blue-600 rounded"
                  style={{ width: `${Math.round((progress.doneFiles / progress.totalFiles) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-300 mt-1 text-center">
                Uploading {progress.doneFiles}/{progress.totalFiles} files…
              </p>
            </div>
          )}

          
          {vin && (
            <div className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {TRAINING_ANGLES.map((angle) => {
                  const idx = angleIndex(angle);
                  const locked = firstMissingIndex !== -1 && idx > firstMissingIndex;
                  return (
                    <div
                      key={angle}
                      className={`p-4 rounded-lg shadow-md border ${locked ? 'bg-gray-800/60 border-gray-700 opacity-60' : 'bg-gray-800 border-gray-700'
                        } ${currentAngle === angle ? 'ring-2 ring-blue-500' : ''}`}
                      onDragOver={(e) => {
                        if (!locked) {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'copy';
                        }
                      }}
                      onDrop={(e) => {
                        if (!locked) {
                          e.preventDefault();
                          queueFiles(e.dataTransfer.files, angle);
                        }
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-semibold">{angle}</h2>
                        <span className="text-xs text-gray-400">
                          Step {idx + 1} of {TRAINING_ANGLES.length}
                        </span>
                      </div>

                      <div className="mb-3">
                        {existingImages[angle] && existingImages[angle].length > 0 ? (
                          existingImages[angle].map((img) => (
                            <div key={img.id} className="mb-2 border border-gray-700 rounded p-2 relative">
                              {isAdmin && (
                                <button
                                  onClick={() => deleteImage(img.id)}
                                  className="absolute top-2 right-2 text-red-400 hover:text-red-300"
                                  title="Delete image"
                                  aria-label="Delete image"
                                >
                                  ✕
                                </button>
                              )}
                              <img
                                src={img.imageUrl}
                                alt={`${angle} image`}
                                width={200}
                                height={150}
                                className="rounded"
                              />
                              <p className="text-xs text-gray-400">
                                Uploaded: {new Date(img.uploadedAt).toLocaleDateString()}
                              </p>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-400 text-sm">No images uploaded for this angle.</p>
                        )}
                      </div>

                      <input
                        type="file"
                        key={fileInputKey + '-' + angle}
                        className="block w-full text-sm text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 disabled:opacity-40"
                        onChange={(e) => queueFiles(e.target.files, angle)}
                        accept="image/*"
                        multiple
                        disabled={loading || locked}
                        aria-label={`Upload images for ${angle}`}
                      />

                      {(pending[angle] || []).length > 0 && (
                        <div className="mt-3 bg-gray-900 border border-gray-700 rounded p-2">
                          <p className="text-sm font-medium mb-1">
                            Queued ({(pending[angle] || []).length})
                          </p>
                          <ul className="max-h-24 overflow-y-auto text-xs text-gray-300">
                            {(pending[angle] || []).map((f, i) => (
                              <li key={`${angle}-q-${i}`} className="flex justify-between items-center">
                                <span className="truncate mr-2">{f.name}</span>
                                <button
                                  onClick={() => removeQueued(angle, i)}
                                  className="text-red-400 hover:text-red-300"
                                >
                                  remove
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          
          <div className="mt-8 flex flex-col items-center">
            <button
              onClick={uploadAllPending}
              disabled={loading || !allQueued || totalPendingFiles === 0}
              className="px-6 py-3 rounded bg-blue-600 text-white disabled:opacity-40"
            >
              {loading ? 'Uploading...' : `Upload ${totalPendingFiles} Pending Image${totalPendingFiles === 1 ? '' : 's'}`}
            </button>

            {!allQueued && (
              <p className="text-xs text-gray-400 mt-2">
                You must queue at least one photo for every angle before uploading.
              </p>
            )}
            {allQueued && totalPendingFiles === 0 && (
              <p className="text-xs text-gray-400 mt-2">
                All angles have images. Queue at least one new photo to enable upload.
              </p>
            )}
          </div>

          <div className="h-8" />
        </div>
      </div>
    </>
  );
}