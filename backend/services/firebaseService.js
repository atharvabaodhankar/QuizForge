const admin = require('firebase-admin');

class FirebaseService {
  constructor() {
    this.db = null;
    this.initializeFirebase();
  }

  initializeFirebase() {
    try {
      const projectId = process.env.FIREBASE_PROJECT_ID;
      
      if (!projectId) {
        console.warn('⚠️  Firebase Admin not configured. Using local storage.');
        return;
      }

      // Initialize Firebase Admin
      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
          }),
          projectId: projectId
        });
      }

      this.db = admin.firestore();
      console.log('✅ Firebase Admin initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize Firebase Admin:', error);
    }
  }

  async saveQuiz(quizData) {
    if (!this.db) {
      console.log('Firebase not configured, skipping save');
      return quizData.id;
    }

    try {
      const docRef = await this.db.collection('quizzes').add({
        ...quizData,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      console.log('Quiz saved to Firestore:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('Error saving quiz to Firestore:', error);
      return quizData.id; // Return original ID as fallback
    }
  }

  async getQuizByShareId(shareId) {
    if (!this.db) {
      return null;
    }

    try {
      const snapshot = await this.db
        .collection('quizzes')
        .where('shareId', '==', shareId)
        .limit(1)
        .get();

      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      };
    } catch (error) {
      console.error('Error getting quiz from Firestore:', error);
      return null;
    }
  }

  async saveQuizResult(resultData) {
    if (!this.db) {
      console.log('Firebase not configured, skipping result save');
      return;
    }

    try {
      const docRef = await this.db.collection('results').add({
        ...resultData,
        attemptedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      console.log('Result saved to Firestore:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('Error saving result to Firestore:', error);
    }
  }
}

module.exports = new FirebaseService();