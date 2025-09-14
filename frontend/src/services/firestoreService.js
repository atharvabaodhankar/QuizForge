import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  updateDoc,
  deleteDoc,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { db } from '../firebase/config';

export const firestoreService = {
  // Quiz operations
  async saveQuiz(quizData, userId) {
    try {
      // Check if this quiz already exists (to prevent duplicates)
      if (quizData.id) {
        const existingQuiz = await getDoc(doc(db, 'quizzes', quizData.id));
        if (existingQuiz.exists()) {
          console.log('Quiz already exists, not saving duplicate');
          return quizData.id;
        }
      }
      
      const quizRef = await addDoc(collection(db, 'quizzes'), {
        ...quizData,
        createdBy: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return quizRef.id;
    } catch (error) {
      console.error('Error saving quiz:', error);
      throw error;
    }
  },

  async getQuizByShareId(shareId) {
    try {
      const q = query(collection(db, 'quizzes'), where('shareId', '==', shareId));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        return null;
      }
      
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      };
    } catch (error) {
      console.error('Error getting quiz by shareId:', error);
      throw error;
    }
  },

  async getUserQuizzes(userId) {
    try {
      const q = query(
        collection(db, 'quizzes'), 
        where('createdBy', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting user quizzes:', error);
      if (error.code === 'failed-precondition') {
        console.warn('Index not yet ready. Retrying without ordering...');
        // Fallback query without ordering
        const fallbackQuery = query(
          collection(db, 'quizzes'),
          where('createdBy', '==', userId)
        );
        const fallbackSnapshot = await getDocs(fallbackQuery);
        return fallbackSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      }
      throw error;
    }
  },

  async deleteQuiz(quizId) {
    try {
      // Get the current user
      const auth = getAuth();
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('User must be logged in to delete quizzes');
      }
      
      // Get the quiz to verify ownership
      const quizDoc = await getDoc(doc(db, 'quizzes', quizId));
      
      if (!quizDoc.exists()) {
        throw new Error('Quiz not found');
      }
      
      const quizData = quizDoc.data();
      
      // Only allow deletion if the user owns the quiz
      if (quizData.createdBy === user.uid) {
        // Delete the quiz document
        await deleteDoc(doc(db, 'quizzes', quizId));
        
        // Also delete any results associated with this quiz
        const resultsQuery = query(
          collection(db, 'results'),
          where('quizId', '==', quizId)
        );
        
        const resultsSnapshot = await getDocs(resultsQuery);
        
        // Delete all results in a batch
        const batch = writeBatch(db);
        resultsSnapshot.forEach((doc) => {
          batch.delete(doc.ref);
        });
        
        if (!resultsSnapshot.empty) {
          await batch.commit();
        }
        
        return { success: true };
      } else {
        throw new Error('You do not have permission to delete this quiz');
      }
    } catch (error) {
      console.error('Error deleting quiz:', error);
      throw error;
    }
  },

  // Result operations
  async saveQuizResult(resultData) {
    try {
      const resultRef = await addDoc(collection(db, 'results'), {
        ...resultData,
        attemptedAt: serverTimestamp()
      });
      return resultRef.id;
    } catch (error) {
      console.error('Error saving quiz result:', error);
      throw error;
    }
  },

  async getUserResults(userId) {
    try {
      const q = query(
        collection(db, 'results'), 
        where('userId', '==', userId),
        orderBy('attemptedAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting user results:', error);
      if (error.code === 'failed-precondition') {
        console.warn('Index not yet ready. Retrying without ordering...');
        // Fallback query without ordering
        const fallbackQuery = query(
          collection(db, 'results'),
          where('userId', '==', userId)
        );
        const fallbackSnapshot = await getDocs(fallbackQuery);
        return fallbackSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      }
      throw error;
    }
  },

  async getQuizResults(quizId) {
    try {
      const q = query(
        collection(db, 'results'), 
        where('quizId', '==', quizId),
        orderBy('attemptedAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting quiz results:', error);
      throw error;
    }
  },

  // User operations
  async saveUserProfile(userId, userData) {
    try {
      await updateDoc(doc(db, 'users', userId), {
        ...userData,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error saving user profile:', error);
      throw error;
    }
  },

  async getUserProfile(userId) {
    try {
      const docRef = doc(db, 'users', userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data();
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  }
};