import { create } from 'zustand';

export const useFeedbackStore = create((set, get) => ({
  
  feedback: '',
  rating: 0,
  actualHours: '',
  loading: false,
  
  
  setFeedback: (feedback) => set({ feedback }),
  
  setRating: (rating) => set({ rating }),
  
  setActualHours: (hours) => set({ actualHours: hours }),
  
  setLoading: (loading) => set({ loading }),
  
  
  submitFeedback: async (jobId) => {
    const { feedback, rating, actualHours } = get();
    
    if (!feedback.trim()) {
      throw new Error('Please provide your feedback about the AI response.');
    }

    set({ loading: true });
    
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: jobId,
          feedback: feedback,
          rating: rating,
          actualHours: actualHours ? parseFloat(actualHours) : null,
          feedbackType: 'app'
        }),
      });

      const data = await response.json();

      if (response.ok) {
        
        set({
          feedback: '',
          rating: 0,
          actualHours: '',
        });
        return data;
      } else {
        throw new Error(data.message || 'Failed to submit feedback');
      }
    } catch (error) {
      console.error('Feedback submission error:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },
  
  
  clearFeedback: () => {
    set({
      feedback: '',
      rating: 0,
      actualHours: '',
      loading: false,
    });
  },
  
  
  isValidFeedback: () => {
    const { feedback } = get();
    return feedback.trim().length > 0;
  },
  
  
  getRatingDescription: () => {
    const { rating } = get();
    const descriptions = {
      0: "Click to rate",
      1: "Poor - Not helpful",
      2: "Fair - Somewhat helpful", 
      3: "Good - Helpful",
      4: "Very Good - Very helpful",
      5: "Excellent - Extremely helpful"
    };
    return descriptions[rating] || "";
  },
}));