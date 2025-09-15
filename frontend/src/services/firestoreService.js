// All Firestore operations must be done in the backend only.
// This service now only provides stubs for backend API calls.

const API_URL = import.meta.env.VITE_API_URL;

const firestoreService = {
  // Quiz operations
  saveQuiz: async (quizData) => {
    try {
      const response = await fetch(`${API_URL}/api/quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quizData),
      });
      if (!response.ok) throw new Error('Failed to save quiz');
      const data = await response.json();
      return data.quizId;
    } catch (error) {
      throw error;
    }
  },
  getQuizByShareId: (shareId) => {
    // TODO: Call backend API endpoint to get quiz by shareId
    throw new Error('Not implemented: Use backend API');
  },
  getUserQuizzes: async (userId) => {
    try {
      const response = await fetch(`${API_URL}/api/quiz/user/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch user quizzes');
      const data = await response.json();
      return data.quizzes;
    } catch (error) {
      throw error;
    }
  },
  deleteQuiz: (quizId) => {
    // TODO: Call backend API endpoint to delete quiz
    throw new Error('Not implemented: Use backend API');
  },
  // Result operations
  saveQuizResult: async (resultData) => {
    try {
      const response = await fetch(`${API_URL}/api/results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(resultData),
      });
      if (!response.ok) throw new Error('Failed to save quiz result');
      const data = await response.json();
      return data.result;
    } catch (error) {
      throw error;
    }
  },
  getUserResults: async (userId) => {
    try {
      const response = await fetch(`${API_URL}/api/results/user/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch user results');
      const data = await response.json();
      return data.results;
    } catch (error) {
      throw error;
    }
  },
  getQuizResults: (quizId) => {
    // TODO: Call backend API endpoint to get quiz results
    throw new Error('Not implemented: Use backend API');
  },
  // User operations
  saveUserProfile: (userId, userData) => {
    // TODO: Call backend API endpoint to save user profile
    throw new Error('Not implemented: Use backend API');
  },
  getUserProfile: (userId) => {
    // TODO: Call backend API endpoint to get user profile
    throw new Error('Not implemented: Use backend API');
  }
};

export default firestoreService;