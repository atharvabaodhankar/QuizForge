const express = require('express');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const aiService = require('../services/aiService');
const firebaseService = require('../services/firebaseService');

const router = express.Router();

// Save a quiz
router.post('/', async (req, res) => {
  try {
    const quizData = req.body;
    if (!quizData || !quizData.title || !quizData.questions || !quizData.createdBy) {
      return res.status(400).json({ error: 'Missing required quiz data' });
    }

    const newQuiz = {
      ...quizData,
      shareId: uuidv4().substring(0, 8),
      createdAt: new Date().toISOString(),
    };

    const quizId = await firebaseService.saveQuiz(newQuiz);
    res.json({ success: true, quizId });
  } catch (error) {
    console.error('Error saving quiz:', error);
    res.status(500).json({ error: 'Failed to save quiz' });
  }
});

// Get all quizzes for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    // Query Firestore for quizzes created by this user
    const snapshot = await firebaseService.db.collection('quizzes')
      .where('createdBy', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();
    const quizzes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, quizzes });
  } catch (error) {
    console.error('Error fetching user quizzes:', error);
    res.status(500).json({ error: 'Failed to fetch user quizzes' });
  }
});

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.user) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
};

// Configure multer for handling file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// Generate quiz questions using AI service
const generateQuizFromContent = async (content, questionCount = 5, topic = null) => {
  return await aiService.generateQuizQuestions(content, questionCount, topic);
};

// Generate quiz from text content
router.post('/generate/text', async (req, res) => {
  try {
    const { content, title, questionCount = 5 } = req.body;
    
    if (!content || !title) {
      return res.status(400).json({ error: 'Content and title are required' });
    }

    const questions = await generateQuizFromContent(content, questionCount);
    
    // Get the user ID from the authenticated session
    const userId = req.user ? req.user.uid : null;
    
    if (!userId) {
      return res.status(401).json({ error: 'You must be logged in to create quizzes' });
    }
    
    const quiz = {
      id: uuidv4(),
      title,
      shareId: uuidv4().substring(0, 8),
      questions,
      createdAt: new Date().toISOString(),
      createdBy: userId
    };

    // Save to Firestore
    await firebaseService.saveQuiz(quiz);
    
    res.json({ success: true, quiz });
  } catch (error) {
    console.error('Error generating quiz from text:', error);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

// Generate quiz from topic
router.post('/generate/topic', async (req, res) => {
  try {
    const { topic, title, questionCount = 5 } = req.body;
    
    if (!topic || !title) {
      return res.status(400).json({ error: 'Topic and title are required' });
    }

    // Generate content prompt for topic-based questions
    const topicContent = `Generate questions about ${topic}. Cover key concepts, definitions, applications, and important facts related to this topic.`;
    
    const questions = await generateQuizFromContent(topicContent, questionCount, topic);
    
    const quiz = {
      id: uuidv4(),
      title,
      shareId: uuidv4().substring(0, 8),
      questions,
      createdAt: new Date().toISOString(),
      createdBy: req.user?.uid || 'anonymous'
    };

    // Save to Firestore
    await firebaseService.saveQuiz(quiz);
    
    res.json({ success: true, quiz });
  } catch (error) {
    console.error('Error generating quiz from topic:', error);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

// Delete a quiz
router.delete('/delete/:quizId', isAuthenticated, async (req, res) => {
  try {
    const { quizId } = req.params;
    
    if (!quizId) {
      return res.status(400).json({ error: 'Quiz ID is required' });
    }
    
    // Delete the quiz from Firestore
    const success = await firebaseService.deleteQuiz(quizId);
    
    if (success) {
      res.json({ success: true, message: 'Quiz deleted successfully' });
    } else {
      res.status(404).json({ error: 'Quiz not found or could not be deleted' });
    }
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({ error: 'Failed to delete quiz' });
  }
});

// Generate quiz from file content
router.post('/generate/file', upload.single('file'), async (req, res) => {
  try {
    const { title, questionCount = 5 } = req.body;
    const file = req.file;
    
    if (!file || !title) {
      return res.status(400).json({ error: 'File and title are required' });
    }

    // Let the AI service handle the file directly
    const questions = await aiService.generateQuizQuestions(file, questionCount);
    
    const quiz = {
      id: uuidv4(),
      title,
      shareId: uuidv4().substring(0, 8),
      questions,
      createdAt: new Date().toISOString(),
      createdBy: req.user?.uid || 'anonymous'
    };

    // Save to Firestore
    await firebaseService.saveQuiz(quiz);
    
    res.json({ success: true, quiz });
  } catch (error) {
    console.error('Error generating quiz from file:', error);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

// Get quiz by shareId
router.get('/:shareId', async (req, res) => {
  try {
    const { shareId } = req.params;
    
    // Try to fetch from Firestore first
    let quiz = await firebaseService.getQuizByShareId(shareId);
    
    // If not found in Firestore, return mock data for testing
    if (!quiz) {
      quiz = {
        id: '1',
        title: 'Sample Quiz',
        shareId: shareId,
        questions: [
          {
            question: "What is 2 + 2?",
            options: ["3", "4", "5", "6"],
            answer: 1,
            explanation: "2 + 2 equals 4. This is basic arithmetic."
          },
          {
            question: "What is the capital of France?",
            options: ["London", "Berlin", "Paris", "Madrid"],
            answer: 2,
            explanation: "Paris is the capital and largest city of France."
          }
        ],
        createdAt: new Date().toISOString()
      };
    }
    
    res.json({ success: true, quiz });
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
});

module.exports = router;