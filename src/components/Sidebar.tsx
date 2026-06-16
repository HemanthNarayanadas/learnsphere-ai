'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  MessageSquare, 
  GraduationCap, 
  Sparkles, 
  BookOpenCheck,
  TrendingUp,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  streak?: number;
}

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [streak, setStreak] = useState(0);

  // Fetch streak on mount and path change
  useEffect(() => {
    async function fetchProgress() {
      try {
        const res = await fetch('/api/progress');
        if (res.ok) {
          const data = await res.json();
          setStreak(data.studyStreak || 0);
        }
      } catch (err) {
        console.error('Failed to fetch streak:', err);
      }
    }
    fetchProgress();
  }, [pathname]);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Study Library', href: '/library', icon: BookOpen },
    { name: 'AI Chat Room', href: '/chat', icon: MessageSquare },
    { name: 'Practice Quizzes', href: '/quiz', icon: GraduationCap },
    { name: 'Recommendations', href: '/recommendations', icon: Sparkles },
  ];

  return (
    <>
      {/* Mobile Menu Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 right-4 z-50 p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-300 hover:bg-gray-800 transition-colors"
        aria-label="Toggle navigation menu"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar Panel */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 glass-panel border-r border-white/5 flex flex-col justify-between p-6 transition-transform duration-300 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Top: Logo & Nav */}
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-indigo to-brand-purple flex items-center justify-center text-white shadow-lg shadow-brand-indigo/35 group-hover:scale-105 transition-transform">
              <BookOpenCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
                LearnSphere <span className="text-brand-purple">AI</span>
              </h1>
              <span className="text-[10px] text-gray-500 font-semibold tracking-wider uppercase">Personalized Tutor</span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all group relative overflow-hidden
                    ${isActive 
                      ? 'text-white bg-gradient-to-r from-brand-indigo/20 to-brand-purple/15 border border-brand-indigo/30' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }
                  `}
                >
                  {/* Left Active Glow Indicator */}
                  {isActive && (
                    <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-md bg-gradient-to-b from-brand-indigo to-brand-purple" />
                  )}
                  
                  <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-brand-purple' : 'text-gray-400 group-hover:text-gray-200'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Streak Indicator */}
        <div className="flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-brand-purple/10 to-brand-indigo/5 border border-brand-purple/20 relative overflow-hidden group">
            {/* Background decorative glow */}
            <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-brand-purple/10 blur-xl group-hover:scale-125 transition-transform" />
            
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs text-brand-purple font-semibold uppercase tracking-wider">Study Streak</span>
                <h3 className="text-2xl font-bold mt-1 text-white flex items-baseline gap-1.5">
                  {streak} <span className="text-xs font-normal text-gray-400">days</span>
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 animate-pulse-slow">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-2 leading-snug">
              {streak > 0 
                ? "Keep the momentum going! Study daily to boost memory."
                : "Start studying to begin your learning streak!"}
            </p>
          </div>

          <div className="text-center">
            <span className="text-[10px] text-gray-600">v0.1.0 • Powered by Gemini 2.5</span>
          </div>
        </div>
      </aside>
    </>
  );
}
