const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = {
  // Quiz endpoints
  generateQuizFromText: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/quiz/generate/text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  generateQuizFromTopic: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/quiz/generate/topic`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  generateQuizFromFile: async (file, title, questionCount) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);
      formData.append('questionCount', questionCount);

      const response = await fetch(`${API_BASE_URL}/api/quiz/generate/file`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
      }

      return response.json();
    } catch (error) {
      throw new Error(`Failed to generate quiz: ${error.message}`);
    }
  },

  getQuizByShareId: async (shareId) => {
    const response = await fetch(`${API_BASE_URL}/api/quiz/${shareId}`);
    return response.json();
  }
};

// We're using named export instead of default export