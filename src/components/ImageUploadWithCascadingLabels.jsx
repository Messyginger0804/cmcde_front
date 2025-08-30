'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import Swal from 'sweetalert2';
import imageCompression from 'browser-image-compression';
import { COMMON_PARTS, PART_ALIASES } from '@/constants/truckParts';

export default function ImageUploadWithCascadingLabels({ jobId, onUploadSuccess, disabled }) {
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);
  const [truckSections, setTruckSections] = useState([]);
  const [damageTypes, setDamageTypes] = useState([]);
  const [severityLevels, setSeverityLevels] = useState([]);
  const [sectionPartsMap, setSectionPartsMap] = useState({});
  const [sectionNameMap, setSectionNameMap] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sectionsRes, damageRes, severityRes] = await Promise.all([
          fetch('/api/truck-data/sections'),
          fetch('/api/truck-data/damage-types'),
          fetch('/api/truck-data/severity-levels'),
        ]);

        const sectionsData = await sectionsRes.json();
        const damageData = await damageRes.json();
        setDamageTypes(damageData);
        const severityData = await severityRes.json();
        setSeverityLevels(severityData);

        setTruckSections(sectionsData);

        const partsMap = {};
        const nameMap = {};
        sectionsData.forEach(section => {
          partsMap[section.id] = section.vehicleParts;
          nameMap[section.id] = section.name;
        });
        setSectionPartsMap(partsMap);
        setSectionNameMap(nameMap);

      } catch (error) {
        console.error('Failed to fetch truck data:', error);
        Swal.fire('Error', 'Failed to load truck data. Please try again.', 'error');
      }
    };
    fetchData();
  }, []);

  const onDrop = useCallback((acceptedFiles) => {
    const newFiles = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      id: Math.random().toString(36).substr(2, 9),
      section: '',
      parts: [],
      
      
      notes: '',
      filter: '',
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp', '.webp'] },
    multiple: true
  });

  const updateFileState = (id, field, value) => {
    setFiles(prev => prev.map(f => {
      if (f.id === id) {
        const updatedFile = { ...f, [field]: value };
        
        if (field === 'section') {
          updatedFile.parts = [];
          
          
        }
        return updatedFile;
      }
      return f;
    }));
  };

  const removeFile = (id) => {
    setFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      Swal.fire('No Images', 'Please select images to upload.', 'warning');
      return;
    }

    
    for (const file of files) {
      if (!file.section || file.parts.length === 0) {
        Swal.fire('Incomplete Data', `Please fill out all required fields for each image before uploading.`, 'warning');
        return;
      }
    }

    setUploading(true);

    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        
        
        const compressedFile = await imageCompression(file.file, {
          
          
          
          
          
        });

        formData.append('image', compressedFile);
        formData.append('jobId', jobId);
        formData.append('truckSectionId', file.section);
        formData.append('vehiclePartIds', JSON.stringify(file.parts));
        formData.append('damageTypeIds', JSON.stringify(file.damageTypes));
        
        formData.append('notes', file.notes);

        const response = await fetch('/api/upload', { method: 'POST', body: formData });

        if (!response.ok) {
          throw new Error(`Upload failed for ${file.file.name}`);
        }
        return response.json();
      });

      const results = await Promise.all(uploadPromises);

      Swal.fire('Success', `${files.length} image(s) uploaded successfully.`, 'success');
      
      files.forEach(f => URL.revokeObjectURL(f.preview));
      setFiles([]);

      if (onUploadSuccess) {
        onUploadSuccess(results);
      }

    } catch (error) {
      Swal.fire('Upload Failed', error.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-700 mt-6">
      <h3 className="text-xl font-semibold mb-6 text-white">Upload & Label Images</h3>
      
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${disabled ? 'cursor-not-allowed bg-gray-700' : 'cursor-pointer'} ${
          isDragActive ? 'border-blue-400 bg-blue-50/5' : 'border-gray-600 hover:border-gray-500'
        }`}>
        <input {...getInputProps()} disabled={disabled} />
        <p>{isDragActive ? 'Drop images here...' : 'Drag & drop, or click to select'}</p>
      </div>

      {files.length > 0 && (
        <div className="mt-6 space-y-6">
          {files.map(f => (
            <div key={f.id} className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-gray-700 rounded-lg border border-gray-600">
              
              <div className="relative">
                <img src={f.preview} alt={f.file.name} className="w-full h-40 object-cover rounded" />
                <button onClick={() => removeFile(f.id)} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6">×</button>
                <p className="text-xs text-gray-400 mt-1 truncate">{f.file.name}</p>
              </div>

              
              <div className="md:col-span-2 space-y-4">
                <select value={f.section} onChange={e => updateFileState(f.id, 'section', e.target.value)} className="w-full bg-gray-600 p-2 rounded">
                  <option value="">Select Truck Section *</option>
                  {truckSections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>

                {f.section && (() => {
                  const sectionName = sectionNameMap[f.section];
                  const allParts = sectionPartsMap[f.section] || [];
                  const commonNames = COMMON_PARTS[sectionName] || [];
                  const commonSet = new Set(commonNames);
                  const aliases = PART_ALIASES || {};

                  const normalize = (s) => (s || '').toLowerCase();
                  const filterText = normalize(f.filter);
                  const matches = (part) => {
                    if (!filterText) return true;
                    if (normalize(part.name).includes(filterText)) return true;
                    const syns = aliases[part.name] || [];
                    return syns.some((a) => normalize(a).includes(filterText));
                  };

                  const Checkbox = ({ part }) => (
                    <label key={part.id} className="flex items-center space-x-2 text-sm font-normal text-gray-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={f.parts.includes(part.id)}
                        onChange={e => {
                          const newParts = e.target.checked
                            ? [...f.parts, part.id]
                            : f.parts.filter(pid => pid !== part.id);
                          updateFileState(f.id, 'parts', newParts);
                        }}
                        className="h-4 w-4 rounded border-gray-500 bg-gray-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-800"
                      />
                      <span>{displayName(part)}</span>
                    </label>
                  );

                  return (
                    <div className="space-y-2 bg-gray-900/50 p-3 rounded-md">
                      <div className="flex items-center gap-3">
                        <p className="text-sm font-medium text-gray-300 flex-1">Select Damaged Parts *</p>
                        <input
                          type="text"
                          value={f.filter}
                          onChange={(e) => updateFileState(f.id, 'filter', e.target.value)}
                          placeholder="Filter by name or alias..."
                          className="w-56 bg-gray-700 text-sm p-2 rounded border border-gray-600"
                        />
                      </div>

                      {commonParts.length > 0 && (
                        <div>
                          <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">Common in {sectionName}</p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 mb-3">
                            {commonParts.map((p) => <Checkbox key={`c-${p.id}`} part={p} />)}
                          </div>
                        </div>
                      )}

                      <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">All {sectionName} parts</p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 max-h-48 overflow-y-auto">
                        {otherParts.map((p) => <Checkbox key={`o-${p.id}`} part={p} />)}
                        {commonParts.length === 0 && otherParts.length === 0 && (
                          <span className="text-sm text-gray-400">No parts match your filter.</span>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {f.section && (
                  <div className="space-y-2 bg-gray-900/50 p-3 rounded-md">
                    <p className="text-sm font-medium text-gray-300">Select Damage Type(s) (Optional)</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 max-h-48 overflow-y-auto">
                      {damageTypes.map(d => (
                        <label key={d.id} className="flex items-center space-x-2 text-sm font-normal text-gray-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={f.damageTypes.includes(d.id)}
                            onChange={e => {
                              const newDamageTypes = e.target.checked
                                ? [...f.damageTypes, d.id]
                                : f.damageTypes.filter(type => type !== d.id);
                              updateFileState(f.id, 'damageTypes', newDamageTypes);
                            }}
                            className="h-4 w-4 rounded border-gray-500 bg-gray-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-800"
                          />
                          <span>{d.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {f.section && (
                  <select value={f.severity} onChange={e => updateFileState(f.id, 'severity', e.target.value)} className="w-full bg-gray-600 p-2 rounded">
                    <option value="">Severity (Optional)</option>
                    {severityLevels.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                )}

                <textarea value={f.notes} onChange={e => updateFileState(f.id, 'notes', e.target.value)} placeholder="Additional notes..." className="w-full bg-gray-600 p-2 rounded" rows={2} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6">
        <button onClick={handleUpload} disabled={uploading || files.length === 0} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-6 py-3 rounded-lg font-semibold">
          {uploading ? 'Uploading...' : `Upload ${files.length} Image(s)`}
        </button>
      </div>
    </div>
  );
}