import { create } from 'zustand';

export const useSearchStore = create((set, get) => ({
  
  vin: '',
  loading: false,
  recentSearches: [],
  
  
  
  setVin: (vin) => set({ vin: vin.trim().toUpperCase() }),
  
  setLoading: (loading) => set({ loading }),
  
  addRecentSearch: (searchData) => {
    const { recentSearches } = get();
    const newSearch = {
      vin: searchData.vin,
      timestamp: new Date().toISOString(),
      vehicle: searchData.vehicle,
      jobId: searchData.jobId,
    };
    
    
    const updatedSearches = [newSearch, ...recentSearches.slice(0, 4)];
    set({ recentSearches: updatedSearches });
  },
  
  clearRecentSearches: () => set({ recentSearches: [] }),
  
  
  lookupVIN: async (vinParam) => {
    const stateVin = get().vin;
    const vinToUse = (vinParam ?? stateVin)?.toString().toUpperCase();

    if (!vinToUse || !vinToUse.trim()) {
      throw new Error('Please enter a valid VIN number.');
    }

    const trimmedVin = vinToUse.trim();
    if (trimmedVin.length !== 17) {
      throw new Error('VIN must be exactly 17 characters long.');
    }

    set({ loading: true });
    
    try {
      const response = await fetch('/api/vehicle/vin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ vin: trimmedVin }),
        credentials: 'include',
      });

      const data = await response.json();

      if (response.ok && data.success) {
        
        if (data.Error || data['Error Code']) {
          throw new Error(data['Error Text'] || 'API returned an error for the provided VIN.');
        }

        if (!data.vehicle || data.vehicle.make === 'N/A' || data.vehicle.model === 'N/A') {
          throw new Error('No valid vehicle data found for the provided VIN. Please check the VIN and try again.');
        }

        
        get().addRecentSearch({
          vin: trimmedVin,
          vehicle: data.vehicle,
          jobId: data.jobId,
        });
        
        return {
          vehicle: data.vehicle,
          jobId: data.jobId,
          existingJobs: data.existingJobs || [],
        };
      } else {
        throw new Error(data.message || 'Failed to retrieve vehicle data');
      }
    } catch (error) {
      console.error('CRIS lookup error:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },
  
  
  clearVin: () => set({ vin: '' }),
  
  
  isValidVin: () => {
    const { vin } = get();
    return vin.trim().length === 17;
  },
}));