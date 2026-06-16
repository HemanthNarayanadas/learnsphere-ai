'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Flame, 
  GraduationCap, 
  Clock, 
  CheckCircle,
  FileText,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  BookOpen
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

interface ProgressData {
  studyStreak: number;
  lastStudyDate: string | null;
  totalStudyTimeMinutes: number;
  totalQuizzesTaken: number;
  averageScore: number;
}

interface DocumentData {
  id: string;
  name: string;
  size: number;
  createdAt: string;
}

interface RecommendationData {
  id: string;
  topic: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  documentId: string;
  documentName: string;
  status: 'pending' | 'reviewed';
}

export default function Dashboard() {
  const [progress, setProgress] = useState<ProgressData>({
    studyStreak: 0,
    lastStudyDate: null,
    totalStudyTimeMinutes: 0,
    totalQuizzesTaken: 0,
    averageScore: 0
  });
  const [docs, setDocs] = useState<DocumentData[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const fetchProgress = fetch('/api/progress')
          .then(res => res.ok ? res.json() : null)
          .then(data => { if (data) setProgress(data); })
          .catch(err => console.warn('Progress fetch failed/aborted:', err));

        const fetchDocs = fetch('/api/documents')
          .then(res => res.ok ? res.json() : null)
          .then(data => { if (data) setDocs(data); })
          .catch(err => console.warn('Docs fetch failed/aborted:', err));

        const fetchRecs = fetch('/api/recommendations')
          .then(res => res.ok ? res.json() : null)
          .then(data => { if (data) setRecommendations(data); })
          .catch(err => console.warn('Recommendations fetch failed/aborted:', err));

        await Promise.all([fetchProgress, fetchDocs, fetchRecs]);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const stats = [
    {
      name: 'Study Streak',
      value: `${progress.studyStreak} days`,
      icon: Flame,
      color: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
      desc: 'Consecutive study days'
    },
    {
      name: 'Quizzes Taken',
      value: progress.totalQuizzesTaken,
      icon: GraduationCap,
      color: 'text-brand-purple bg-brand-purple/10 border-brand-purple/20',
      desc: 'Assessments completed'
    },
    {
      name: 'Average Score',
      value: `${progress.averageScore}%`,
      icon: CheckCircle,
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      desc: 'Overall quiz accuracy'
    },
    {
      name: 'Study Time',
      value: `${progress.totalStudyTimeMinutes} mins`,
      icon: Clock,
      color: 'text-brand-cyan bg-brand-cyan/10 border-brand-cyan/20',
      desc: 'Active learning time'
    }
  ];

  // Mock chart data representing study minutes over the past 7 days
  const studyChartData = [
    { name: 'Mon', minutes: Math.max(0, progress.totalStudyTimeMinutes - 40) },
    { name: 'Tue', minutes: Math.max(0, Math.round(progress.totalStudyTimeMinutes * 0.3)) },
    { name: 'Wed', minutes: Math.max(0, Math.round(progress.totalStudyTimeMinutes * 0.5)) },
    { name: 'Thu', minutes: Math.max(0, Math.round(progress.totalStudyTimeMinutes * 0.4)) },
    { name: 'Fri', minutes: Math.max(0, Math.round(progress.totalStudyTimeMinutes * 0.7)) },
    { name: 'Sat', minutes: Math.max(0, Math.round(progress.totalStudyTimeMinutes * 0.2)) },
    { name: 'Sun', minutes: progress.totalStudyTimeMinutes }
  ];

  const pendingRecs = recommendations.filter(r => r.status === 'pending');

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-brand-indigo/30 border-t-brand-indigo animate-spin" />
          <p className="text-gray-400 text-sm font-medium">Assembling your study analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Study Console</h2>
          <p className="text-gray-400 mt-1">Welcome back. Let's see your learning progress and recommendations.</p>
        </div>
        <Link 
          href="/library"
          className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-brand-indigo to-brand-purple text-white shadow-lg shadow-brand-indigo/15 hover:shadow-brand-indigo/30 transition-all hover:scale-[1.02] flex items-center gap-2 self-start md:self-auto"
        >
          <BookOpen className="w-4 h-4" />
          Upload Materials
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="p-6 rounded-2xl glass-card flex items-start gap-4">
              <div className={`p-3.5 rounded-xl border ${stat.color} flex items-center justify-center`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-medium">{stat.name}</span>
                <h3 className="text-2xl font-bold text-white mt-1">{stat.value}</h3>
                <span className="text-[10px] text-gray-500 block mt-1">{stat.desc}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Chart + Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Card */}
        <div className="p-6 rounded-2xl glass-panel lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-purple" />
                Study Engagement Activity
              </h3>
              <p className="text-xs text-gray-500">Weekly accumulation of reading, chatting, and practice tests.</p>
            </div>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={studyChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMins" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="minutes" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorMins)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Study recommendations */}
        <div className="p-6 rounded-2xl glass-panel flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
              Focus Areas
            </h3>
            
            {pendingRecs.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                <p className="text-sm">No critical focus areas found!</p>
                <p className="text-xs mt-1">Complete quizzes to get personalized recommendations here.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                {pendingRecs.map((rec) => (
                  <div key={rec.id} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-brand-purple/20 transition-all">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-white truncate max-w-[170px]">{rec.topic}</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold border uppercase
                        ${rec.priority === 'high' 
                          ? 'text-red-400 bg-red-400/10 border-red-400/20' 
                          : 'text-orange-400 bg-orange-400/10 border-orange-400/20'}
                      `}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 leading-snug">{rec.reason}</p>
                    <Link 
                      href="/chat"
                      className="text-[10px] text-brand-purple font-semibold flex items-center gap-1 mt-2.5 hover:underline"
                    >
                      Open Chat Assistant <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <Link
            href="/recommendations"
            className="w-full py-2.5 rounded-xl border border-white/5 hover:bg-white/5 text-gray-300 hover:text-white transition-all text-xs font-semibold text-center mt-4 block"
          >
            Manage Study Schedule
          </Link>
        </div>
      </div>

      {/* Bottom Row: Recent Study Materials */}
      <div className="p-6 rounded-2xl glass-panel">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-indigo" />
              Recent Study Library
            </h3>
            <p className="text-xs text-gray-500">Review your uploaded books, lecture slides, and notes.</p>
          </div>
          <Link 
            href="/library" 
            className="text-xs text-brand-indigo font-semibold hover:underline flex items-center gap-1 group"
          >
            View Library
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {docs.length === 0 ? (
          <div className="py-16 text-center text-gray-500 border border-dashed border-white/5 rounded-2xl">
            <BookOpen className="w-8 h-8 mx-auto mb-3 text-gray-600" />
            <h4 className="font-semibold text-white">No documents uploaded yet</h4>
            <p className="text-xs max-w-xs mx-auto mt-1">Upload study materials in PDF format to start chatting, generating summaries, and taking quizzes.</p>
            <Link
              href="/library"
              className="mt-4 px-4 py-2 rounded-lg bg-brand-indigo/10 hover:bg-brand-indigo/20 text-brand-indigo border border-brand-indigo/25 text-xs font-semibold inline-block transition-colors"
            >
              Go to Library
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {docs.slice(0, 3).map((doc) => (
              <div key={doc.id} className="p-5 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between gap-4 hover:border-brand-indigo/35 transition-colors group">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-brand-indigo/10 border border-brand-indigo/20 flex items-center justify-center text-brand-indigo">
                    <FileText className="w-5.5 h-5.5" />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-sm text-white truncate group-hover:text-brand-indigo transition-colors" title={doc.name}>
                      {doc.name}
                    </h4>
                    <span className="text-[10px] text-gray-500">Size: {Math.round(doc.size / 1024)} KB • Uploaded {new Date(doc.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <Link 
                    href="/chat"
                    className="flex-1 py-2 rounded-lg text-center text-xs font-semibold bg-brand-indigo/10 text-brand-indigo hover:bg-brand-indigo/20 border border-brand-indigo/25 transition-colors"
                  >
                    AI Chat
                  </Link>
                  <Link 
                    href="/quiz"
                    className="flex-1 py-2 rounded-lg text-center text-xs font-semibold bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors"
                  >
                    Take Quiz
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
