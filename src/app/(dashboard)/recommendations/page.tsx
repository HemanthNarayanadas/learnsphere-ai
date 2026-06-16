'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  RotateCcw
} from 'lucide-react';

interface RecommendationData {
  id: string;
  topic: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  documentId: string;
  documentName: string;
  status: 'pending' | 'reviewed';
}

export default function Recommendations() {
  const [recs, setRecs] = useState<RecommendationData[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch list
  const fetchRecs = async () => {
    try {
      const res = await fetch('/api/recommendations');
      if (res.ok) {
        setRecs(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecs();
  }, []);

  // Update Status
  const handleToggleStatus = async (id: string, currentStatus: 'pending' | 'reviewed') => {
    const newStatus = currentStatus === 'pending' ? 'reviewed' : 'pending';
    
    // Optimistic update
    setRecs(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));

    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      });

      if (!res.ok) {
        throw new Error('Failed to update status');
      }
    } catch (error) {
      console.error(error);
      // Revert in case of error
      fetchRecs();
    }
  };

  const pendingRecs = recs.filter(r => r.status === 'pending');
  const reviewedRecs = recs.filter(r => r.status === 'reviewed');

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-brand-indigo/30 border-t-brand-indigo animate-spin" />
          <p className="text-gray-400 text-sm font-medium">Assembling custom study schedules...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">AI Study recommendations</h2>
        <p className="text-gray-400 mt-1">Adaptive revisions generated dynamically based on your practice test performance and reading gaps.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Pending Actions (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-purple" />
              Active Revision Lists
            </h3>
            <span className="text-xs text-gray-500 font-semibold">{pendingRecs.length} pending items</span>
          </div>

          {pendingRecs.length === 0 ? (
            <div className="p-16 rounded-2xl glass-panel border border-white/5 text-center text-gray-500 flex flex-col items-center justify-center gap-4">
              <BookmarkCheck className="w-12 h-12 text-emerald-500 animate-pulse" />
              <div>
                <h4 className="font-bold text-white text-lg">Your Revision Planner is Clear!</h4>
                <p className="text-xs max-w-sm mt-1 mx-auto leading-relaxed">
                  Excellent work. There are no pending high-priority topics to revise. Take more quizzes from the library to test your knowledge limits!
                </p>
              </div>
              <Link 
                href="/quiz"
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-indigo/10 text-brand-indigo border border-brand-indigo/25 hover:bg-brand-indigo/20 transition-all flex items-center gap-1.5"
              >
                Go to Quiz Engine
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRecs.map((rec) => {
                const isHigh = rec.priority === 'high';
                return (
                  <div 
                    key={rec.id} 
                    className={`
                      p-5 rounded-2xl glass-panel border hover:border-brand-purple/25 transition-all flex flex-col md:flex-row md:items-center justify-between gap-5
                      ${isHigh ? 'border-red-500/10' : 'border-white/5'}
                    `}
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border uppercase tracking-wider
                          ${isHigh 
                            ? 'text-red-400 bg-red-400/10 border-red-400/20' 
                            : 'text-orange-400 bg-orange-400/10 border-orange-400/20'}
                        `}>
                          {rec.priority} Priority
                        </span>
                        <span className="text-[10px] text-gray-500">Document: {rec.documentName}</span>
                      </div>

                      <h4 className="font-extrabold text-sm text-white">{rec.topic}</h4>
                      <p className="text-xs text-gray-400 leading-relaxed max-w-2xl">{rec.reason}</p>
                    </div>

                    <div className="flex md:flex-col gap-2 shrink-0 self-start md:self-auto w-full md:w-auto">
                      <Link 
                        href="/chat"
                        className="flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold bg-brand-purple text-white hover:scale-102 hover:shadow-md hover:shadow-brand-purple/15 transition-all flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        AI Chat
                      </Link>
                      <button
                        onClick={() => handleToggleStatus(rec.id, 'pending')}
                        className="flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 hover:bg-white/10 text-emerald-400 hover:text-emerald-300 transition-all flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Done
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Completed logs (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <h3 className="font-bold text-lg text-white flex items-center gap-2">
            <BookmarkCheck className="w-5 h-5 text-emerald-500" />
            Reviewed History
          </h3>

          <div className="p-6 rounded-2xl glass-panel space-y-4">
            {reviewedRecs.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                <Clock className="w-8 h-8 mx-auto text-gray-700 mb-2" />
                <p className="text-xs">No topics marked as reviewed yet.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {reviewedRecs.map((rec) => (
                  <div key={rec.id} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between gap-3 text-left">
                    <div className="overflow-hidden">
                      <h4 className="font-bold text-xs text-gray-400 line-through truncate">{rec.topic}</h4>
                      <span className="text-[9px] text-emerald-500 font-semibold block mt-0.5">Reviewed successfully</span>
                    </div>
                    <button
                      onClick={() => handleToggleStatus(rec.id, 'reviewed')}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-colors shrink-0"
                      title="Mark as Pending"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
