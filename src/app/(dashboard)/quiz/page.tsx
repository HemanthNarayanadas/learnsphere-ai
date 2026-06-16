'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  GraduationCap, 
  Settings, 
  HelpCircle, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  Award,
  BookOpen,
  ArrowRight,
  HelpCircle as QuestionIcon
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface DocumentData {
  id: string;
  name: string;
}

interface Question {
  id: string;
  question: string;
  options?: string[];
  answer: string;
  type: 'mcq' | 'true-false' | 'short';
  explanation: string;
}

interface Quiz {
  id: string;
  title: string;
  questions: Question[];
}

export default function QuizPage() {
  const [docs, setDocs] = useState<DocumentData[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  
  // Configuration states
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [types, setTypes] = useState<string[]>(['mcq', 'true-false', 'short']);
  
  // App States
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  
  // Active test states
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [shortAnswerInput, setShortAnswerInput] = useState<string>('');
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  
  // Timer interval ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch docs list
  useEffect(() => {
    async function loadDocs() {
      try {
        const res = await fetch('/api/documents');
        if (res.ok) {
          const data = await res.json();
          setDocs(data);
          if (data.length > 0) {
            setSelectedDocId(data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load documents:', err);
      }
    }
    loadDocs();
  }, []);

  // Timer effect
  useEffect(() => {
    if (quiz && !quizFinished) {
      setDurationSeconds(0);
      timerRef.current = setInterval(() => {
        setDurationSeconds(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quiz, quizFinished]);

  const handleCheckboxChange = (type: string) => {
    setTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type) 
        : [...prev, type]
    );
  };

  // Generate Quiz Trigger
  const handleGenerateQuiz = async () => {
    if (!selectedDocId || types.length === 0 || loading) return;
    setLoading(true);
    setQuiz(null);
    setCurrentQuestionIdx(0);
    setIsAnswerSubmitted(false);
    setSelectedAnswer('');
    setShortAnswerInput('');
    setScore(0);
    setQuizFinished(false);

    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentId: selectedDocId,
          count: questionCount,
          types
        })
      });

      if (res.ok) {
        const quizData = await res.json();
        setQuiz(quizData);
      } else {
        throw new Error('Failed to generate quiz');
      }
    } catch (error) {
      console.error(error);
      alert('Error generating quiz. Verify your API Key and document text availability.');
    } finally {
      setLoading(false);
    }
  };

  // Submit Active Question Answer
  const handleSubmitAnswer = () => {
    if (!quiz || isAnswerSubmitted) return;
    
    const currentQuestion = quiz.questions[currentQuestionIdx];
    let isCorrect = false;

    if (currentQuestion.type === 'short') {
      const cleanUser = shortAnswerInput.trim().toLowerCase();
      const cleanCorrect = currentQuestion.answer.trim().toLowerCase();
      isCorrect = cleanUser === cleanCorrect || cleanCorrect.includes(cleanUser) && cleanUser.length > 1;
    } else {
      isCorrect = selectedAnswer === currentQuestion.answer;
    }

    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    setIsAnswerSubmitted(true);
  };

  // Next Question Handler
  const handleNextQuestion = () => {
    if (!quiz) return;

    if (currentQuestionIdx < quiz.questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedAnswer('');
      setShortAnswerInput('');
      setIsAnswerSubmitted(false);
    } else {
      handleFinishQuiz();
    }
  };

  // Finish Quiz and Post Result
  const handleFinishQuiz = async () => {
    setQuizFinished(true);
    if (timerRef.current) clearInterval(timerRef.current);

    if (!quiz) return;

    // Trigger confetti if score >= 80%
    const scorePercentage = (score / quiz.questions.length) * 100;
    if (scorePercentage >= 80) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    // Post results to backend
    try {
      await fetch('/api/quiz/result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId: quiz.id,
          score,
          totalQuestions: quiz.questions.length,
          durationSeconds
        })
      });
    } catch (err) {
      console.error('Failed to log quiz result:', err);
    }
  };

  // Format time
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Practice Quizzes</h2>
        <p className="text-gray-400 mt-1">Challenge your comprehension. Generate custom quizzes from lectures and books, and track progress.</p>
      </div>

      {!quiz ? (
        // Quiz Configuration Screen
        <div className="max-w-2xl mx-auto p-8 rounded-2xl glass-panel border border-white/5 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center text-brand-purple">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Quiz Customizer</h3>
              <p className="text-xs text-gray-500">Configure quiz constraints before generating.</p>
            </div>
          </div>

          {/* Select Doc */}
          <div className="flex flex-col gap-2">
            <label htmlFor="quiz-doc" className="text-xs font-semibold text-gray-400 uppercase">1. Choose Study Material</label>
            <select
              id="quiz-doc"
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
              className="px-4 py-3 rounded-xl text-sm bg-gray-900 border border-white/10 text-white focus:outline-none focus:border-brand-purple transition-all w-full"
            >
              {docs.length === 0 ? (
                <option value="">No PDFs Uploaded (Go to Library first)</option>
              ) : (
                docs.map(doc => (
                  <option key={doc.id} value={doc.id}>{doc.name}</option>
                ))
              )}
            </select>
          </div>

          {/* Question Count */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-400 uppercase">2. Question Count</label>
            <div className="flex gap-3">
              {[5, 10, 15].map((cnt) => (
                <button
                  key={cnt}
                  onClick={() => setQuestionCount(cnt)}
                  className={`
                    flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all
                    ${questionCount === cnt 
                      ? 'bg-brand-purple text-white border-brand-purple' 
                      : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/[0.08]'
                    }
                  `}
                >
                  {cnt} Questions
                </button>
              ))}
            </div>
          </div>

          {/* Question Types */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-400 uppercase">3. Question Formats</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'mcq', label: 'Multiple Choice (MCQ)' },
                { id: 'true-false', label: 'True / False' },
                { id: 'short', label: 'Short Answer' }
              ].map((t) => (
                <label 
                  key={t.id}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all text-xs font-semibold
                    ${types.includes(t.id) 
                      ? 'bg-brand-indigo/15 border-brand-indigo/35 text-white' 
                      : 'bg-white/5 border-white/5 text-gray-400 hover:text-white'
                    }
                  `}
                >
                  <input
                    type="checkbox"
                    checked={types.includes(t.id)}
                    onChange={() => handleCheckboxChange(t.id)}
                    className="rounded text-brand-purple focus:ring-0 border-white/10"
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Generate CTA */}
          <button
            onClick={handleGenerateQuiz}
            disabled={docs.length === 0 || types.length === 0 || loading}
            className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-brand-indigo to-brand-purple text-white shadow-lg shadow-brand-indigo/20 hover:shadow-brand-indigo/35 disabled:opacity-50 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing text & compiling quiz...
              </>
            ) : (
              <>
                <GraduationCap className="w-5 h-5" />
                Generate Quiz
              </>
            )}
          </button>
        </div>
      ) : quizFinished ? (
        // Quiz Finished Screen
        <div className="max-w-xl mx-auto p-8 rounded-2xl glass-panel border border-white/5 text-center space-y-6 animate-slide-up">
          <div className="w-16 h-16 rounded-full bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center text-brand-purple mx-auto animate-glow">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-2xl font-extrabold text-white">Quiz Complete!</h3>
            <p className="text-xs text-gray-400 mt-1">Title: {quiz.title}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-gray-500 uppercase font-semibold">Your Score</span>
              <h4 className="text-3xl font-extrabold text-white mt-1">
                {score} <span className="text-sm font-normal text-gray-400">/ {quiz.questions.length}</span>
              </h4>
              <span className="text-[10px] text-brand-purple font-bold block mt-1">
                {Math.round((score / quiz.questions.length) * 100)}% Accuracy
              </span>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-gray-500 uppercase font-semibold">Time Elapsed</span>
              <h4 className="text-3xl font-extrabold text-white mt-1">{formatTime(durationSeconds)}</h4>
              <span className="text-[10px] text-gray-400 block mt-1">
                Avg: {Math.round(durationSeconds / quiz.questions.length)}s per question
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleGenerateQuiz}
              className="flex-1 py-3.5 rounded-xl font-bold bg-brand-indigo/15 text-brand-indigo hover:bg-brand-indigo/25 border border-brand-indigo/30 transition-all text-xs"
            >
              Retake Quiz
            </button>
            <Link
              href="/dashboard"
              className="flex-1 py-3.5 rounded-xl font-bold bg-gradient-to-r from-brand-indigo to-brand-purple text-white shadow-md transition-all text-xs flex items-center justify-center gap-1.5 hover:scale-[1.01]"
            >
              Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        // Active Quiz Question Interface
        <div className="max-w-2xl mx-auto p-6 md:p-8 rounded-2xl glass-panel border border-white/5 space-y-6">
          {/* Progress Bar & Timer */}
          <div className="flex items-center justify-between text-xs text-gray-400 shrink-0">
            <span>Question {currentQuestionIdx + 1} of {quiz.questions.length}</span>
            <div className="flex items-center gap-3">
              <span className="px-2 py-0.5 rounded bg-gray-900 border border-white/5">Active Score: {score}</span>
              <span>Time: {formatTime(durationSeconds)}</span>
            </div>
          </div>
          
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden shrink-0">
            <div 
              className="bg-gradient-to-r from-brand-indigo to-brand-purple h-full transition-all duration-300"
              style={{ width: `${((currentQuestionIdx + 1) / quiz.questions.length) * 100}%` }}
            />
          </div>

          {/* Question Text */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-indigo/10 border border-brand-indigo/20 flex items-center justify-center text-brand-indigo shrink-0">
                <QuestionIcon className="w-4.5 h-4.5" />
              </div>
              <h4 className="font-bold text-base text-white mt-0.5 leading-relaxed">
                {quiz.questions[currentQuestionIdx].question}
              </h4>
            </div>
            
            {/* Options selection based on type */}
            <div className="mt-6">
              {quiz.questions[currentQuestionIdx].type === 'short' ? (
                // Short Answer Input
                <input
                  type="text"
                  value={shortAnswerInput}
                  onChange={(e) => setShortAnswerInput(e.target.value)}
                  placeholder="Type your answer here..."
                  disabled={isAnswerSubmitted}
                  className="w-full px-4 py-3 text-xs glass-input focus:border-brand-purple disabled:opacity-50"
                />
              ) : (
                // MCQ / True-False Options
                <div className="flex flex-col gap-3">
                  {quiz.questions[currentQuestionIdx].options?.map((opt, idx) => {
                    const isSelected = selectedAnswer === opt;
                    const isCorrectAnswer = opt === quiz.questions[currentQuestionIdx].answer;
                    
                    let btnStyle = 'bg-white/5 border-white/5 text-gray-300 hover:border-white/10 hover:bg-white/[0.07]';
                    
                    if (isAnswerSubmitted) {
                      if (isCorrectAnswer) {
                        btnStyle = 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400';
                      } else if (isSelected) {
                        btnStyle = 'bg-red-500/10 border-red-500/35 text-red-400';
                      } else {
                        btnStyle = 'bg-white/5 border-white/5 text-gray-500 opacity-60';
                      }
                    } else if (isSelected) {
                      btnStyle = 'bg-brand-purple/10 border-brand-purple/35 text-white';
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedAnswer(opt)}
                        disabled={isAnswerSubmitted}
                        className={`
                          w-full px-4 py-3.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between
                          ${btnStyle}
                        `}
                      >
                        <span>{opt}</span>
                        {isAnswerSubmitted && isCorrectAnswer && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        {isAnswerSubmitted && isSelected && !isCorrectAnswer && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Feedback & Explanation Card */}
          {isAnswerSubmitted && (
            <div className="p-4 rounded-xl bg-white/5 border border-white/5 animate-slide-up space-y-2.5">
              <div className="flex items-center gap-2">
                {(() => {
                  const currentQuestion = quiz.questions[currentQuestionIdx];
                  let isCorrect = false;
                  if (currentQuestion.type === 'short') {
                    const cleanUser = shortAnswerInput.trim().toLowerCase();
                    const cleanCorrect = currentQuestion.answer.trim().toLowerCase();
                    isCorrect = cleanUser === cleanCorrect || cleanCorrect.includes(cleanUser);
                  } else {
                    isCorrect = selectedAnswer === currentQuestion.answer;
                  }
                  
                  return isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span className="text-xs font-bold text-emerald-400">Correct! Great Job.</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-red-400" />
                      <span className="text-xs font-bold text-red-400">
                        Incorrect. Correct answer: <span className="underline font-black">{currentQuestion.answer}</span>
                      </span>
                    </>
                  );
                })()}
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                <span className="font-bold text-white block mb-0.5">Explanation:</span>
                {quiz.questions[currentQuestionIdx].explanation}
              </p>
            </div>
          )}

          {/* Submit / Next button */}
          <div className="flex justify-end pt-4 border-t border-white/5">
            {!isAnswerSubmitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={
                  (quiz.questions[currentQuestionIdx].type === 'short' && !shortAnswerInput.trim()) ||
                  (quiz.questions[currentQuestionIdx].type !== 'short' && !selectedAnswer)
                }
                className="px-6 py-3 rounded-xl font-bold bg-brand-purple text-white hover:scale-102 hover:shadow-md hover:shadow-brand-purple/20 disabled:opacity-40 transition-all text-xs"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-6 py-3 rounded-xl font-bold bg-gradient-to-r from-brand-indigo to-brand-purple text-white hover:scale-102 hover:shadow-lg transition-all text-xs flex items-center gap-1"
              >
                {currentQuestionIdx < quiz.questions.length - 1 ? (
                  <>
                    Next Question
                    <ChevronRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Finish Test
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
// Add simple ref helper
import { useRef } from 'react';
