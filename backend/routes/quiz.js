const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { v4: uuidv4 } = require('uuid');
const aiService = require('../services/aiService');
const firebaseService = require('../services/firebaseService');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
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

// Generate quiz from uploaded file
router.post('/generate/file', upload.single('file'), async (req, res) => {
  try {
    const { title, questionCount = 5 } = req.body;
    const file = req.file;
    
    if (!file || !title) {
      return res.status(400).json({ error: 'File and title are required' });
    }

    let content = '';
    
    // Extract content based on file type
    if (file.mimetype === 'application/pdf') {
      const pdfBuffer = require('fs').readFileSync(file.path);
      const pdfData = await pdfParse(pdfBuffer);
      content = pdfData.text;
    } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const docxBuffer = require('fs').readFileSync(file.path);
      const result = await mammoth.extractRawText({ buffer: docxBuffer });
      content = result.value;
    } else if (file.mimetype === 'text/plain') {
      content = require('fs').readFileSync(file.path, 'utf8');
    } else {
      return res.status(400).json({ error: 'Unsupported file type' });
    }

    // Clean up uploaded file
    require('fs').unlinkSync(file.path);
    
    if (!content.trim()) {
      return res.status(400).json({ error: 'No content could be extracted from the file' });
    }

    const questions = await generateQuizFromContent(content, questionCount);
    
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