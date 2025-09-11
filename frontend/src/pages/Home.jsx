import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Welcome to QuizForge 🔥
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Generate AI-powered quizzes from any text, PDF, or topic. 
          Create engaging MCQs with explanations and share them with others.
        </p>
        
        <div className="flex justify-center space-x-4 mb-12">
          <Link
            to="/login"
            className="bg-blue-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-600 transition"
          >
            Get Started
          </Link>
          <Link
            to="/create"
            className="bg-gray-200 text-gray-800 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-300 transition"
          >
            Try Demo
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-4">📄</div>
            <h3 className="text-xl font-semibold mb-2">Upload Content</h3>
            <p className="text-gray-600">
              Upload PDFs, paste text, or enter topics to generate quizzes
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold mb-2">AI Generation</h3>
            <p className="text-gray-600">
              Our AI creates engaging MCQs with detailed explanations
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-4">🔗</div>
            <h3 className="text-xl font-semibold mb-2">Share & Track</h3>
            <p className="text-gray-600">
              Share quizzes with unique links and track results
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;