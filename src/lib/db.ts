import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'db.json');

export interface Document {
  id: string;
  name: string;
  size: number;
  text: string;
  chunks?: { text: string; pageNumber: number; embedding: number[] }[];
  summary?: string;
  studyCards?: { front: string; back: string }[];
  keyConcepts?: { concept: string; explanation: string }[];
  createdAt: string;
}

export interface Question {
  id: string;
  question: string;
  options?: string[];
  answer: string;
  type: 'mcq' | 'true-false' | 'short';
  explanation: string;
}

export interface Quiz {
  id: string;
  documentId: string;
  documentName: string;
  title: string;
  questions: Question[];
  createdAt: string;
}

export interface QuizResult {
  id: string;
  quizId: string;
  documentId: string;
  documentName: string;
  score: number;
  totalQuestions: number;
  durationSeconds: number;
  createdAt: string;
}

export interface Progress {
  studyStreak: number;
  lastStudyDate: string | null;
  totalStudyTimeMinutes: number;
  totalQuizzesTaken: number;
  averageScore: number;
}

export interface Recommendation {
  id: string;
  topic: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  documentId: string;
  documentName: string;
  status: 'pending' | 'reviewed';
}

export interface DatabaseSchema {
  documents: Document[];
  quizzes: Quiz[];
  results: QuizResult[];
  progress: Progress;
  recommendations: Recommendation[];
}

const initialDb: DatabaseSchema = {
  documents: [],
  quizzes: [],
  results: [],
  progress: {
    studyStreak: 0,
    lastStudyDate: null,
    totalStudyTimeMinutes: 0,
    totalQuizzesTaken: 0,
    averageScore: 0
  },
  recommendations: []
};

// Check and initialize DB
function initDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf8');
      return initialDb;
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error initializing/reading local DB:', error);
    return initialDb;
  }
}

export async function getDb(): Promise<DatabaseSchema> {
  return initDb();
}

export async function saveDb(data: DatabaseSchema): Promise<void> {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing to local DB:', error);
  }
}

// Documents
export async function getDocuments(): Promise<Document[]> {
  const db = await getDb();
  return db.documents;
}

export async function getDocument(id: string): Promise<Document | undefined> {
  const db = await getDb();
  return db.documents.find(doc => doc.id === id);
}

export async function saveDocument(doc: Document): Promise<void> {
  const db = await getDb();
  const index = db.documents.findIndex(d => d.id === doc.id);
  if (index >= 0) {
    db.documents[index] = doc;
  } else {
    db.documents.push(doc);
  }
  await saveDb(db);
}

export async function deleteDocument(id: string): Promise<void> {
  const db = await getDb();
  db.documents = db.documents.filter(doc => doc.id !== id);
  db.quizzes = db.quizzes.filter(q => q.documentId !== id);
  db.results = db.results.filter(r => r.documentId !== id);
  db.recommendations = db.recommendations.filter(rec => rec.documentId !== id);
  await saveDb(db);
}

// Quizzes
export async function getQuizzes(): Promise<Quiz[]> {
  const db = await getDb();
  return db.quizzes;
}

export async function getQuiz(id: string): Promise<Quiz | undefined> {
  const db = await getDb();
  return db.quizzes.find(q => q.id === id);
}

export async function saveQuiz(quiz: Quiz): Promise<void> {
  const db = await getDb();
  const index = db.quizzes.findIndex(q => q.id === quiz.id);
  if (index >= 0) {
    db.quizzes[index] = quiz;
  } else {
    db.quizzes.push(quiz);
  }
  await saveDb(db);
}

// Quiz Results
export async function getResults(): Promise<QuizResult[]> {
  const db = await getDb();
  return db.results;
}

export async function saveResult(result: QuizResult): Promise<void> {
  const db = await getDb();
  db.results.push(result);
  
  // Update progress stats
  const progress = db.progress;
  progress.totalQuizzesTaken += 1;
  
  // Recalculate average score
  const totalScore = db.results.reduce((sum, r) => sum + (r.score / r.totalQuestions) * 100, 0);
  progress.averageScore = Math.round(totalScore / db.results.length);
  
  // Update Study Streak & date
  const todayStr = new Date().toISOString().split('T')[0];
  if (progress.lastStudyDate) {
    const lastDate = new Date(progress.lastStudyDate);
    const today = new Date(todayStr);
    const diffTime = Math.abs(today.getTime() - lastDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      progress.studyStreak += 1;
    } else if (diffDays > 1) {
      progress.studyStreak = 1;
    }
  } else {
    progress.studyStreak = 1;
  }
  progress.lastStudyDate = todayStr;
  
  // Mock adding 5 minutes study time for taking a quiz
  progress.totalStudyTimeMinutes += 5;

  await saveDb(db);
}

// Progress
export async function getProgress(): Promise<Progress> {
  const db = await getDb();
  return db.progress;
}

export async function updateProgressTime(minutes: number): Promise<Progress> {
  const db = await getDb();
  db.progress.totalStudyTimeMinutes += minutes;
  
  const todayStr = new Date().toISOString().split('T')[0];
  if (db.progress.lastStudyDate !== todayStr) {
    if (db.progress.lastStudyDate) {
      const lastDate = new Date(db.progress.lastStudyDate);
      const today = new Date(todayStr);
      const diffTime = Math.abs(today.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        db.progress.studyStreak += 1;
      } else if (diffDays > 1) {
        db.progress.studyStreak = 1;
      }
    } else {
      db.progress.studyStreak = 1;
    }
    db.progress.lastStudyDate = todayStr;
  }
  
  await saveDb(db);
  return db.progress;
}

// Recommendations
export async function getRecommendations(): Promise<Recommendation[]> {
  const db = await getDb();
  return db.recommendations;
}

export async function saveRecommendations(recs: Recommendation[]): Promise<void> {
  const db = await getDb();
  // Filter out duplicates and add
  recs.forEach(rec => {
    const exists = db.recommendations.some(r => r.topic === rec.topic && r.documentId === rec.documentId);
    if (!exists) {
      db.recommendations.push(rec);
    }
  });
  await saveDb(db);
}

export async function updateRecommendationStatus(id: string, status: 'pending' | 'reviewed'): Promise<void> {
  const db = await getDb();
  const index = db.recommendations.findIndex(r => r.id === id);
  if (index >= 0) {
    db.recommendations[index].status = status;
    await saveDb(db);
  }
}
