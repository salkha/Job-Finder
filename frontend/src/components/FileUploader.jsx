import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function FileUploader({ onUploadSuccess, onUploadStart, profile }) {
  const [cvFile, setCvFile] = useState(null);
  const [letterFile, setLetterFile] = useState(null);
  const [preferences, setPreferences] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [currentStep, setCurrentStep] = useState('');
  const [uploadStatus, setUploadStatus] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!cvFile && !letterFile && !preferences) return;

    setIsUploading(true);
    setUploadStatus(null);
    if (onUploadStart) onUploadStart();

    const formData = new FormData();
    if (cvFile) formData.append('cv', cvFile);
    if (letterFile) formData.append('letter', letterFile);
    if (preferences) formData.append('preferences', preferences);

    try {
      setCurrentStep('Uploading document PDFs to Flask backend...');
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      
      setCurrentStep('Extracting PDF layout and text...');
      const data = await uploadRes.json();
      
      setCurrentStep('Gemini AI analyzing profile, skills, and target roles...');
      console.log('🤖 Raw Gemini AI Extracted Response:', data);

      if (data.profile) {
        setCurrentStep('Completed! Displaying job matches...');
        setUploadStatus({ type: 'success', message: 'Profile processed successfully!' });
        if (onUploadSuccess) onUploadSuccess(data.profile);
      } else {
        setUploadStatus({ type: 'error', message: 'No profile details could be parsed.' });
      }
    } catch (err) {
      console.error('Upload Error:', err);
      setUploadStatus({ type: 'error', message: 'Failed to upload documents. Please try again.' });
    } finally {
      setIsUploading(false);
      setCurrentStep('');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 text-slate-800 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <UploadCloud className="w-5 h-5 text-[#9e8765]" /> Upload Profile Documents
        </h2>
        <span className="text-xs text-slate-400 font-medium">PDF format supported</span>
      </div>

      <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        
        {/* CV Dropzone */}
        <div className="border-2 border-dashed border-slate-200 hover:border-[#c2ae90] rounded-xl p-4 text-center transition-all bg-slate-50/70 hover:bg-slate-50">
          <input
            type="file"
            accept=".pdf"
            id="cv-input"
            className="hidden"
            onChange={(e) => setCvFile(e.target.files[0])}
          />
          <label htmlFor="cv-input" className="cursor-pointer flex flex-col items-center gap-2">
            <FileText className={`w-8 h-8 ${cvFile ? 'text-[#9e8765]' : 'text-slate-400'}`} />
            <span className="text-xs font-semibold text-slate-700">
              {cvFile ? cvFile.name : 'Click to Upload CV.pdf'}
            </span>
            <span className="text-[10px] text-slate-400 font-normal">Target roles & skills extracted automatically</span>
          </label>
        </div>

        {/* Motivation Letter Dropzone */}
        <div className="border-2 border-dashed border-slate-200 hover:border-[#c2ae90] rounded-xl p-4 text-center transition-all bg-slate-50/70 hover:bg-slate-50">
          <input
            type="file"
            accept=".pdf"
            id="letter-input"
            className="hidden"
            onChange={(e) => setLetterFile(e.target.files[0])}
          />
          <label htmlFor="letter-input" className="cursor-pointer flex flex-col items-center gap-2">
            <FileText className={`w-8 h-8 ${letterFile ? 'text-[#9e8765]' : 'text-slate-400'}`} />
            <span className="text-xs font-semibold text-slate-700">
              {letterFile ? letterFile.name : 'Click to Upload Motivation Letter.pdf'}
            </span>
            <span className="text-[10px] text-slate-400 font-normal">Enhance motivation & domain alignment</span>
          </label>
        </div>

      </form>

      {/* Extra Preferences */}
      <div className="mb-4">
        <textarea
          rows={2}
          value={preferences}
          onChange={(e) => setPreferences(e.target.value)}
          placeholder="Optional extra preferences (e.g. Min 75k EUR salary, English speaking only, Hybrid Berlin)..."
          className="w-full bg-slate-50 border border-slate-200 focus:border-[#c2ae90] focus:bg-white rounded-xl p-3 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 font-medium"
        />
      </div>

      {/* Progress steps bar */}
      {isUploading && (
        <div className="mb-4 p-4 bg-[#fcfbf9] border border-[#c2ae90]/40 rounded-xl flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-[#9e8765]" />
          <div className="text-xs text-slate-700 font-bold">
            <span className="text-[#9e8765] block uppercase text-[10px] tracking-wider mb-0.5">Status Pipeline</span>
            {currentStep}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleUpload}
          disabled={isUploading}
          className="btn-gold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 font-bold"
        >
          {isUploading ? 'Processing Pipeline...' : 'Process Profile & Extract Skills'}
        </button>

        {uploadStatus && (
          <div className={`text-xs flex items-center gap-1.5 ${uploadStatus.type === 'success' ? 'text-emerald-600' : 'text-rose-600'}`}>
            {uploadStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span className="font-bold">{uploadStatus.message}</span>
          </div>
        )}
      </div>

    </div>
  );
}
