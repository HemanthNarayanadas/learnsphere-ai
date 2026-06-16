import Link from 'next/link';
import { 
  ArrowRight, 
  BookOpen, 
  MessageSquare, 
  GraduationCap, 
  Sparkles, 
  TrendingUp,
  BrainCircuit
} from 'lucide-react';

export default function LandingPage() {
  const features = [
    {
      icon: MessageSquare,
      title: 'AI Chat with Citations',
      desc: 'Ask questions directly from your materials and see verified sources and page highlights.',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: BookOpen,
      title: 'Intelligent Summarization',
      desc: 'Instantly generate chapter summaries, key concepts definitions, and active recall study cards.',
      color: 'from-purple-500 to-indigo-500'
    },
    {
      icon: GraduationCap,
      title: 'Quiz Generator',
      desc: 'Test your understanding with auto-generated MCQs, True/False, and short-answer assessments.',
      color: 'from-orange-500 to-pink-500'
    },
    {
      icon: Sparkles,
      title: 'Smart Recommendations',
      desc: 'Get personalized revision topics and tailored study schedules based on your quiz performance.',
      color: 'from-emerald-500 to-teal-500'
    },
    {
      icon: TrendingUp,
      title: 'Analytics Dashboard',
      desc: 'Track study time, streaks, average quiz scores, and milestones in a modern graphical console.',
      color: 'from-indigo-500 to-brand-purple'
    },
    {
      icon: BrainCircuit,
      title: 'AI Tutoring Assistant',
      desc: 'Receive simple analogies, code explanations, or detailed concept breakdowns tailored to your pace.',
      color: 'from-rose-500 to-orange-500'
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-dark-bg flex flex-col justify-between">
      {/* Background radial glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-brand-indigo/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full bg-brand-purple/10 blur-[150px] pointer-events-none" />

      {/* Header */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-white/5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-indigo to-brand-purple flex items-center justify-center text-white shadow-lg shadow-brand-indigo/35">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            LearnSphere <span className="text-brand-purple">AI</span>
          </span>
        </div>

        <Link 
          href="/dashboard"
          className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-white text-dark-bg hover:bg-gray-200 shadow-md shadow-white/5 transition-all hover:scale-105"
        >
          Go to Dashboard
        </Link>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto w-full px-6 py-16 md:py-24 text-center relative z-10 flex-1 flex flex-col justify-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-xs font-semibold text-brand-purple mb-6 animate-fade-in">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Personalized Education</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6 max-w-4xl mx-auto animate-slide-up">
          Transform Study Materials Into{' '}
          <span className="bg-gradient-to-r from-brand-indigo via-brand-purple to-brand-cyan bg-clip-text text-transparent">
            Interactive AI Tutors
          </span>
        </h1>

        <p className="text-gray-400 text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up animation-delay-100">
          Upload lectures, PDFs, and notes. Instantly ask questions, generate interactive summaries and practice quizzes, track your progress, and get adaptive revision recommendations.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-24 animate-slide-up animation-delay-200">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold bg-gradient-to-r from-brand-indigo to-brand-purple text-white shadow-lg shadow-brand-indigo/20 hover:shadow-brand-indigo/35 transition-all flex items-center justify-center gap-2 hover:scale-105 group"
          >
            Start Studying Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="#features"
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-all flex items-center justify-center"
          >
            Explore Features
          </Link>
        </div>

        {/* Features Grid */}
        <section id="features" className="py-12 border-t border-white/5 animate-slide-up animation-delay-300">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4 text-white">Full-Suite AI Learning Ecosystem</h2>
            <p className="text-gray-400 max-w-xl mx-auto">Everything you need to study faster, retain knowledge better, and prepare for exams successfully.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, index) => {
              const Icon = feat.icon;
              return (
                <div 
                  key={index}
                  className="p-6 rounded-2xl glass-card text-left flex flex-col gap-4 group hover:border-white/15"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feat.color} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white mb-2">{feat.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 max-w-7xl mx-auto w-full px-6 text-center relative z-10">
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} LearnSphere AI. Designed for students preparing for school, college, and competitive exams.
        </p>
      </footer>
    </div>
  );
}
