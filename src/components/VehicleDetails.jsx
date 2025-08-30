
'use client';

import React from 'react';

const DetailItem = ({ label, value }) => (
  <div className="border-b border-gray-700 py-2">
    <p className="text-xs font-medium text-gray-400">{label}</p>
    <p className="text-sm font-semibold text-white">{value || 'N/A'}</p>
  </div>
);

const Section = ({ title, children }) => (
  <div className="mb-6">
    <h4 className="text-lg sm:text-xl font-bold text-blue-400 border-b-2 border-gray-600 pb-2 mb-3">
      {title}
    </h4>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1">
      {children}
    </div>
  </div>
);

export default function VehicleDetails({ vehicleData }) {
  if (!vehicleData) {
    return null;
  }

  const { 
    vin, make, model, year, vehicleType, bodyClass, driveType, engineInfo, 
    fuelType, gvwr, weightClass, manufacturer, plant, series, trim, doors, 
    wheels, entertainmentSystem, abs, airbagLocations, electronicStabilityControl, 
    basePrice, bedLength, cabType, allData 
  } = vehicleData;

  return (
    <div className="mt-6 bg-gray-800 text-white rounded-xl shadow-2xl p-4 sm:p-6 border border-gray-700">
      <div className="border-b-4 border-blue-500 pb-3 mb-6">
        <h3 className="text-lg sm:text-2xl lg:text-3xl font-bold text-white">
          Vehicle Specification Report
        </h3>
        <p className="text-base sm:text-base text-gray-300 font-mono">VIN: {vin}</p>
      </div>

      <Section title="Core Information">
        <DetailItem label="Make" value={make} />
        <DetailItem label="Model" value={model} />
        <DetailItem label="Year" value={year} />
        <DetailItem label="Vehicle Type" value={vehicleType} />
        <DetailItem label="Body Class" value={bodyClass} />
        <DetailItem label="Series" value={series} />
        <DetailItem label="Trim" value={trim} />
      </Section>

      <Section title="Technical Specifications">
        <DetailItem label="GVWR" value={gvwr} />
        <DetailItem label="Weight Class" value={weightClass} />
        <DetailItem label="Drive Type" value={driveType} />
        <DetailItem label="Engine" value={engineInfo} />
        <DetailItem label="Fuel Type" value={fuelType} />
        <DetailItem label="Doors" value={doors} />
        <DetailItem label="Wheels" value={wheels} />
        <DetailItem label="Bed Length (in)" value={bedLength} />
        <DetailItem label="Cab Type" value={cabType} />
      </Section>

      <Section title="Manufacturing Details">
        <DetailItem label="Manufacturer" value={manufacturer} />
        <DetailItem label="Plant Information" value={plant} />
        <DetailItem label="Base Price" value={basePrice} />
      </Section>

      <Section title="Safety & Features">
        <DetailItem label="ABS" value={abs} />
        <DetailItem label="Electronic Stability Control" value={electronicStabilityControl} />
        <DetailItem label="Airbag Locations" value={airbagLocations} />
        <DetailItem label="Entertainment System" value={entertainmentSystem} />
      </Section>

      <div className="mt-8">
        <h4 className="text-lg sm:text-xl font-bold text-blue-400 border-b-2 border-gray-600 pb-2 mb-3">
          Complete Raw Data
        </h4>
        <div className="max-h-60 overflow-y-auto bg-gray-900 p-3 rounded-lg border border-gray-700">
          <pre className="text-xs font-mono text-gray-300 whitespace-pre-wrap">
            {JSON.stringify(allData, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
