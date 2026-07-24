import React from 'react';
import { Award, PlusCircle, Grid, HelpCircle, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeTab: 'create' | 'gallery' | 'guide';
  setActiveTab: (tab: 'create' | 'gallery' | 'guide') => void;
  count: number;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, count }) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 shadow-md no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Logo and App Title */}
        <div
          onClick={() => setActiveTab('create')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-slate-950 font-bold shadow-lg group-hover:scale-105 transition-transform">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-1.5 font-serif text-stone-100">
              <span>কৃতী সম্মাননা ও স্কেচ কার্ড</span>
              <span className="text-amber-400 text-xs px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/20 font-sans font-medium">
                বাংলা AI
              </span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">
              ছবি, নাম, শ্রেণি, রোল ও স্থান ইনপুট নিয়ে হাতে আঁকা নান্দনিক পেন্সিল স্কেচ কার্ড
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
          <button
            onClick={() => setActiveTab('create')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'create'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>নতুন ইনপুট</span>
          </button>

          <button
            onClick={() => setActiveTab('gallery')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'gallery'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>গ্যালারি ({count})</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'guide'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>ব্যবহার বিধি</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
