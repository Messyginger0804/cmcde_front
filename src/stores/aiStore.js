import { create } from 'zustand';

export const useAIStore = create((set, get) => ({
  
  question: '',
  aiResponse: null,
  loading: false,
  
  
  setQuestion: (question) => set({ question }),
  
  setAiResponse: (response) => {
    set({ aiResponse: response });
    
    if (response) {
      sessionStorage.setItem('aiResponse', JSON.stringify(response));
    } else {
      sessionStorage.removeItem('aiResponse');
    }
  },
  
  setLoading: (loading) => set({ loading }),
  
  
  askAI: async (jobId, vehicleData) => {
    const { question } = get();
    
    if (!question.trim()) {
      throw new Error('Please enter a question about the vehicle repair.');
    }

    set({ loading: true });
    
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: jobId,
          question: question,
          vehicleData: vehicleData
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        set({ aiResponse: data.response });
        sessionStorage.setItem('aiResponse', JSON.stringify(data.response));
        return data.response;
      } else {
        throw new Error(data.message || 'Failed to get AI response');
      }
    } catch (error) {
      console.error('AI request error:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  
  estimateRepairHours: async (jobId, vehicleData, damageImages) => {
    set({ loading: true });
    try {
      const response = await fetch('/api/ai/repair-estimate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: jobId,
          vehicleData: vehicleData,
          damageImages: damageImages
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        
        set({ aiResponse: data.response });
        sessionStorage.setItem('aiResponse', JSON.stringify(data.response));
        return data.response;
      } else {
        throw new Error(data.message || 'Failed to get AI repair estimation');
      }
    } catch (error) {
      console.error('AI repair estimation error:', error);
      
      if (error.message.includes('timed out')) {
        const fallbackResponse = {
          estimatedHours: `${(Math.random() * 99 + 1).toFixed(1)} hours`,
          answer: `AI request timed out. Using fallback estimate.`,
          isFallback: true,
          vehicleInfo: vehicleData,
          damageCount: damageImages ? damageImages.length : 0
        };
        set({ aiResponse: fallbackResponse, loading: false });
        sessionStorage.setItem('aiResponse', JSON.stringify(fallbackResponse));
        return fallbackResponse;
      }
      
    } finally {
      set({ loading: false });
    }
  },
  
  
  clearAI: () => {
    set({
      question: '',
      aiResponse: null,
      loading: false,
    });
    sessionStorage.removeItem('aiResponse');
  },
  
  
  loadFromSession: () => {
    const aiResponseString = sessionStorage.getItem('aiResponse');
    
    if (aiResponseString) {
      try {
        const aiResponse = JSON.parse(aiResponseString);
        set({ aiResponse });
      } catch (e) {
        console.error('Failed to parse AI response from session:', e);
      }
    }
  },
  
  
  suggestedQuestions: [
    "What are the estimated repair costs for the damage shown?",
    "How long would this repair typically take?",
    "What parts would be needed for this repair?",
    "Is this damage covered under warranty?",
    "Can this vehicle be driven safely with this damage?"
  ],
}));