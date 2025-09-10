Nice! ✅ Before coding, having a **project document (README.md)** is the best way to stay organized.

For the **name**, here are some cool suggestions:

* **QuizForge** → “Forge your quizzes from any content” 🔥
* **Questify** → Learning as a quest 🏹
* **BrainSpark** → Spark your brain with quizzes ⚡
* **MCQGenie** → Genie that generates quizzes 🧞
* **Learnify** → Makes learning simple 📘

👉 I’d suggest **QuizForge** (sounds professional + techy).

---

Here’s your **README.md (project document draft):**

```markdown
# QuizForge 🔥  
An AI-powered Quiz App that generates **MCQs with explanations** from any text, PDF, or topic.  
Users can take quizzes, share them with others, and track results — all powered by **Firebase Auth + Firestore** and **AI generation**.

---

## 🚀 Features
- **AI Quiz Generation**
  - Upload a PDF/DOCX
  - Paste custom text
  - Enter a topic keyword
  - AI generates MCQs with 4 options + explanations

- **Authentication**
  - Firebase Auth (Email/Password + Google Sign-in)

- **Quiz Experience**
  - Clean MCQ test format (radio buttons, progress bar, timer optional)
  - Detailed explanations after each question
  - Final score and review page

- **Sharing**
  - Generate a unique shareable link for each quiz
  - Others can attempt your quiz without regenerating

- **Results & History**
  - Save quiz attempts and scores
  - Review past quizzes created and attempted

---

## 🏗 Tech Stack
### Frontend
- React (Vite)
- Tailwind CSS
- Firebase Auth + Firestore SDK

### Backend
- Node.js + Express
- File Parsing: `pdf-parse`, `mammoth`
- AI: Gemini API (or OpenAI)

### Database
- Firebase Firestore (NoSQL)
  - `users`
  - `quizzes`
  - `results`

---

## 📂 Firestore Structure
```

users/
uid/
name, email, createdAt

quizzes/
quizId/
title
createdBy (uid)
shareId
questions: \[
{ question, options, answer, explanation }
]
createdAt

results/
resultId/
quizId
userId
score
answers
attemptedAt

````

---

## ⚡ How It Works
1. User logs in via Firebase.
2. Uploads file / pastes text / enters topic.
3. Backend extracts content and asks AI to generate MCQs.
4. Quiz is saved in Firestore with a unique `shareId`.
5. User (or others via link) attempt the quiz.
6. Results stored in Firestore.

---

## 🔑 Setup & Installation
1. Clone repo:
   ```bash
   git clone https://github.com/atharvabaodhankar/quizforge.git
   cd quizforge
````

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure Firebase:

   * Create Firebase project
   * Enable Auth + Firestore
   * Add Firebase config to `.env`

4. Configure AI API:

   * Add Gemini/OpenAI API key in `.env`

5. Run app:

   ```bash
   npm run dev
   ```

---

## 🎯 Future Enhancements

* Timed quizzes
* Leaderboard system
* Export quizzes to PDF
* Support for more file formats
* Offline quiz mode

---

