import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Award, Code2, ChevronRight, Binary, Database, QrCode, MessageCircle, X, Maximize2 } from "lucide-react";

interface HeroProps {
  onJoinClick: () => void;
  onExploreCourses: () => void;
  onExploreLab: () => void;
}

export default function Hero({ onJoinClick, onExploreCourses, onExploreLab }: HeroProps) {
  const [showQrModal, setShowQrModal] = useState(false);

  return (
    <div className="relative overflow-hidden text-white py-16 lg:py-24 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Visual background decorations */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-indigo-500/20 to-transparent pointer-events-none z-0" />
      <div className="absolute top-1/4 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-1/4 left-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Main Info */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="lg:col-span-7 space-y-6"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-3"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-300 text-sm font-bold shadow-inner">
                <img
                  src="/assets/aistudio/logo_9a2cc00c.jpg"
                  alt="Sazzad ICT Learning HUB Logo"
                  className="h-6 w-6 rounded-md object-cover border border-cyan-400/30"
                />
                <span>Sazzad ICT Learning HUB</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-300 text-xs font-black tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                Primary Goal: "Deep comprehension over rote memorization."
              </div>
            </motion.div>

            <h2 className="text-sm sm:text-base font-black text-cyan-300 uppercase tracking-wider bg-cyan-950/50 border border-cyan-500/30 py-2 px-3 sm:px-4 rounded-xl shadow-lg">
              <marquee behavior="alternate" scrollamount="6">
                🏆 Verified Record: 100% Students Passed in ICT (HSC 2024, 2025 & 2026 Academic Batches) • Most Secured GPA-5 (A+) & Crossed 80%+ Marks • Admissions On-going: HSC-27 & HSC-28 🏆
              </marquee>
            </h2>

            <motion.h1 
              id="hero-title"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight"
            >
              Learn today. <br />
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
                Lead tomorrow.
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-slate-300 text-base sm:text-lg max-w-2xl"
            >
              #1 Premier Academic and Technical Hub for Complete ICT Mastery. Unleash your structural programming and logic building potential without rote memorization.
            </motion.p>

            {/* 100% Pass Achievement Highlight Banner */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              onClick={() => {
                document.getElementById('board-achievers-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-3 p-3 bg-gradient-to-r from-emerald-950/80 via-slate-900 to-indigo-950/80 border border-emerald-500/40 rounded-2xl cursor-pointer hover:border-emerald-400 transition-all hover:scale-102 group shadow-xl"
            >
              <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black shrink-0 border border-emerald-500/30">
                100%
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-white group-hover:text-emerald-300 transition-colors">
                    HSC 2024, 2025 & 2026 Batches: 100% Passed in ICT
                  </span>
                  <span className="px-2 py-0.5 bg-yellow-400/20 text-yellow-300 text-[10px] font-black rounded-md uppercase">
                    GPA-5 (80%+)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  All guided academic private batch students passed with flying colors • Click to explore results →
                </p>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap gap-4 pt-2"
            >
              <button
                id="hero-btn-join"
                onClick={onJoinClick}
                className="px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 rounded-lg text-white font-bold text-sm sm:text-base flex items-center gap-2 shadow-lg shadow-indigo-600/30 hover:scale-105 transition-all duration-200"
              >
                Join Admission Desk
                <ChevronRight className="h-5 w-5" />
              </button>
              
              <button
                id="hero-btn-explore"
                onClick={onExploreCourses}
                className="px-6 py-3.5 bg-slate-800 border border-slate-700 hover:bg-slate-700/80 rounded-lg text-white font-bold text-sm sm:text-base transition hover:scale-105 duration-200"
              >
                Explore Courses
              </button>

              <button
                id="hero-btn-achievers"
                onClick={() => {
                  document.getElementById('board-achievers-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3.5 bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600/30 text-emerald-400 rounded-lg font-bold text-sm sm:text-base flex items-center gap-2 transition hover:scale-105 duration-200"
              >
                <Award className="h-4 w-4" />
                View 100% Pass Records
              </button>
            </motion.div>

            {/* Quick Tech Highlights */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800 max-w-lg"
            >
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-cyan-400" />
                <span className="text-xs sm:text-sm font-medium text-slate-300">HTML5 Coding</span>
              </div>
              <div className="flex items-center gap-2">
                <Binary className="h-5 w-5 text-indigo-400" />
                <span className="text-xs sm:text-sm font-medium text-slate-300">C Language</span>
              </div>
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-emerald-400" />
                <span className="text-xs sm:text-sm font-medium text-slate-300">SQL Database</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Lead Instructor & WhatsApp QR Showcase */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            className="lg:col-span-5 space-y-4"
          >
            <div id="ceo-card" className="relative group bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 sm:p-7 shadow-2xl hover:border-indigo-500/50 transition duration-300">
              
              {/* Lead Instructor Portrait & Header */}
              <div className="flex items-center gap-4 mb-5">
                <div className="h-20 w-20 rounded-2xl overflow-hidden border-2 border-cyan-400/60 shadow-lg shadow-cyan-500/20 ring-4 ring-indigo-950 shrink-0 bg-slate-900">
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg"
                    alt="Md Sazzad Hossain - Lead Instructor"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-400 block mb-0.5">
                    Lead Instructor • Founder & CEO
                  </span>
                  <h3 className="text-xl font-bold text-white flex items-center gap-1.5">
                    Md Sazzad Hossain
                    <Award className="h-5 w-5 text-yellow-400 fill-yellow-400 shrink-0" />
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Sazzad ICT Learning HUB</p>
                </div>
              </div>

              {/* Bio & Education */}
              <div className="space-y-3.5 text-slate-300 text-sm border-t border-slate-800/80 pt-4">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 bg-slate-800/60 rounded-md text-cyan-400 mt-0.5 shrink-0">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Education</span>
                    <strong className="text-cyan-300">BSc in Computer Science & Engineering</strong>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 bg-slate-800/60 rounded-md text-emerald-400 mt-0.5 shrink-0">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Developer & Technical Mastery</span>
                    <strong className="text-emerald-400">Full Stack Web & App Developer</strong> (Vibe Coding Expert) mastering C, HTML5, React, Full-Stack Systems & SQL.
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 bg-slate-800/60 rounded-md text-indigo-400 mt-0.5 shrink-0">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Master ICT Mentor</span>
                    Dedicated ICT teacher focused on teaching every student from zero as a <strong className="text-indigo-300">Conception & Basic Builder of ICT</strong>.
                  </div>
                </div>

                <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs space-y-1">
                  <span className="font-extrabold text-emerald-300 flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-yellow-400" />
                    Private Batches 100% Pass Record
                  </span>
                  <p className="text-[11px] text-slate-300">
                    100% of guided students passed in HSC 2024, 2025 & 2026 batches, with over 85% securing GPA-5 (A+) and 80%+ marks.
                  </p>
                </div>
              </div>

              {/* Dynamic decorative edge */}
              <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-cyan-500/30 rounded-tr-2xl pointer-events-none group-hover:border-cyan-400 transition" />
              <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-indigo-500/30 rounded-bl-2xl pointer-events-none group-hover:border-indigo-400 transition" />
            </div>

            {/* Official WhatsApp Business QR Card */}
            <div
              id="hero-whatsapp-qr-card"
              onClick={() => setShowQrModal(true)}
              className="bg-slate-900/90 border border-emerald-500/30 hover:border-emerald-400/60 rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition shadow-xl group"
            >
              <div className="h-20 w-20 rounded-xl overflow-hidden border border-slate-700 bg-slate-950 shrink-0 relative">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-08-03_at_7.10.27_PM_2a8675d6.jpeg"
                  alt="Sazzad ICT Learning Hub WhatsApp QR Code"
                  className="h-full w-full object-cover group-hover:scale-105 transition"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-extrabold uppercase tracking-wider">
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp Direct Connect
                </div>
                <p className="text-sm font-bold text-white leading-snug">
                  Scan WhatsApp Business QR Code
                </p>
                <p className="text-xs text-slate-400">
                  Instant admission support & batch counseling • Click to enlarge QR
                </p>
              </div>
              <div className="p-2 bg-slate-800 group-hover:bg-emerald-500 group-hover:text-slate-950 text-emerald-400 rounded-xl transition shrink-0">
                <Maximize2 className="h-4 w-4" />
              </div>
            </div>
          </motion.div>

        </div>
      </div>

      {/* WhatsApp QR Code Lightbox Modal */}
      <AnimatePresence>
        {showQrModal && (
          <div
            onClick={() => setShowQrModal(false)}
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-emerald-500/40 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative"
            >
              <button
                onClick={() => setShowQrModal(false)}
                className="absolute top-4 right-4 h-9 w-9 rounded-full bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center transition cursor-pointer"
                aria-label="Close WhatsApp QR modal"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-extrabold uppercase tracking-wider">
                <QrCode className="h-4 w-4" />
                Sazzad ICT Learning Hub • WhatsApp
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-08-03_at_7.10.27_PM_2a8675d6.jpeg"
                  alt="Sazzad ICT Learning Hub Official WhatsApp QR Code"
                  className="w-full h-auto object-contain"
                />
              </div>
              <p className="text-xs text-slate-300 text-center">
                Open WhatsApp camera on your phone and scan this QR code to message Sazzad ICT Learning Hub directly.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

