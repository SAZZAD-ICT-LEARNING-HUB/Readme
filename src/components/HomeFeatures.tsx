import React, { useState } from "react";
import { Student } from "../types";
import { 
  Sparkles, Video, Play, FileDown, Lock, Unlock, Eye, Calendar, 
  ExternalLink, CheckCircle, Clock, AlertTriangle, BookOpen, Users 
} from "lucide-react";

interface HomeFeaturesProps {
  currentStudent: Student | null;
  theme: "dark" | "light";
  onNavigate: (tab: string) => void;
}

export default function HomeFeatures({ currentStudent, theme, onNavigate }: HomeFeaturesProps) {
  const isPending = currentStudent?.admissionStatus === "Pending";
  const isActive = currentStudent?.admissionStatus === "Active";

  // Demo Class Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [downloadedPdfs, setDownloadedPdfs] = useState<string[]>([]);

  // Sample Live Schedules for Online Class Action Block
  const mockLiveClass = {
    topic: "Chapter 3.2: Universal Proof of NAND & NOR Gates",
    time: "Today at 5:00 PM - 6:00 PM (1 Hour BST)",
    platform: "Zoom Secure Meeting",
    link: "https://zoom.us/j/98431872145_sazzad_ict"
  };

  // Sample PDF Suggestion Files (Gated Beyond Chapter 2)
  const suggestionFiles = [
    { chapterNo: 1, title: "Information & Communication Technology: Global & Bangladesh Perspective MCQ", size: "1.4 MB" },
    { chapterNo: 2, title: "Communication Systems & Networking: Core Structural Board Suggestions", size: "2.1 MB" },
    { chapterNo: 3, title: "Number Systems & Digital Devices: Complete SOP & K-Map Cheat Sheet", size: "3.2 MB", premium: true },
    { chapterNo: 4, title: "Web Design Fundamentals & HTML5 Tags Outline Guide", size: "1.8 MB", premium: true },
    { chapterNo: 5, title: "Programming Language C: Variables, Conditional Logic & Loops Syntax Sheet", size: "4.5 MB", premium: true },
    { chapterNo: 6, title: "Database Management System (DBMS) & SQL Syntax Guide", size: "2.9 MB", premium: true }
  ];

  const handleDownloadPdf = (chapterNo: number, title: string) => {
    if (isPending && chapterNo > 2) {
      alert("This is a Premium PDF. Complete your admission at Sazzad ICT Learning HUB to unlock download permissions for Chapters 3 to 6.");
      return;
    }
    const key = `pdf_ch_${chapterNo}`;
    if (!downloadedPdfs.includes(key)) {
      setDownloadedPdfs(prev => [...prev, key]);
    }
    alert(`Downloading Board Exam Suggestion PDF:\n"${title}"\n\nCompiling document from Sazzad ICT archive...`);
  };

  return (
    <div className="space-y-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* 1. STATUS DEMO NOTICE BANNER */}
      {isPending && (
        <div className={`p-5 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-4 animate-fadeIn shadow-lg ${
          theme === "dark" 
            ? "bg-slate-900/90 border-yellow-500/20 shadow-yellow-500/5" 
            : "bg-amber-50 border-amber-200 shadow-sm"
        }`}>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-amber-500/15 rounded-xl text-amber-500 shrink-0">
              <AlertTriangle className="h-6 w-6 animate-pulse" />
            </div>
            <div className="space-y-1 text-center md:text-left">
              <h3 className="text-sm sm:text-base font-black text-slate-100 dark:text-white flex items-center justify-center md:justify-start gap-1.5">
                Primary Registration Completed!
                <span className="text-[10px] bg-amber-500/20 text-amber-500 dark:text-amber-400 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-widest">
                  Demo Mode Active
                </span>
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed max-w-2xl">
                You currently have access to our demo resources (Chapters 1 & 2 book previews, free suggestion PDFs, and demo masterclasses). Complete your admission payment to unlock our live Zoom mentoring classes, Interactive C Compiler, and full AI Q&A Assistant.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate("portal")}
            className="px-5 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 dark:text-slate-950 font-black text-xs sm:text-sm rounded-xl transition duration-200 hover:scale-102 flex items-center gap-1.5 shrink-0 cursor-pointer shadow-md shadow-amber-500/20"
          >
            <Unlock className="h-4 w-4" />
            Complete Admission Now
          </button>
        </div>
      )}

      {isActive && (
        <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 animate-fadeIn shadow-lg ${
          theme === "dark" 
            ? "bg-emerald-950/20 border-emerald-500/30 shadow-emerald-500/5" 
            : "bg-emerald-50 border-emerald-200 shadow-sm"
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl shrink-0">
              <CheckCircle className="h-5.5 w-5.5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-emerald-400 flex items-center gap-1.5">
                Admission Verified & Active
              </h3>
              <p className="text-xs text-slate-400">All premium class schedules, book catalogs, and real-time labs are fully unlocked.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="text-[10px] font-mono font-black text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 px-3 py-1.5 rounded-full uppercase tracking-wider">
              ID Verified: {currentStudent.rollNo}
            </span>
          </div>
        </div>
      )}


      {/* 2. ONLINE CLASS ACTION PAGE SECTION */}
      <section id="online-class-room-block" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side: Dynamic Meeting Room Card */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between space-y-6 relative overflow-hidden group hover:border-indigo-500/30 transition duration-300">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-full text-xs font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                Live Online Classroom
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                Regular Timing: 1 Hour (5:00 PM - 6:00 PM)
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                Join Sazzad Sir's Active Zoom Classroom
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Connect directly with our high-definition interactive online lectures. Watch live code optimizations, whiteboard logic proofings, and ask questions directly during session times.
              </p>
            </div>

            {/* Scheduled Lesson Box */}
            <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl space-y-3">
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Topic of Active Lesson:</span>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg shrink-0 mt-0.5">
                  <Video className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-200">{mockLiveClass.topic}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Platform: {mockLiveClass.platform} | Time: {mockLiveClass.time}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-cyan-400" />
              <span>{isPending ? "120+ Admitted Students Active Today" : "Connected in High-Definition Tunnel"}</span>
            </div>

            {isActive ? (
              <a
                href={mockLiveClass.link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-400 hover:to-indigo-500 text-white font-black text-xs sm:text-sm rounded-xl flex items-center gap-2 transition hover:scale-103 cursor-pointer shadow-lg shadow-rose-600/20"
              >
                Join Zoom Classroom Now
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              <button
                onClick={() => {
                  alert("🔒 Access Restricted:\nPlease complete your admission fee in your student portal dashboard to receive live Zoom keys and attend daily masterclasses.");
                  onNavigate("portal");
                }}
                className="px-6 py-3 bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 transition hover:bg-slate-700 hover:text-white cursor-pointer"
              >
                <Lock className="h-4 w-4 text-slate-400" />
                Join Zoom Room (Locked)
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Demo Class Video Player Section */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-4 shadow-xl">
          <div className="space-y-1.5">
            <span className="px-2.5 py-0.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-full text-[10px] font-black uppercase tracking-wider inline-block">
              🎥 Featured Demo Class
            </span>
            <h3 className="text-lg font-bold text-white">Sazzad Sir's C Loops Tutorial</h3>
            <p className="text-xs text-slate-400">Stream a free recorded guideline lesson to learn variables & conditional structures logically.</p>
          </div>

          {/* Dummy Video Player */}
          <div className="relative aspect-video rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center group">
            {isPlaying ? (
              <div className="absolute inset-0 w-full h-full bg-slate-900 flex flex-col items-center justify-center p-4 text-center space-y-3 animate-fadeIn">
                <Video className="h-10 w-10 text-cyan-400 animate-spin" />
                <div className="space-y-1">
                  <p className="text-xs font-black text-slate-200">Streaming: loops_masterclass_hsc.mp4</p>
                  <p className="text-[10px] text-slate-500 font-mono">Audio Sync: 48 kHz | Frame Rate: 60fps</p>
                </div>
                <button
                  onClick={() => setIsPlaying(false)}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-300 rounded-md transition"
                >
                  Stop Video Stream
                </button>
              </div>
            ) : (
              <>
                <img
                  src="/assets/aistudio/logo_9a2cc00c.jpg"
                  alt="Sazzad ICT Learning HUB Video Thumbnail"
                  className="absolute inset-0 w-full h-full object-cover opacity-25 filter blur-[2px]"
                />
                <div className="absolute inset-0 bg-slate-950/80" />
                
                {/* Play Button Overlay */}
                <button
                  onClick={() => setIsPlaying(true)}
                  className="relative z-10 h-14 w-14 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/20 transition hover:scale-110 cursor-pointer"
                >
                  <Play className="h-6 w-6 fill-slate-950" />
                </button>

                <span className="absolute bottom-3 left-3 text-[10px] font-mono text-slate-500 bg-slate-950/60 px-2 py-0.5 rounded border border-slate-800/40">
                  Length: 45m 12s
                </span>
              </>
            )}
          </div>

          <div className="flex gap-4 text-slate-500 text-[11px] font-medium pt-2">
            <span>• Loop Nesting</span>
            <span>• Iterators</span>
            <span>• Break / Continue</span>
          </div>
        </div>

      </section>


      {/* 3. FREE PDF SUGGESTIONS SECTION */}
      <section id="suggestions-pdf-catalog" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <FileDown className="h-5 w-5 text-cyan-400" />
              Sazzad Sir's Premium Board Suggestions PDF
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Chapters 1 & 2 are open for Demo download. Chapters 3 to 6 suggestion guides require active admission.</p>
          </div>
          <button
            onClick={() => onNavigate("books")}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold rounded-lg text-slate-300 flex items-center gap-1.5 transition"
          >
            <BookOpen className="h-4 w-4" />
            Explore Bookstore Demo
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suggestionFiles.map((file) => {
            const fileLocked = isPending && file.premium;
            const downloaded = downloadedPdfs.includes(`pdf_ch_${file.chapterNo}`);
            
            return (
              <div
                key={file.chapterNo}
                id={`suggestion-card-${file.chapterNo}`}
                className={`p-4 border rounded-2xl flex flex-col justify-between space-y-4 transition-all duration-200 ${
                  fileLocked 
                    ? "bg-slate-950/40 border-slate-800/60 opacity-75" 
                    : "bg-slate-950/20 hover:bg-slate-950/40 border-slate-800 hover:border-indigo-500/20"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded uppercase tracking-wider ${
                      fileLocked 
                        ? "bg-slate-800 text-slate-500" 
                        : "bg-indigo-950/40 text-indigo-400 border border-indigo-900/30"
                    }`}>
                      Chapter {file.chapterNo} Suggestion
                    </span>
                    {fileLocked ? (
                      <span className="text-[10px] text-amber-500 font-bold flex items-center gap-1">
                        <Lock className="h-3 w-3" />
                        Premium
                      </span>
                    ) : (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <Unlock className="h-3 w-3" />
                        Free Demo
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-200 leading-snug line-clamp-2">
                    {file.title}
                  </h4>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/40 text-[11px]">
                  <span className="text-slate-500 font-mono font-medium">{file.size}</span>
                  
                  {fileLocked ? (
                    <button
                      onClick={() => handleDownloadPdf(file.chapterNo, file.title)}
                      className="text-slate-500 hover:text-amber-500 font-bold flex items-center gap-1 transition"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Locked</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleDownloadPdf(file.chapterNo, file.title)}
                      className={`font-black flex items-center gap-1 transition ${
                        downloaded ? "text-emerald-400" : "text-cyan-400 hover:text-cyan-300"
                      }`}
                    >
                      {downloaded ? (
                        <>
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <FileDown className="h-3.5 w-3.5" />
                          <span>Download</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
