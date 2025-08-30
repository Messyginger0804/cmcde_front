import { useJobStore } from './jobStore';
import { useAIStore } from './aiStore';
import { useSearchStore } from './searchStore';
import { useFeedbackStore } from './feedbackStore';


export { useJobStore } from './jobStore';
export { useAIStore } from './aiStore';
export { useSearchStore } from './searchStore';
export { useFeedbackStore } from './feedbackStore';


export const clearAllStores = () => {
  
  useJobStore.getState().clearJob();
  useAIStore.getState().clearAI();
  useSearchStore.getState().clearVin();
  useFeedbackStore.getState().clearFeedback();
};

export const initializeStoresFromSession = () => {
  
  useJobStore.getState().loadFromSession();
  useAIStore.getState().loadFromSession();
};