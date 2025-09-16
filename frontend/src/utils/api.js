import { auth } from '../firebase/config';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const getAuthToken = async () => {
  if (auth.currentUser) {
    return await auth.currentUser.getIdToken();
  }
  return null;
};

const authenticatedFetch = async (url, options = {}) => {
  const token = await getAuthToken();
  const headers = {
    ...options.headers,
    ...(token && { Authorization: `Bearer ${token}` }),
  };
  return fetch(url, { ...options, headers });
};

export const api = {
  // Quiz endpoints
  generateQuizFromText: async (data) => {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/quiz/generate/text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  generateQuizFromTopic: async (data) => {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/quiz/generate/topic`, {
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

      const response = await authenticatedFetch(`${API_BASE_URL}/api/quiz/generate/file`, {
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
    const response = await authenticatedFetch(`${API_BASE_URL}/api/quiz/${shareId}`);
    return response.json();
  },

  saveQuiz: async (quizData) => {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/quiz`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quizData),
    });
    return response.json();
  },

  getUserQuizzes: async (userId) => {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/quiz/user/${userId}`);
    return response.json();
  },

  deleteQuiz: async (quizId) => {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/quiz/delete/${quizId}`, {
      method: 'DELETE',
    });
    return response.json();
  }
};

// We're using named export instead of default export