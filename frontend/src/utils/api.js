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
    // Read file content
    const content = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });

    const response = await fetch(`${API_BASE_URL}/api/quiz/generate/file`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        questionCount,
        content
      })
    });
    return response.json();
  },

  getQuizByShareId: async (shareId) => {
    const response = await fetch(`${API_BASE_URL}/api/quiz/${shareId}`);
    return response.json();
  }
};

export default api;