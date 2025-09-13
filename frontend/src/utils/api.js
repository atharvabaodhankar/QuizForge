const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = {
  // Quiz endpoints
  generateQuizFromText: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/quiz/generate/text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  generateQuizFromTopic: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/quiz/generate/topic`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  generateQuizFromFile: async (file, title, questionCount) => {
    try {
      // Read file content
      const content = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const text = e.target.result;
            // Try to extract text content from potential HTML files
            const doc = new DOMParser().parseFromString(text, 'text/html');
            // Get text from body or fall back to original content
            resolve(doc.body ? doc.body.textContent || text : text);
          } catch (error) {
            resolve(e.target.result); // Fall back to raw content
          }
        };
        reader.onerror = (e) => reject(new Error('Failed to read file'));
        reader.readAsText(file);
      });

      const response = await fetch(`${API_BASE_URL}/api/quiz/generate/file`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          questionCount,
          content: content.trim()
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
      }

      return response.json();
    } catch (error) {
      throw new Error(`Failed to generate quiz: ${error.message}`);
    }
  },
      body: JSON.stringify({
        title,
        questionCount,
        content
      })
    });
    return response.json();
  },

  getQuizByShareId: async (shareId) => {
    const response = await fetch(`${API_BASE_URL}/api/quiz/${shareId}`);
    return response.json();
  }
};

export default api;