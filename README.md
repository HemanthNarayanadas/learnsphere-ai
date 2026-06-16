# LearnSphere AI - Personalized AI-Powered Study Assistant

> **Hackathon Submission Theme**: Personalized Education – AI-Powered Learning and Teaching

LearnSphere AI is an interactive AI-powered learning environment designed to simplify exam preparation. It allows students to upload learning materials (PDFs) and perform semantic searches, chat with documents using RAG (with exact page-level citations), generate summaries, key concepts sheets, and flashcards, take customizable practice tests, and receive adaptive revision recommendations based on their performance.

---

## 🌟 Features & Feature Walkthrough

### 1. Interactive Study Console (Dashboard)
- **Streaks & Analytics**: Displays study streaks, quizzes completed, average quiz scores, and active study time.
- **Engagement Graph**: A beautiful area chart (Recharts) mapping study accumulation over time.
- **Urgent Focus Alerts**: Highlights topics the AI recommends for immediate review.
- **Recent Library Grid**: Quick access shortcuts to launch chats or tests on recently uploaded materials.

### 2. Study Library
- **Drag-and-Drop Uploader**: Upload lecture notes, books, and study guides.
- **Client-Side PDF parsing**: Leverages `pdf.js` inside the user's browser, enabling instant, server-timeout-free text extraction and support for large materials.
- **AI Summary Suite**: Generates structured summaries (2-3 paragraphs), key concepts definition grids, and interactive 3D-flipping flashcards for active recall.

### 3. AI Chat Room (RAG)
- **Context-Grounded Conversing**: Gemini model answers questions strictly grounded in the document context.
- **Interactive Citations**: AI statements link to sources (e.g. `Ref: Page 4`). Clicking a link highlights the referenced textbook passage in the split reader panel.

### 4. Practice Quiz Engine
- **Custom Assessments**: Configure question counts and formats (MCQs, True/False, and short-answers).
- **Gamified Feedback**: Slide question cards, get immediate red/green grading with explanations, and celebrate high scores with confetti bursts.
- **Adaptive Recommendations Trigger**: Low scores proactively generate recommendations to revise weak areas.

### 5. AI Recommendations Planner
- **Personalized Revision Checklist**: Organizes revision recommendations by priority (high, medium, low) with direct shortcuts to consult the tutor.
- **Status Archiving**: Marks revised items as completed to declutter the study workspace.

---

## 📐 Technical Architecture & AI Workflow

LearnSphere AI runs entirely serverless and features client-side optimization to prevent server-side runtime timeouts:

```mermaid
graph TD
    A[Client UI - Next.js] -->|PDF File| B[pdf.js Local Worker]
    B -->|Page-Segmented Text| C[API - /api/upload]
    C -->|Chunking & Embedding| D[lib/vectorStore.ts]
    D -->|Embeddings| E[Gemini API - text-embedding-004]
    C -->|Save Document| F[lib/db.ts Adapter]
    F -->|Write Data| G[Local db.json / Supabase]
    
    A -->|User Messages| H[API - /api/chat RAG]
    H -->|Query Embeddings| D
    D -->|Cosine Similarity Match| F
    F -->|Return Top Segments| H
    H -->|Prompt with Context| I[Gemini API - gemini-2.5-flash]
    I -->|Answer & Citations| A
```

### Retrieval-Augmented Generation (RAG) Workflow
1. **Document Upload**: Browser extracts PDF text, injecting `[Page X]` markers.
2. **Text Chunking**: Server splits pages into 800-character segments with 150-character overlaps.
3. **Embeddings**: Gemini's `text-embedding-004` converts chunks into 768-dimension vector spaces.
4. **Similarity Search**: User questions are embedded; cosine similarity is calculated against chunks, and the top 4 segments are retrieved.
5. **Grounding & Chat**: Gemini `gemini-2.5-flash` answers using context and includes citations like `[Source 1, Page 3]`.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4.
- **Backend**: Next.js Serverless API Routes.
- **Data Visualizations**: Recharts.
- **AI Integration**: Google Generative AI SDK (Gemini API).
- **Database**: Extensible adapter supporting file-based persistence (`db.json`) for zero-config local running and PostgreSQL/Supabase.
- **PDF Extraction**: `pdfjs-dist` (client-side worker).

---

## 🚀 Getting Started (Local Setup)

### 1. Clone & Install
```bash
git clone <repository-url>
cd learnsphere-ai
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root directory:
```env
# Gemini API Key (Required for live AI generation. If missing, app runs in Mock Mode)
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser to run the application.

---

## 🔮 Future Enhancements (Roadmap)
- [ ] **Multi-Language Support**: Let students read, chat, and test in their native languages.
- [ ] **Voice Tutoring**: Real-time conversational audio tutor using Gemini Live API.
- [ ] **LMS Integrations**: Support importing assignments directly from Google Classroom or Canvas.
- [ ] **Collaborative Classrooms**: Allow students to share study libraries and compete in multiplayer quiz leaderboards.
- [ ] **AI-Generated Study Plans**: Generate full, multi-week study calendars leading up to exam dates.
