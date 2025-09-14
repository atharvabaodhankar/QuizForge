import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { firestoreService } from '../services/firestoreService';
import { toast } from 'react-hot-toast';

const Dashboard = ({ user }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        try {
          // Fetch user's quizzes from Firestore
          const userQuizzes = await firestoreService.getUserQuizzes(user.uid);
          setQuizzes(userQuizzes.map(quiz => ({
            ...quiz,
            questionsCount: quiz.questions?.length || 0,
            createdAt: quiz.createdAt?.toDate?.()?.toLocaleDateString() || 'Unknown'
          })));

          // Fetch user's results from Firestore
          const userResults = await firestoreService.getUserResults(user.uid);
          setResults(userResults.map(result => ({
            ...result,
            attemptedAt: result.attemptedAt?.toDate?.()?.toLocaleDateString() || 'Unknown'
          })));
        } catch (error) {
          console.error('Error fetching user data:', error);
          // Fallback to mock data
          setQuizzes([
            {
              id: '1',
              title: 'JavaScript Basics',
              createdAt: '2025-01-15',
              questionsCount: 10,
              shareId: 'js-basics-123'
            }
          ]);
          setResults([]);
        }
      }
    };

    fetchUserData();
  }, [user]);

  const handleDeleteQuiz = async (quizId) => {
    if (window.confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
      setIsDeleting(true);
      try {
        await firestoreService.deleteQuiz(quizId);
        setQuizzes(quizzes.filter(quiz => quiz.id !== quizId));
        toast.success('Quiz deleted successfully');
      } catch (error) {
        console.error('Error deleting quiz:', error);
        toast.error('Failed to delete quiz');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Please login to view your dashboard
        </h2>
        <Link to="/login" className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Welcome back, {user.displayName}! 👋
        </h1>
        <p className="text-gray-600">Manage your quizzes and track your progress</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* My Quizzes */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">My Quizzes</h2>
            <Link
              to="/create"
              className="bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600"
            >
              Create New
            </Link>
          </div>
          
          <div className="space-y-3">
            {quizzes.length > 0 ? (
              quizzes.map((quiz) => (
                <div key={quiz.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <h3 className="font-medium text-gray-800">{quiz.title}</h3>
                  <p className="text-sm text-gray-600">
                    {quiz.questionsCount} questions • Created {quiz.createdAt}
                  </p>
                  <div className="mt-2 flex space-x-2">
                    <button className="text-blue-500 text-sm hover:text-blue-600">
                      Edit
                    </button>
                    <button className="text-green-500 text-sm hover:text-green-600">
                      Share
                    </button>
                    <button 
                      className="text-red-500 text-sm hover:text-red-600"
                      onClick={() => handleDeleteQuiz(quiz.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">
                No quizzes created yet. <Link to="/create" className="text-blue-500">Create your first quiz!</Link>
              </p>
            )}
          </div>
        </div>

        {/* Recent Results */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Results</h2>
          
          <div className="space-y-3">
            {results.length > 0 ? (
              results.map((result) => (
                <div key={result.id} className="border rounded-lg p-4">
                  <h3 className="font-medium text-gray-800">{result.quizTitle}</h3>
                  <p className="text-sm text-gray-600">
                    Score: {result.score}/{result.totalQuestions} • {result.attemptedAt}
                  </p>
                  <div className="mt-2">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${(result.score / result.totalQuestions) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">
                No quiz attempts yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;