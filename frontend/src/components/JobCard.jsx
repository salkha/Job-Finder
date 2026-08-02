import React from 'react';
import { ExternalLink, Check, AlertTriangle, Building2, MapPin, Calendar } from 'lucide-react';

export default function JobCard({ job }) {
  const getScoreColor = (score) => {
    if (score >= 88) return 'bg-emerald-50 text-emerald-800 border-emerald-300';
    if (score >= 78) return 'bg-[#c2ae90]/25 text-[#634e2c] border-[#c2ae90]';
    return 'bg-amber-50 text-amber-800 border-amber-300';
  };

  return (
    <div className="bg-white border border-slate-200 hover:border-[#c2ae90] rounded-2xl p-6 transition-all duration-200 hover:shadow-lg hover:shadow-slate-200/50 flex flex-col justify-between group">
      
      <div>
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <span className="text-xs uppercase font-extrabold text-[#9e8765] tracking-wider">{job.site || 'LinkedIn'}</span>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#856f4d] transition-colors leading-snug">
              {job.title}
            </h3>
            <div className="flex items-center gap-3 text-xs text-slate-600 font-semibold mt-1">
              <span className="flex items-center gap-1">
                <Building2 className="w-4 h-4 text-[#9e8765]" /> {job.company}
              </span>
              <span className="flex items-center gap-1 text-slate-500 font-normal">
                <MapPin className="w-4 h-4 text-slate-400" /> {job.location}
              </span>
            </div>
          </div>

          {/* Match Score Badge */}
          <div className={`px-3.5 py-1.5 rounded-xl border font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs ${getScoreColor(job.match_score)}`}>
            {job.match_score}% Match
          </div>
        </div>

        {/* Job Summary */}
        <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed font-normal">
          {job.summary}
        </p>

        {/* Skill Matching Section */}
        <div className="space-y-2 mb-6 text-xs">
          
          {/* Matching Skills */}
          {job.matching_skills?.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-600 flex items-center gap-1 mr-1 font-semibold">
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Matches:
              </span>
              {job.matching_skills.map((skill, idx) => (
                <span key={idx} className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                  {skill}
                </span>
              ))}
            </div>
          )}

          {/* Skill Gaps */}
          {job.skill_gaps?.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-600 flex items-center gap-1 mr-1 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Gaps:
              </span>
              {job.skill_gaps.map((gap, idx) => (
                <span key={idx} className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                  {gap}
                </span>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* Footer / Action */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" /> {job.date_posted}
        </span>

        {/* Direct Apply Button */}
        <a
          href={job.job_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm font-bold"
        >
          <span>Apply on LinkedIn</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

    </div>
  );
}
