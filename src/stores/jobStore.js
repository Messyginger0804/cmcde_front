import { create } from 'zustand';
import { showErrorSwal } from '@/utils/alertHandlers';

const stripQuotes = (str) => {
  if (typeof str === 'string' && str.startsWith('"') && str.endsWith('"')) {
    return str.substring(1, str.length - 1);
  }
  return str;
};

export const useJobStore = create((set, get) => ({
  currentJobId: null,
  vehicleData: null,
  jobData: null,
  vehicleHistory: [],
  loading: false,
  highestCompletedStep: 0,
  completedSteps: [],
  
  setCurrentJobId: (jobId) => {
    const normalizedId = jobId && jobId !== 'null' && jobId !== 'undefined' ? stripQuotes(jobId) : null;
    set({ currentJobId: normalizedId });
    if (normalizedId) {
      sessionStorage.setItem('currentJobId', normalizedId);
    } else {
      sessionStorage.removeItem('currentJobId');
    }
  },
  
  setVehicleData: (data) => {
    set({ vehicleData: data });
    if (data) {
      sessionStorage.setItem('vehicleData', JSON.stringify(data));
    } else {
      sessionStorage.removeItem('vehicleData');
    }
  },
  
  setVehicleHistory: (history) => set({ vehicleHistory: history }),
  
  setLoading: (loading) => set({ loading }),
  setJobData: (data) => set({ jobData: data }),
  
  createJob: (jobId, vehicleData, existingJobs = []) => {
    get().setCurrentJobId(jobId);
    get().setVehicleData(vehicleData);
    set({ vehicleHistory: existingJobs });
  },
  
  clearJob: () => {
    get().setCurrentJobId(null);
    get().setVehicleData(null);
    set({ jobData: null });
    set({ vehicleHistory: [] });
    set({ highestCompletedStep: 0 });
    sessionStorage.setItem('highestCompletedStep', 0);
    set({ completedSteps: [] });
    sessionStorage.removeItem('completedSteps');
  },
  
  hasActiveJob: () => {
    const { currentJobId } = get();
    return (
      !!currentJobId &&
      currentJobId !== 'null' &&
      currentJobId !== 'undefined'
    );
  },
  
  currentStep: () => {
    const { highestCompletedStep, hasActiveJob } = get();
    if (!hasActiveJob()) return 0;
    return highestCompletedStep + 1;
  },

  loadFromSession: () => {
    const jobId = sessionStorage.getItem('currentJobId');
    const vehicleDataString = sessionStorage.getItem('vehicleData');
    const highestCompletedStep = sessionStorage.getItem('highestCompletedStep');
    const completedStepsString = sessionStorage.getItem('completedSteps');

    if (jobId && jobId !== 'null' && jobId !== 'undefined') {
      set({ currentJobId: stripQuotes(jobId) });
    }
    
    if (vehicleDataString) {
      try {
        const vehicleData = JSON.parse(vehicleDataString);
        set({ vehicleData });
      } catch (e) {
        console.error('Failed to parse vehicle data from session:', e);
      }
    }
    if (highestCompletedStep) {
      set({ highestCompletedStep: parseInt(highestCompletedStep, 10) });
    }
    if (completedStepsString) {
      try {
        const parsedSteps = JSON.parse(completedStepsString);
        set({ completedSteps: Array.isArray(parsedSteps) ? parsedSteps : [] });
      } catch (e) {
        console.error('Failed to parse completed steps from session:', e);
        set({ completedSteps: [] });
      }
    }
  },
  
  setHighestCompletedStep: (step) => {
    set((state) => {
      const newHighest = Math.max(state.highestCompletedStep, step);
      const newCompletedSteps = [...new Set([...state.completedSteps, step])].sort((a, b) => a - b);
      sessionStorage.setItem('highestCompletedStep', newHighest);
      sessionStorage.setItem('completedSteps', JSON.stringify(newCompletedSteps));
      return { highestCompletedStep: newHighest, completedSteps: newCompletedSteps };
    });
  },

  getStepStatus: (step) => {
    const { currentStep, completedSteps } = get();
    const current = currentStep();

    if (completedSteps.includes(step)) return 'completed';
    if (step === current) return 'current';
    if (step < current) return 'skipped';
    return 'locked';
  },

  canAccessStep: (step) => {
    const { highestCompletedStep, hasActiveJob, completedSteps } = get();
    const current = get().currentStep();

    if (!hasActiveJob()) return false;

    if (completedSteps.includes(step)) return true;

    if (step === highestCompletedStep + 1) return true;

    const OPTIONAL_STEPS = [4];
    if (OPTIONAL_STEPS.includes(step) && step <= highestCompletedStep) {
      return true;
    }

    return false;
  },

  isStepLocked: (step) => {
    const { canAccessStep } = get();
    return !canAccessStep(step);
  },

  fetchJobData: async (jobId) => {
    if (!jobId) return;
    set({ loading: true });
    try {
      const response = await fetch(`/api/jobs/${jobId}`);
      const data = await response.json();
      if (response.ok && data.success) {
        set({ jobData: data.job });
      } else {
        showErrorSwal('Error', data.message || 'Failed to fetch job data');
        set({ jobData: null });
      }
    } catch {
      showErrorSwal('Error', 'Error fetching job data.');
      set({ jobData: null });
    } finally {
      set({ loading: false });
    }
  },

  loadExistingJob: (job) => {
    get().clearJob();
    get().setCurrentJobId(job.id);
    get().setVehicleData(job.vehicle);
    get().setHighestCompletedStep(4);
    set({ jobData: job });
  },
}));