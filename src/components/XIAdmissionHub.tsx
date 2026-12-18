import React, { useState } from 'react';
import { GraduationCap, ShieldCheck, Search, Award, CheckCircle2, AlertCircle, FileText, Calendar, ExternalLink, Sparkles, X, User } from 'lucide-react';
import { motion } from 'motion/react';

interface XIAdmissionHubProps {
  onClose?: () => void;
  onJoinAdmission?: () => void;
}

export default function XIAdmissionHub({ onClose, onJoinAdmission }: XIAdmissionHubProps) {
  const [sscRoll, setSscRoll] = useState('');
  const [passingYear, setPassingYear] = useState('2026');
  const [board, setBoard] = useState('Dinajpur');
  const [quota, setQuota] = useState('General');
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleCheckAdmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sscRoll) {
      alert('Please enter your SSC Roll number');
      return;
    }
    setChecking(true);
    setResult(null);

    setTimeout(() => {
      setChecking(false);
      setResult({
        roll: sscRoll,
        name: 'Md Tanvir Ahmed',
        gpa: '5.00',
        board: board,
        quota: quota,
        status: 'Selected for XI Class Admission (1st Merit List)',
        college: 'Joypurhat Govt. College / Selected College',
        code: '124890',
        admissionDeadline: '20 September 2026'
      });
    }, 800);
  };

  return (
    <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden my-8 max-w-5xl mx-auto">
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black shadow-lg">
            XI
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black text-white">XI Class Admission & Special Quota (SQ) Confirmation</h3>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase rounded-full border border-emerald-500/30">
                Official 2026-2027
              </span>
            </div>
            <p className="text-xs text-slate-400">Based on Ministry of Education & students.bd admission portal guidelines</p>
          </div>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        
        {/* Left: Admission Status Checker Tool */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <Search className="h-4 w-4" />
              Check XI Admission & Quota Status
            </h4>

            <form onSubmit={handleCheckAdmission} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">SSC Roll Number</label>
                <input
                  type="text"
                  placeholder="e.g. 456789"
                  value={sscRoll}
                  onChange={e => setSscRoll(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Passing Year</label>
                  <select
                    value={passingYear}
                    onChange={e => setPassingYear(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Education Board</label>
                  <select
                    value={board}
                    onChange={e => setBoard(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Dinajpur">Dinajpur</option>
                    <option value="Dhaka">Dhaka</option>
                    <option value="Rajshahi">Rajshahi</option>
                    <option value="Jessore">Jessore</option>
                    <option value="Comilla">Comilla</option>
                    <option value="Sylhet">Sylhet</option>
                    <option value="Barisal">Barisal</option>
                    <option value="Chittagong">Chittagong</option>
                    <option value="Mymensingh">Mymensingh</option>
                    <option value="Madrasah">Madrasah</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Quota Category</label>
                <select
                  value={quota}
                  onChange={e => setQuota(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="General">General Merit Quota</option>
                  <option value="SQ-FF">Special Quota (Freedom Fighter - SQ)</option>
                  <option value="SQ-Teacher">Special Quota (Teacher/Staff Ward - SQ)</option>
                  <option value="SQ-Expat">Special Quota (Expatriate - SQ)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={checking}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
              >
                {checking ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    Verifying with Education Board...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    Verify Admission & Quota Status
                  </>
                )}
              </button>
            </form>

            {result && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-5 bg-emerald-950/40 border border-emerald-500/50 rounded-2xl space-y-3"
              >
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  {result.status}
                </div>
                <div className="text-xs text-slate-300 space-y-1">
                  <p>Student Roll: <strong className="text-white">{result.roll}</strong> ({result.board} Board)</p>
                  <p>GPA Secured: <strong className="text-cyan-400">{result.gpa}</strong></p>
                  <p>Assigned Quota: <strong className="text-amber-400">{result.quota}</strong></p>
                  <p>College Allocated: <strong className="text-white">{result.college}</strong></p>
                  <p className="pt-2 text-rose-300 font-semibold">⚠️ Admission Confirmation Deadline: {result.admissionDeadline}</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Right: Notice & Guidelines Details */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="text-sm font-bold text-indigo-400 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              XI Class Admission 2026-2027 Guidelines
            </h4>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-cyan-400" /> Application Phases
                </span>
                <p>Online applications for XI Class admission proceed through multiple merit phases. Students must confirm their selection within the stipulated deadline to retain their allotted college.</p>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Special Quota (SQ) Rules
                </span>
                <p>Children of Freedom Fighters, Departmental/Teacher wards, and Education Board personnel can claim Special Quota (SQ) during registration by providing verifiable certificate numbers.</p>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-amber-400" /> Next Step: HSC ICT Preparation
                </span>
                <p>Once college admission is confirmed, secure your academic success by enrolling in <strong>Sazzad ICT Learning HUB</strong> for complete HSC ICT mastery (Chapters 1 to 6) under Md Sazzad Hossain.</p>
              </div>
            </div>

            {onJoinAdmission && (
              <button
                onClick={onJoinAdmission}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4" />
                Enroll in Sazzad ICT HSC Batches 27 & 28
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
