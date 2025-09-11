import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CreateQuiz = ({ user }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('text');
  const [textContent, setTextContent] = useState('');
  const [topic, setTopic] = useState('');
  const [file, setFile] = useState(null);
  const [quizTitle, setQuizTitle] = useState('');
  const [questionCount, setQuestionCount] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) {
      setFile(uploadedFile);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    
    try {
      let response;
      const baseUrl = 'http://localhost:3000/api/quiz/generate';
      
      if (activeTab === 'text') {
        response = await fetch(`${baseUrl}/text`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: quizTitle,
            content: textContent,
            questionCount: questionCount
          })
        });
      } else if (activeTab === 'topic') {
        response = await fetch(`${baseUrl}/topic`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: quizTitle,
            topic: topic,
            questionCount: questionCount
          })
        });
      } else if (activeTab === 'file' && file) {
        const formData = new FormData();
        formData.append('title', quizTitle);
        formData.append('questionCount', questionCount);
        formData.append('file', file);
        
        response = await fetch(`${baseUrl}/file`, {
          method: 'POST',
          body: formData
        });
      }

      if (response.ok) {
        const result = await response.json();
        
        // Show success message and redirect to quiz
        const confirmTakeQuiz = window.confirm(
          `Quiz "${result.quiz.title}" generated successfully! Would you like to take it now?`
        );
        
        if (confirmTakeQuiz) {
          navigate(`/quiz/${result.quiz.shareId}`);
        } else {
          // Reset form
          setQuizTitle('');
          setTextContent('');
          setTopic('');
          setFile(null);
        }
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
      
    } catch (error) {
      console.error('Error generating quiz:', error);
      alert('Failed to generate quiz. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Create New Quiz 🔥</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        {/* Quiz Settings */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4">Quiz Settings</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quiz Title
              </label>
              <input
                type="text"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                placeholder="Enter quiz title..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of Questions
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
                <option value={20}>20 Questions</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content Input Tabs */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4">Content Source</h2>
          
          {/* Tab Navigation */}
          <div className="flex border-b mb-4">
            <button
              onClick={() => setActiveTab('text')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'text'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📝 Paste Text
            </button>
            <button
              onClick={() => setActiveTab('file')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'file'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📄 Upload File
            </button>
            <button
              onClick={() => setActiveTab('topic')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'topic'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              💡 Enter Topic
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'text' && (
            <div>
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Paste your text content here..."
                rows={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {activeTab === 'file' && (
            <div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="text-4xl mb-4">📁</div>
                  <p className="text-lg font-medium text-gray-700 mb-2">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-sm text-gray-500">
                    Supports PDF, DOCX, TXT files
                  </p>
                </label>
                {file && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                    <p className="text-green-700">✅ {file.name}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'topic' && (
            <div>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter a topic (e.g., 'JavaScript Arrays', 'World War 2', 'Photosynthesis')"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-sm text-gray-500 mt-2">
                Our AI will generate questions based on general knowledge about this topic.
              </p>
            </div>
          )}
        </div>

        {/* Generate Button */}
        <div className="text-center">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || (!textContent && !topic && !file) || !quizTitle}
            className="bg-blue-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {isGenerating ? (
              <span className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Generating Quiz...
              </span>
            ) : (
              '🔥 Generate Quiz'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateQuiz;