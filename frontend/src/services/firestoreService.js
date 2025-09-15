// All Firestore operations must be done in the backend only.
// This service now only provides stubs for backend API calls.

const firestoreService = {
  // Quiz operations
  saveQuiz: (quizData, userId) => {
    // TODO: Call backend API endpoint to save quiz
    throw new Error('Not implemented: Use backend API');
  },
  getQuizByShareId: (shareId) => {
    // TODO: Call backend API endpoint to get quiz by shareId
    throw new Error('Not implemented: Use backend API');
  },
  getUserQuizzes: (userId) => {
    // TODO: Call backend API endpoint to get user quizzes
    throw new Error('Not implemented: Use backend API');
  },
  deleteQuiz: (quizId) => {
    // TODO: Call backend API endpoint to delete quiz
    throw new Error('Not implemented: Use backend API');
  },
  // Result operations
  saveQuizResult: (resultData) => {
    // TODO: Call backend API endpoint to save quiz result
    throw new Error('Not implemented: Use backend API');
  },
  getUserResults: (userId) => {
    // TODO: Call backend API endpoint to get user results
    throw new Error('Not implemented: Use backend API');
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