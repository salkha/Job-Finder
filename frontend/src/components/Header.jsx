import React from 'react';
import { Briefcase, Sparkles, MapPin } from 'lucide-react';

export default function Header({ totalJobs, profile }) {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-50 py-4 px-6 mb-8 shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Brand Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#c2ae90]/20 border border-[#c2ae90] flex items-center justify-center text-[#9e8765] gold-glow">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              AI Job Matcher <span className="text-xs px-2 py-0.5 rounded-md bg-[#c2ae90]/20 text-[#856f4d] font-mono border border-[#c2ae90]/40 font-semibold">GERMANY</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium">Automated LinkedIn & IT Job Discovery Engine</p>
          </div>
        </div>

        {/* Info Badges */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-medium">
            <MapPin className="w-3.5 h-3.5 text-[#9e8765]" />
            <span>Berlin, Brandenburg & Remote</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-medium">
            <Briefcase className="w-3.5 h-3.5 text-[#9e8765]" />
            <span>{totalJobs} Jobs Scored</span>
          </div>
        </div>

      </div>
    </header>
  );
}
