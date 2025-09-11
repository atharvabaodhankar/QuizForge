import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import QuizTaker from '../components/QuizTaker';

const TakeQuiz = () => {
  const { shareId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/quiz/${shareId}`);
        
        if (response.ok) {
          const result = await response.json();
          setQuiz(result.quiz);
        } else {
          setError('Quiz not found or has been removed.');
        }
      } catch (error) {
        console.error('Error fetching quiz:', error);
        setError('Failed to load quiz. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };

    if (shareId) {
      fetchQuiz();
    } else {
      setError('Invalid quiz link.');
      setLoading(false);
    }
  }, [shareId]);

  const handleQuizComplete = (result) => {
    console.log('Quiz completed:', result);
    // TODO: Save result to backend
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading quiz...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="text-6xl mb-4">😞</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Quiz Not Found</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <a href="/" className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
          Go Home
        </a>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="text-6xl mb-4">🤔</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Quiz Not Found</h2>
        <p className="text-gray-600 mb-4">The quiz you're looking for doesn't exist or has been removed.</p>
        <a href="/" className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
          Go Home
        </a>
      </div>
    );
  }

  return <QuizTaker quiz={quiz} onComplete={handleQuizComplete} />;
};

export default TakeQuiz;