const express = require('express');
const firebaseService = require('../services/firebaseService');

const router = express.Router();

// Get all results for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    const snapshot = await firebaseService.db.collection('quizResults')
      .where('userId', '==', userId)
      .orderBy('submittedAt', 'desc')
      .get();
    const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, results });
  } catch (error) {
    console.error('Error fetching user results:', error);
    res.status(500).json({ error: 'Failed to fetch user results' });
  }
});

// Save a quiz result
router.post('/', async (req, res) => {
  try {
    const resultData = req.body;
    if (!resultData || !resultData.userId || !resultData.quizId || resultData.score === undefined) {
      return res.status(400).json({ error: 'Missing required result data' });
    }

    const newResult = {
      ...resultData,
      submittedAt: new Date().toISOString(),
    };

    await firebaseService.db.collection('quizResults').add(newResult);
    res.json({ success: true, result: newResult });
  } catch (error) {
    console.error('Error saving quiz result:', error);
    res.status(500).json({ error: 'Failed to save quiz result' });
  }
});

module.exports = router;