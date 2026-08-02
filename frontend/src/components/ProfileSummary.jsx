import React from 'react';
import { UserCheck, Code, Target, MapPin, Mail, Sparkles, Loader2 } from 'lucide-react';

export default function ProfileSummary({ profile, isLoading }) {
  if (isLoading) {
    return (
      <div className="bg-[#fcfbf9] border border-[#c2ae90]/40 rounded-2xl p-10 mb-8 text-center flex flex-col items-center justify-center shadow-2xs">
        <Loader2 className="w-10 h-10 animate-spin text-[#9e8765] mb-4" />
        <h3 className="text-base font-bold text-[#856f4d]">Extracting Candidate Profile & Job Search Parameters...</h3>
        <p className="text-xs text-slate-500 mt-1">This takes about 5-10 seconds as Gemini AI analyzes the complete text payload.</p>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-7 mb-8 text-slate-800 shadow-sm">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#c2ae90]/20 border border-[#c2ae90] flex items-center justify-center text-[#856f4d] shadow-sm">
            <UserCheck className="w-7 h-7" />
          </div>
          <div>
            {/* Person's Full Name */}
            <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2 tracking-tight">
              <span>{profile.candidate_name}</span>
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 font-semibold mt-1">
              <span>{profile.candidate_title}</span>
              <span>•</span>
              <span className="text-[#856f4d] font-bold">{profile.years_experience}</span>
              {profile.candidate_email && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-slate-700">
                    <Mail className="w-4 h-4 text-[#9e8765]" />
                    {profile.candidate_email}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-4 py-1.5 rounded-full bg-[#c2ae90]/20 text-[#735e3c] border border-[#c2ae90]/40 text-xs font-bold shadow-sm">
            AI Profile Analyzed
          </span>
        </div>
      </div>

      {/* Summary Narrative */}
      <div className="bg-[#f8fafc] p-5 rounded-xl border border-slate-200 mb-6 text-sm text-slate-700 leading-relaxed font-normal">
        <strong className="text-slate-900 font-bold block mb-1 text-base">Executive Summary:</strong>
        {profile.summary}
      </div>

      {/* Grid Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
        
        {/* Target Roles */}
        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-800 font-bold mb-3 text-base">
              <Target className="w-5 h-5 text-[#9e8765]" />
              <span>Target Job Roles</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.target_roles?.map((role, idx) => (
                <span key={idx} className="px-3 py-1.5 rounded-lg bg-[#c2ae90]/25 text-[#634e2c] border border-[#c2ae90]/50 font-bold text-xs">
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Primary Tech Stack */}
        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-800 font-bold mb-3 text-base">
              <Code className="w-5 h-5 text-[#9e8765]" />
              <span>Primary Tech Stack</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.primary_skills?.slice(0, 10).map((skill, idx) => (
                <span key={idx} className="px-2.5 py-1 rounded-md bg-white text-slate-800 border border-slate-300 font-semibold text-xs shadow-2xs">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Locations */}
        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-800 font-bold mb-3 text-base">
              <MapPin className="w-5 h-5 text-[#9e8765]" />
              <span>Target Locations</span>
            </div>
            <div className="space-y-1 text-slate-700 text-xs font-medium">
              {profile.target_locations?.map((loc, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#9e8765]" />
                  <span>{loc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Merged AI Match Criteria & Focus Section */}
      {profile.match_criteria_and_focus && profile.match_criteria_and_focus.length > 0 && (
        <div className="mt-6 bg-[#fcfbf9] border border-[#c2ae90]/40 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-[#735e3c] font-bold mb-3 text-base">
            <Sparkles className="w-5 h-5 text-[#9e8765]" />
            <span>AI Candidate Match Criteria & Job Search Focus</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {profile.match_criteria_and_focus.map((criterion, idx) => (
              <div key={idx} className="flex items-start gap-2.5 bg-white p-3 rounded-lg border border-slate-200/80 font-semibold">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" />
                <span className="text-slate-800 leading-normal">{criterion}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
