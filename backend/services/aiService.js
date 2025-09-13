const { GoogleGenerativeAI } = require('@google/generative-ai');

class AIService {
  constructor() {
    this.genAI = null;
    this.model = null;
    this.initializeAI();
  }

  initializeAI() {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      console.warn('⚠️  GEMINI_API_KEY not found. Using mock AI responses.');
      return;
    }

    try {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-pro-vision-latest" });
      console.log('✅ Gemini AI initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize Gemini AI:', error);
    }
  }

  async generateQuizQuestions(input, questionCount = 5, topic = null) {
    if (!this.model) {
      return this.getMockQuestions(questionCount, topic || 'General Knowledge');
    }

    try {
      let result;
      
      // Check if input is a file or text content
      if (input && input.buffer) {
        // It's a file - prepare it for Gemini Vision
        const parts = [
          {
            inlineData: {
              mimeType: input.mimetype,
              data: input.buffer.toString('base64')
            }
          },
          {
            text: this.buildPrompt("", questionCount, topic || input.originalname)
          }
        ];
        
        console.log('🔍 Sending file to Gemini:', input.originalname);
        result = await this.model.generateContent(parts);
          }
        }, {
          text: this.buildPrompt("", questionCount, topic || input.originalname)
        }];
        
        console.log('🔍 Sending file to Gemini:', input.originalname);
        const result = await this.model.generateContent(parts);
        console.log('✅ Received response from Gemini');
        
        const response = await result.response;
        const text = response.text();
        console.log('📝 Raw response:', text);
      
      const parsed = this.parseAIResponse(text);
      console.log('🎯 Parsed response:', JSON.stringify(parsed, null, 2));
      
      return parsed;
    } catch (error) {
      console.error('❌ Error generating quiz with AI:', error);
      console.error('Error details:', error.message);
      console.error('Stack trace:', error.stack);
      return this.getMockQuestions(questionCount, topic || 'General Knowledge');
    }
  }

  buildPrompt(content, questionCount, topic) {
    const basePrompt = `
You are an expert quiz generator. Generate ${questionCount} challenging but clear multiple choice questions about ${topic || 'the following content'}. The questions should be specific and technical, not generic.

${topic ? `Topic: ${topic}\nGenerate questions about key concepts, technical details, practical applications, and real-world usage of ${topic}.` : ''}

Content:
${content}

Requirements:
1. Each question must have exactly 4 specific, detailed options - no generic "Option A" style answers
2. Only one option should be correct
3. Include a detailed technical explanation for why the correct answer is right and others are wrong
4. Questions should test deep understanding and practical knowledge
5. Use real technical terms and concepts in both questions and answers

Example of expected quality:
Question: "What is the primary advantage of using WebSocket in a Model Context Protocol (MCP) server?"
Options: [
  "Reduced latency through persistent bi-directional connections",
  "Simpler implementation compared to REST APIs",
  "Automatic data compression",
  "Better browser compatibility"
]
Explanation: "WebSocket provides persistent bi-directional connections, which is crucial for MCP servers as it enables real-time updates and reduces overhead compared to HTTP polling. While the other options have merits, the primary advantage is the low-latency bi-directional communication that's essential for model context synchronization."

Format your response as a JSON array with this exact structure:
[
  {
    "question": "Your question here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": 0,
    "explanation": "Explanation for why this answer is correct."
  }
]

Important: Return ONLY the JSON array, no additional text or formatting.
`;

    return basePrompt;
  }

  parseAIResponse(text) {
    try {
      // Clean the response - remove any markdown formatting or extra text
      let cleanText = text.trim();
      
      // Remove markdown code blocks if present
      cleanText = cleanText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      
      // Find JSON array in the response
      const jsonMatch = cleanText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        cleanText = jsonMatch[0];
      }
      
      const questions = JSON.parse(cleanText);
      
      // Validate the structure
      if (!Array.isArray(questions)) {
        throw new Error('Response is not an array');
      }
      
      return questions.map((q, index) => {
        if (!q.question || !Array.isArray(q.options) || q.options.length !== 4 || 
            typeof q.answer !== 'number' || !q.explanation) {
          throw new Error(`Invalid question structure at index ${index}`);
        }
        
        return {
          question: q.question,
          options: q.options,
          answer: q.answer,
          explanation: q.explanation
        };
      });
      
    } catch (error) {
      console.error('Error parsing AI response:', error);
      console.log('Raw AI response:', text);
      
      // Fallback to mock questions
      return this.getMockQuestions(5, 'AI Generated Content');
    }
  }

  getMockQuestions(count, topic) {
    const mockQuestions = [
      {
        question: `What is a key concept related to ${topic}?`,
        options: ["Concept A", "Concept B", "Concept C", "Concept D"],
        answer: 1,
        explanation: `This is a mock explanation about ${topic}. In a real implementation, this would be generated by AI based on the actual content.`
      },
      {
        question: `Which statement is most accurate about ${topic}?`,
        options: ["Statement 1", "Statement 2", "Statement 3", "Statement 4"],
        answer: 2,
        explanation: `This mock question tests understanding of ${topic}. The AI would generate relevant questions based on the provided content.`
      },
      {
        question: `What is the primary importance of ${topic}?`,
        options: ["Importance A", "Importance B", "Importance C", "Importance D"],
        answer: 0,
        explanation: `This explanation would detail why this aspect of ${topic} is most important, based on the content analysis.`
      },
      {
        question: `How does ${topic} relate to other concepts?`,
        options: ["Relation 1", "Relation 2", "Relation 3", "Relation 4"],
        answer: 3,
        explanation: `This would explain the relationships and connections within ${topic} based on the provided material.`
      },
      {
        question: `What is a practical application of ${topic}?`,
        options: ["Application A", "Application B", "Application C", "Application D"],
        answer: 1,
        explanation: `This explanation would describe real-world applications and uses of ${topic} concepts.`
      }
    ];

    return mockQuestions.slice(0, count);
  }
}

module.exports = new AIService();