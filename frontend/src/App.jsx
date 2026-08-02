import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import FileUploader from './components/FileUploader';
import ProfileSummary from './components/ProfileSummary';
import JobCard from './components/JobCard';
import { Search, Filter, Loader2, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

export default function App() {
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Search & Filter state
  const [minScore, setMinScore] = useState(10); // Default to show all score ranges (from 10%)
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');

  // Pagination state (9 jobs per page)
  const [currentPage, setCurrentPage] = useState(1);
  const jobsPerPage = 9;

  useEffect(() => {
    fetchProfile();
    fetchCachedJobs();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile');
      const data = await res.json();
      if (data.profile) setProfile(data.profile);
    } catch (e) {
      console.error('Failed to load profile:', e);
    }
  };

  const fetchCachedJobs = async () => {
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      if (data.jobs && data.jobs.length > 0) {
        setJobs(data.jobs);
      }
    } catch (e) {
      console.error('Failed to fetch cached jobs:', e);
    }
  };

  const handleSearch = async () => {
    setIsLoading(true);
    setCurrentPage(1);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: 'Berlin, Germany',
          keywords: profile?.target_roles || ['AI Engineer', 'Python Developer', 'Shopify Developer']
        })
      });
      const data = await res.json();
      if (data.jobs) {
        setJobs(data.jobs);
      }
    } catch (e) {
      console.error('Error during job search:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter Jobs Logic
  useEffect(() => {
    let result = jobs.filter(j => j.match_score >= minScore);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(j => 
        j.title.toLowerCase().includes(q) || 
        j.company.toLowerCase().includes(q) ||
        j.summary.toLowerCase().includes(q)
      );
    }

    if (locationFilter !== 'All') {
      result = result.filter(j => j.location.toLowerCase().includes(locationFilter.toLowerCase()));
    }

    setFilteredJobs(result);
    setCurrentPage(1); // Reset page on filter change
  }, [jobs, minScore, searchQuery, locationFilter]);

  // Calculate Paginated Slice
  const indexOfLastJob = currentPage * jobsPerPage;
  const indexOfFirstJob = indexOfLastJob - jobsPerPage;
  const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob);
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      
      {/* Header */}
      <Header totalJobs={jobs.length} profile={profile} />

      <main className="max-w-7xl mx-auto px-6">
        
        {/* Upload Section */}
        <FileUploader 
          onUploadSuccess={(p) => { 
            setProfile(p); 
            handleSearch(); 
          }} 
          onUploadStart={() => setIsLoading(true)}
          profile={profile} 
        />

        {/* Profile Summary */}
        <ProfileSummary profile={profile} isLoading={isLoading} />

        {/* Search & Filter Controls */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          
          {/* Keyword Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, company, or skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#c2ae90] focus:bg-white rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none font-medium text-slate-800 placeholder:text-slate-400"
            />
          </div>

          {/* Filters & Actions */}
          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            
            {/* Minimum Score Filter */}
            <div className="flex items-center gap-2 text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              <Filter className="w-4 h-4 text-[#9e8765]" />
              <span className="text-slate-500 font-medium">Min Match:</span>
              <select
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="bg-transparent text-slate-900 font-bold outline-none cursor-pointer"
              >
                <option value={10} className="bg-white">10%+ All Jobs</option>
                <option value={50} className="bg-white">50%+ Moderate</option>
                <option value={75} className="bg-white">75%+ High Match</option>
                <option value={85} className="bg-white">85%+ Top Matches</option>
              </select>
            </div>

            {/* Location Filter */}
            <div className="flex items-center gap-2 text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-medium">Location:</span>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="bg-transparent text-slate-900 font-bold outline-none cursor-pointer"
              >
                <option value="All" className="bg-white">All Locations</option>
                <option value="Berlin" className="bg-white">Berlin</option>
                <option value="Brandenburg" className="bg-white">Brandenburg</option>
                <option value="Remote" className="bg-white">Remote</option>
              </select>
            </div>

            {/* Run Search Button */}
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="btn-gold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-sm font-bold"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
                  <span>Searching Jobs...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Find Jobs Now</span>
                </>
              )}
            </button>

          </div>

        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between mb-6 px-1">
          <p className="text-xs text-slate-500 font-medium">
            Showing <strong className="text-slate-900 font-bold">{indexOfFirstJob + 1} - {Math.min(indexOfLastJob, filteredJobs.length)}</strong> of <strong className="text-slate-900 font-bold">{filteredJobs.length}</strong> matching positions
          </p>
        </div>

        {/* Jobs Grid */}
        {isLoading ? (
          <div className="py-20 text-center flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-[#9e8765] mb-4" />
            <p className="text-sm font-semibold text-slate-700">Fetching and scoring live job listings...</p>
            <p className="text-xs text-slate-400 mt-1">Analyzing LinkedIn & German IT portals against your CV</p>
          </div>
        ) : currentJobs.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {currentJobs.map((job) => (
                <JobCard key={job.job_id} job={job} />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6 border-t border-slate-200">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:border-[#c2ae90] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 shadow-2xs"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                      currentPage === pageNum
                        ? 'bg-[#c2ae90] text-slate-950 font-extrabold shadow-sm'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-[#c2ae90]'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:border-[#c2ae90] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 shadow-2xs"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-md mx-auto shadow-sm">
            <p className="text-slate-800 font-semibold mb-2">No matching jobs found</p>
            <p className="text-xs text-slate-500 mb-4">Try lowering the match filter or searching for another keyword.</p>
            <button onClick={() => { setMinScore(10); setSearchQuery(''); setLocationFilter('All'); }} className="btn-gold px-4 py-2 rounded-xl text-xs font-bold">
              Reset Filters
            </button>
          </div>
        )}

      </main>

    </div>
  );
}
