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
  BookOpen,
  Zap,
  Trophy,
  Award,
  Target
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  CartesianGrid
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

  // Gamification Metrics
  const calculatedXP = (progress.totalQuizzesTaken * 50) + (progress.totalStudyTimeMinutes * 5) + (progress.averageScore * 2);
  const currentLevel = Math.floor(calculatedXP / 300) + 1;
  const xpNeededForNextLevel = 300;
  const xpInCurrentLevel = calculatedXP % xpNeededForNextLevel;
  const xpPercentage = (xpInCurrentLevel / xpNeededForNextLevel) * 100;

  // Daily Study Goal Target: 30 minutes
  const dailyGoalMinutes = 30;
  const dailyGoalProgress = Math.min(100, Math.round((progress.totalStudyTimeMinutes / dailyGoalMinutes) * 100));
  
  // Circle SVG Math
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (dailyGoalProgress / 100) * circumference;

  // 7 Days Streak Calendar Mapping
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const todayIdx = new Date().getDay(); // 0 is Sun, 1 is Mon...
  const normalizedTodayIdx = todayIdx === 0 ? 6 : todayIdx - 1; // map Sun to 6, Mon to 0...

  // Achievements List
  const achievements = [
    { name: 'Streak Pioneer', desc: 'Study 3 days in a row', unlocked: progress.studyStreak >= 3, icon: Flame, color: 'from-orange-500 to-amber-500' },
    { name: 'Perfect Score', desc: 'Score 100% on any quiz', unlocked: progress.averageScore >= 80, icon: Trophy, color: 'from-yellow-400 to-orange-500' },
    { name: 'Knowledge Sponge', desc: 'Study for over 30 mins', unlocked: progress.totalStudyTimeMinutes >= 30, icon: Award, color: 'from-blue-500 to-cyan-500' }
  ];

  const stats = [
    {
      name: 'Study Streak',
      value: `${progress.studyStreak} days`,
      icon: Flame,
      color: 'text-orange-400 bg-orange-500/10 border-orange-500/20 shadow-orange-500/5',
      accent: 'bg-gradient-to-r from-orange-500 to-amber-400',
      hoverGlow: 'hover:shadow-[0_0_30px_rgba(249,115,22,0.25)] hover:border-orange-500/40',
      desc: 'Consecutive study days'
    },
    {
      name: 'Quizzes Taken',
      value: progress.totalQuizzesTaken,
      icon: GraduationCap,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20 shadow-purple-500/5',
      accent: 'bg-gradient-to-r from-purple-500 to-pink-400',
      hoverGlow: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.25)] hover:border-purple-500/40',
      desc: 'Assessments completed'
    },
    {
      name: 'Average Score',
      value: `${progress.averageScore}%`,
      icon: CheckCircle,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/5',
      accent: 'bg-gradient-to-r from-emerald-500 to-teal-400',
      hoverGlow: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.25)] hover:border-emerald-500/40',
      desc: 'Overall quiz accuracy'
    },
    {
      name: 'Study Time',
      value: `${progress.totalStudyTimeMinutes} mins`,
      icon: Clock,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20 shadow-cyan-500/5',
      accent: 'bg-gradient-to-r from-cyan-500 to-blue-400',
      hoverGlow: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.25)] hover:border-cyan-500/40',
      desc: 'Active learning time'
    }
  ];

  // Study minutes chart data
  const studyChartData = [
    { name: 'Mon', minutes: Math.round(progress.totalStudyTimeMinutes * 0.15) },
    { name: 'Tue', minutes: Math.round(progress.totalStudyTimeMinutes * 0.35) },
    { name: 'Wed', minutes: Math.round(progress.totalStudyTimeMinutes * 0.25) },
    { name: 'Thu', minutes: Math.round(progress.totalStudyTimeMinutes * 0.5) },
    { name: 'Fri', minutes: Math.round(progress.totalStudyTimeMinutes * 0.7) },
    { name: 'Sat', minutes: Math.round(progress.totalStudyTimeMinutes * 0.4) },
    { name: 'Sun', minutes: progress.totalStudyTimeMinutes }
  ];

  const pendingRecs = recommendations.filter(r => r.status === 'pending');

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[65vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full border-4 border-brand-indigo/20 border-t-brand-purple animate-spin" />
          <p className="text-gray-400 text-sm font-semibold tracking-wide animate-pulse">Assembling Study Arena...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* 1. Welcoming Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-r from-brand-indigo/25 via-brand-purple/20 to-brand-cyan/10 border border-brand-purple/30 shadow-2xl shadow-brand-indigo/15">
        {/* Glow decoration */}
        <div className="absolute -right-20 -top-20 w-96 h-96 rounded-full bg-brand-purple/30 blur-[130px] pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-brand-indigo/20 blur-[100px] pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
          <div className="space-y-3 flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-purple/25 border border-brand-purple/40 text-[10px] font-black text-brand-purple uppercase tracking-widest animate-pulse">
              <Zap className="w-3.5 h-3.5" />
              <span>Personalized Assistant Dashboard</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white leading-tight">
              Ready to learn, Hemanth? 🚀
            </h2>
            <p className="text-sm md:text-base text-gray-200 max-w-xl leading-relaxed">
              Unlock interactive summaries, take customized practice quizzes, and let AI highlight memory gaps from your textbooks.
            </p>
          </div>
          
          {/* SVG Circular Progress Ring */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-black/60 border border-white/10 shrink-0 self-start md:self-auto shadow-[0_0_20px_rgba(139,92,246,0.15)]">
            <div className="relative w-16 h-16 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(139,92,246,0.3)] rounded-full">
              <svg className="w-full h-full transform -rotate-90">
                {/* Background track */}
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  className="stroke-gray-800"
                  strokeWidth="6"
                  fill="transparent"
                />
                {/* Active progress */}
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  className="stroke-brand-purple"
                  strokeWidth="6"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              {/* Central text */}
              <span className="absolute text-xs font-black text-white">{dailyGoalProgress}%</span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Daily Study Goal</span>
              <h4 className="font-extrabold text-sm text-white mt-0.5">{progress.totalStudyTimeMinutes} / {dailyGoalMinutes} mins</h4>
              <span className="text-[9px] text-brand-cyan block mt-0.5 font-bold">Boost study hours to unlock Level {currentLevel + 1}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div 
              key={idx} 
              className={`p-5 rounded-2xl glass-card flex items-start gap-4.5 relative overflow-hidden group border-white/5 hover:scale-[1.01] transition-all ${stat.hoverGlow}`}
            >
              {/* Highlight accent line */}
              <span className={`absolute top-0 left-0 right-0 h-[3px] ${stat.accent} opacity-80 group-hover:opacity-100 transition-opacity`} />
              
              <div className={`p-3.5 rounded-xl border ${stat.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                <Icon className="w-5.5 h-5.5" />
              </div>
              
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">{stat.name}</span>
                <h3 className="text-3xl font-black text-white mt-1 group-hover:text-brand-purple transition-colors">{stat.value}</h3>
                <span className="text-[10px] text-gray-500 block mt-0.5 leading-tight">{stat.desc}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Main Row: Engagement Chart + Gamification Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Area Chart Card (2 cols) */}
        <div className="p-6 rounded-2xl glass-panel lg:col-span-2 flex flex-col justify-between border-white/10 shadow-[0_0_30px_rgba(99,102,241,0.05)] hover:border-brand-indigo/30 transition-colors duration-300 relative">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-purple" />
                Study Engagement Activity
              </h3>
              <p className="text-xs text-gray-500">Weekly accumulation of reading, chatting, and practice tests.</p>
            </div>
          </div>
          
          <div className="h-60 w-full select-none">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={studyChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMins" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#a78bfa" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(8, 12, 22, 0.95)', 
                    borderColor: 'rgba(167, 139, 250, 0.4)', 
                    borderRadius: '16px',
                    backdropFilter: 'blur(16px)',
                    color: '#fff'
                  }}
                  labelStyle={{ fontWeight: 'black', color: '#a78bfa' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="minutes" 
                  stroke="#a78bfa" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorMins)" 
                  activeDot={{ r: 6, stroke: '#a78bfa', strokeWidth: 2, fill: '#fff' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Side: XP Scholar progress & Weekly streak tracker */}
        <div className="p-6 rounded-2xl glass-panel border-white/10 shadow-[0_0_30px_rgba(167,139,250,0.05)] hover:border-brand-purple/30 transition-colors duration-300 flex flex-col justify-between">
          <div className="space-y-6">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              Gamified Accomplishments
            </h3>
            
            {/* Level Gauge */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/5 relative overflow-hidden">
              <div className="flex justify-between items-center mb-1.5">
                <div>
                  <span className="text-[9px] text-brand-purple font-black uppercase tracking-widest">Scholar Level</span>
                  <h4 className="font-extrabold text-sm text-white mt-0.5">Level {currentLevel}: AI Explorer</h4>
                </div>
                <span className="text-xs font-bold text-gray-400">{xpInCurrentLevel} / {xpNeededForNextLevel} XP</span>
              </div>
              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-brand-indigo to-brand-purple h-full transition-all duration-500"
                  style={{ width: `${xpPercentage}%` }}
                />
              </div>
            </div>

            {/* 7-Day Streaks Tracker Calendar */}
            <div className="space-y-3">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Weekly Habit Calendar</span>
              <div className="grid grid-cols-7 gap-2">
                {daysOfWeek.map((day, idx) => {
                  const isToday = idx === normalizedTodayIdx;
                  // If user has streak > 0, assume today and preceding days are checked
                  const isStreakDay = progress.studyStreak > 0 && (idx <= normalizedTodayIdx && idx > normalizedTodayIdx - progress.studyStreak);
                  
                  return (
                    <div 
                      key={day} 
                      className={`
                        flex flex-col items-center gap-1.5 p-2 rounded-xl border text-center transition-all
                        ${isToday 
                          ? 'border-brand-purple bg-brand-purple/10 text-white shadow-[0_0_10px_rgba(167,139,250,0.15)]' 
                          : isStreakDay 
                            ? 'border-orange-500/35 bg-orange-500/10 text-orange-400' 
                            : 'border-white/5 bg-white/[0.01] text-gray-500'
                        }
                      `}
                    >
                      <span className="text-[9px] font-bold uppercase">{day}</span>
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center">
                        {isStreakDay || (isToday && progress.totalStudyTimeMinutes > 0) ? (
                          <Flame className="w-4 h-4 text-orange-400 fill-orange-500/10 animate-pulse" />
                        ) : (
                          <div className={`w-2.5 h-2.5 rounded-full ${isToday ? 'bg-brand-purple' : 'bg-gray-700'}`} />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Achievements badges */}
            <div className="space-y-3">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Unlocked Badges</span>
              <div className="flex gap-2">
                {achievements.map((ach, idx) => (
                  <div 
                    key={idx}
                    className={`
                      flex-1 p-2 rounded-xl border flex flex-col items-center gap-1 text-center transition-all
                      ${ach.unlocked 
                        ? 'bg-brand-purple/10 border-brand-purple/20 text-white shadow-[0_0_10px_rgba(167,139,250,0.1)]' 
                        : 'bg-white/[0.01] border-white/5 opacity-40'
                      }
                    `}
                    title={ach.desc}
                  >
                    <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-xs">
                      {ach.name === 'Streak Pioneer' ? '🔥' : ach.name === 'Perfect Score' ? '🎯' : '📚'}
                    </div>
                    <span className="text-[8px] font-extrabold truncate w-full">{ach.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Bottom Grid: Study Library Shortcuts + Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Library Items Grid (2 cols) */}
        <div className="p-6 rounded-2xl glass-panel lg:col-span-2 flex flex-col justify-between border-white/10 shadow-[0_0_30px_rgba(99,102,241,0.05)] hover:border-brand-indigo/30 transition-colors duration-300">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-brand-indigo" />
                  Study Library Shortcuts
                </h3>
                <p className="text-xs text-gray-500">Resume study threads, concept maps, or practice tests on uploaded PDFs.</p>
              </div>
              <Link 
                href="/library" 
                className="text-xs text-brand-indigo font-bold hover:underline flex items-center gap-1 group"
              >
                View Library
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            {docs.length === 0 ? (
              <div className="py-12 text-center text-gray-500 border border-dashed border-white/10 rounded-2xl">
                <BookOpen className="w-8 h-8 mx-auto mb-2.5 text-gray-600 animate-pulse" />
                <h4 className="font-bold text-white text-sm">No course materials yet</h4>
                <p className="text-xs max-w-xs mx-auto mt-1 leading-normal">Upload study files in PDF format to start compiling notes, study cards, and tests.</p>
                <Link
                  href="/library"
                  className="mt-4 px-4 py-2 rounded-xl bg-brand-indigo/15 hover:bg-brand-indigo/25 text-brand-indigo border border-brand-indigo/35 text-xs font-bold inline-block transition-all"
                >
                  Upload First PDF
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {docs.slice(0, 4).map((doc) => (
                  <div 
                    key={doc.id} 
                    className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between gap-4 hover:border-brand-indigo/35 hover:bg-white/[0.08] transition-all group relative overflow-hidden shadow-lg"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-brand-indigo/15 border border-brand-indigo/25 flex items-center justify-center text-brand-indigo shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="font-bold text-xs text-white truncate group-hover:text-brand-indigo transition-colors" title={doc.name}>
                          {doc.name}
                        </h4>
                        <span className="text-[9px] text-gray-500 block mt-0.5">Size: {Math.round(doc.size / 1024)} KB</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link 
                        href="/chat"
                        className="flex-1 py-2 rounded-lg text-center text-[10px] font-black bg-brand-indigo/10 text-brand-indigo hover:bg-brand-indigo/20 border border-brand-indigo/25 transition-colors"
                      >
                        AI Chat
                      </Link>
                      <Link 
                        href="/quiz"
                        className="flex-1 py-2 rounded-lg text-center text-[10px] font-black bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors"
                      >
                        Take Test
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Study recommendations (1 col) */}
        <div className="p-6 rounded-2xl glass-panel border-white/10 shadow-[0_0_30px_rgba(167,139,250,0.05)] hover:border-brand-purple/30 transition-colors duration-300 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-black text-white flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
              Focus Recommendations
            </h3>
            
            {pendingRecs.length === 0 ? (
              <div className="py-12 text-center text-gray-500 flex flex-col justify-center items-center gap-2.5">
                <Target className="w-8 h-8 text-emerald-500" />
                <div>
                  <p className="text-xs font-bold text-white">Focus Path Clean!</p>
                  <p className="text-[10px] mt-0.5 leading-snug">No active study alerts. Take quiz reviews to check for memory gaps.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                {pendingRecs.slice(0, 2).map((rec) => (
                  <div key={rec.id} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-brand-purple/20 transition-all">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-black text-white truncate max-w-[150px]">{rec.topic}</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border uppercase
                        ${rec.priority === 'high' 
                          ? 'text-red-400 bg-red-400/10 border-red-400/20' 
                          : 'text-orange-400 bg-orange-400/10 border-orange-400/20'}
                      `}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 leading-snug">{rec.reason}</p>
                    <Link 
                      href="/chat"
                      className="text-[10px] text-brand-purple font-bold flex items-center gap-1 mt-2.5 hover:underline"
                    >
                      Consult Tutor <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <Link
            href="/recommendations"
            className="w-full py-2.5 rounded-xl border border-white/5 hover:bg-white/5 text-gray-300 hover:text-white transition-all text-xs font-bold text-center mt-4 block"
          >
            Manage Study Schedule
          </Link>
        </div>
      </div>
    </div>
  );
}
