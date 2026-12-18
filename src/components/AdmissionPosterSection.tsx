import React, { useState } from 'react';
import { Award, Phone, CheckCircle, Sparkles, CreditCard, ShieldCheck, X, FileText, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdmissionPosterSectionProps {
  onJoinClick: () => void;
}

export default function AdmissionPosterSection({ onJoinClick }: AdmissionPosterSectionProps) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 py-16 border-y border-indigo-900/40 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left: Poster Details & Highlights */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-red-600/20 border border-red-500/40 rounded-full text-red-400 text-xs font-black uppercase tracking-wider animate-pulse">
              <Sparkles className="h-4 w-4" />
              Admission Going On — HSC ICT Batch 27 & 28
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              6 Months Complete Course for <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">HSC ICT Batch 27, 28</span>
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Master HSC ICT with Lead Instructor <strong>Md Sazzad Hossain</strong> (BSc in Computer Science & Engineering, Full Stack Web & App Developer — Vibe Coding Expert). Taught with our Conception & Basic Builder method for deep understanding over rote memorization.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "100% Pass Rate Record in HSC 2024, 2025 & 2026",
                "Most Students Crossed 80%+ Marks (GPA-5 A+)",
                "HSC ICT Complete Syllabus (Theory + Practical)",
                "Live Problem Solving & Practice Classes",
                "Regular Assessment & Detailed Feedback",
                "Web & Mobile Apps Development Facilities"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2.5 bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-xs font-medium text-slate-200">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                onClick={onJoinClick}
                className="px-8 py-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-red-600/30 flex items-center gap-2 transition hover:scale-105"
              >
                <CreditCard className="h-5 w-5" />
                Enroll Now (HSC 27: 3,000 BDT | HSC 28: 4,500 BDT)
              </button>

              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-5 py-3 rounded-2xl">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Call for Admission</span>
                  <strong className="text-white font-black text-sm select-all tracking-wider">+8801725920977</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Poster Showcase Card */}
          <div className="lg:col-span-6 flex justify-center">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-2 border-indigo-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative max-w-lg w-full overflow-hidden group"
            >
              <div className="absolute top-0 right-0 bg-gradient-to-l from-red-600 to-rose-600 text-white text-[10px] font-black uppercase tracking-widest px-6 py-1.5 rounded-bl-2xl shadow-md">
                Official Program Poster
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl overflow-hidden border border-cyan-400/40 shrink-0 shadow-md">
                    <img
                      src="/assets/aistudio/logo_9a2cc00c.jpg"
                      alt="Sazzad ICT Learning HUB Logo"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white">Sazzad ICT Learning HUB</h3>
                    <p className="text-xs text-cyan-400 font-semibold">Concept Clarify Method • Learn today, Lead tomorrow</p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-red-950/60 to-rose-950/40 border border-red-500/40 p-5 rounded-2xl text-center space-y-2">
                  <span className="px-3 py-1 bg-red-600 text-white text-[10px] font-black uppercase rounded-full tracking-wider animate-bounce inline-block">
                    🔥 ADMISSION ON GOING! 🔥
                  </span>
                  <h4 className="text-2xl font-black text-white">HSC ICT BATCH 27 & 28</h4>
                  <p className="text-xs text-slate-300">Better Concept • Strong Foundation • Higher Achievement</p>
                </div>

                <div className="space-y-2.5 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Official Merchant Wallet (bKash / Nagad / Rocket):</span>
                  <div className="flex items-center justify-between bg-indigo-950/60 border border-indigo-500/30 px-4 py-3 rounded-xl">
                    <strong className="text-cyan-300 font-mono text-lg font-black tracking-widest select-all">01725920977</strong>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-md font-bold">Verified Personal/Merchant</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-slate-950/80 p-3.5 rounded-2xl border border-emerald-500/30">
                  <div className="h-16 w-16 rounded-xl overflow-hidden border border-slate-700 shrink-0">
                    <img
                      src="/assets/aistudio/WhatsApp_Image_2026-08-03_at_7.10.27_PM_2a8675d6.jpeg"
                      alt="WhatsApp Business QR Code"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="text-left space-y-0.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">WhatsApp Business QR</span>
                    <p className="text-xs font-bold text-white">Scan QR to Message Directly</p>
                    <p className="text-[11px] text-slate-400">Admissions Desk: Sohana Binte (01637029151)</p>
                  </div>
                </div>

                <button
                  onClick={onJoinClick}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
                >
                  Secure Admission Now
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}
