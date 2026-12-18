import React, { useState, useEffect, useRef } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import SuccessStories from "./components/SuccessStories";
import CourseCatalog from "./components/CourseCatalog";
import BookStore from "./components/BookStore";
import LogicLab from "./components/LogicLab";
import StudentPortal from "./components/StudentPortal";
import AdminPanel from "./components/AdminPanel";
import FAQ from "./components/FAQ";
import FarewellMemories from "./components/FarewellMemories";
import BatchStudents from "./components/BatchStudents";
import LocationMap from "./components/LocationMap";
import IctChapterQnA from "./components/IctChapterQnA";
import WelcomeGateway from "./components/WelcomeGateway";
import HomeFeatures from "./components/HomeFeatures";
import AdmissionPosterSection from "./components/AdmissionPosterSection";
import XIAdmissionHub from "./components/XIAdmissionHub";
import ToastSystem from "./components/ToastSystem";
import OfflineBanner from "./components/OfflineBanner";
import GovEducationGateway from "./components/GovEducationGateway";
import NumberSystemCalculator from "./components/NumberSystemCalculator";
import BoardResultCheckAndEstimator from "./components/BoardResultCheckAndEstimator";
import { Student } from "./types";
import { seedInitialDataIfNecessary, subscribeToStudents, addStudent } from "./lib/firestoreService";
import { 
  Award, BookOpen, CheckCircle, Code, Cpu, Sparkles, Lock, Unlock, 
  Play, FileDown, UserCheck, Users, KeyRound, ArrowRight, ShieldAlert, AlertCircle
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");
  
  // Student Login State
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  
  // Admin Login State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);

  // Global Theme State: "dark" | "light"
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return (localStorage.getItem("theme") as "dark" | "light") || "dark";
  });

  // Global Language State: "en" | "bn"
  const [language, setLanguage] = useState<"en" | "bn">(() => {
    return (localStorage.getItem("language") as "en" | "bn") || "en";
  });

  useEffect(() => {
    if (theme === "light") {
      document.documentElement.classList.add("light");
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  // Seed default items in Firestore on application boot
  useEffect(() => {
    seedInitialDataIfNecessary();
  }, []);

  const [allStudents, setAllStudents] = useState<Student[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToStudents((loaded) => {
      setAllStudents(loaded);
    });
    return () => unsubscribe();
  }, []);

  const currentStudentRef = useRef(currentStudent);
  currentStudentRef.current = currentStudent;

  // Sync current logged-in student with live changes (e.g., active status upgrades by admin)
  useEffect(() => {
    if (currentStudentRef.current) {
      const liveData = allStudents.find(s => s.id === currentStudentRef.current?.id);
      if (liveData && (
        liveData.admissionStatus !== currentStudentRef.current.admissionStatus ||
        liveData.rollNo !== currentStudentRef.current.rollNo ||
        liveData.batchTime !== currentStudentRef.current.batchTime ||
        liveData.paidAmount !== currentStudentRef.current.paidAmount ||
        liveData.paymentMethod !== currentStudentRef.current.paymentMethod ||
        liveData.payments?.length !== currentStudentRef.current.payments?.length ||
        liveData.ictMarks !== currentStudentRef.current.ictMarks ||
        liveData.internalNotes?.length !== currentStudentRef.current.internalNotes?.length
      )) {
        setCurrentStudent(liveData);
      }
    }
  }, [allStudents]);

  const handleEnrollSuccess = (student: Student) => {
    setCurrentStudent(student);
    setActiveTab("portal");
  };

  return (
    <div className={`min-h-screen font-sans flex flex-col justify-between transition-colors duration-300 ${theme === "dark" ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900"}`}>
      
      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        studentLoggedIn={!!currentStudent}
        onLogout={() => setCurrentStudent(null)}
        adminLoggedIn={isAdminLoggedIn}
        onAdminLogout={() => setIsAdminLoggedIn(false)}
        theme={theme}
        onToggleTheme={() => setTheme(prev => prev === "dark" ? "light" : "dark")}
        language={language}
        onToggleLanguage={() => setLanguage(prev => prev === "en" ? "bn" : "en")}
      />

      {/* Main Tab Render Switcher */}
      <main className="flex-grow">
        {activeTab === "home" && (
          <div className="space-y-0">
            {/* Bangla & English Version Toggle Bar on top of home page */}
            <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 border-b border-cyan-500/30 py-3 px-4 shadow-xl relative z-20">
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-200">
                  <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 rounded-md uppercase tracking-wider text-[11px] font-extrabold">
                    {language === "bn" ? "ভাষা মোড" : "Language Mode"}
                  </span>
                  <span>
                    {language === "bn" 
                      ? "সা্জ্জাদ আইসিটি লার্নিং হাব - বাংলা ভার্সন সক্রিয়।" 
                      : "Sazzad ICT Learning HUB - English Version Active."}
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setLanguage("en")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                      language === "en"
                        ? "bg-cyan-500 text-slate-950 shadow-md scale-105"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <span>🇬🇧 English</span>
                  </button>
                  <button
                    onClick={() => setLanguage("bn")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                      language === "bn"
                        ? "bg-indigo-600 text-white shadow-md scale-105"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <span>🇧🇩 বাংলা</span>
                  </button>
                </div>
              </div>
            </div>

            {/* High impact educational hero */}
            <Hero
              onJoinClick={() => setActiveTab("courses")}
              onExploreCourses={() => setActiveTab("courses")}
              onExploreLab={() => setActiveTab("lab")}
            />

            {/* Official HSC Admission Poster & Program Highlights */}
            <AdmissionPosterSection
              onJoinClick={() => setActiveTab("courses")}
            />

            {/* Gated Status Panel, Online Class, Demo Class and Suggestion PDF Modules */}
            {currentStudent && (
              <HomeFeatures
                currentStudent={currentStudent}
                theme={theme}
                onNavigate={setActiveTab}
              />
            )}

            {/* Flagship AI Powered Question & Answer Studio (Chapter 1 to 6) */}
            <section id="ai-qna-homepage-section" className="py-16 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800 relative overflow-hidden">
              <div className="absolute top-10 left-10 w-72 h-72 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-10 right-10 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-xs font-black uppercase tracking-wider text-cyan-400">
                    <Sparkles className="h-3 w-3 animate-pulse text-cyan-400" />
                    Interactive Premium AI Studio
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                    HSC ICT AI Q&A Assistant Studio
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
                    Select any chapter (1 to 6), click on a standard board question, and watch the AI research and formulate perfect board-standard answers split in 3 categories with full real-time reasoning.
                  </p>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl relative">
                  <IctChapterQnA student={currentStudent} />
                </div>
              </div>
            </section>

                {/* About Us / Intro Section */}
                <section id="about-us-section" className="py-16 bg-slate-900 border-y border-slate-800 text-white relative">
                  <div className="absolute top-0 right-1/4 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                      
                      {/* Left branding block */}
                      <div className="lg:col-span-5 space-y-4">
                        <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold rounded-full uppercase tracking-wider inline-flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                          About Sazzad ICT HUB
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                          Empowering Learners to <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">Lead Tomorrow</span>
                        </h2>
                        <div className="h-1.5 w-16 bg-gradient-to-r from-cyan-500 to-indigo-600 rounded" />
                      </div>

                      {/* Right main paragraph block */}
                      <div className="lg:col-span-7 bg-slate-950/40 border border-slate-800/60 p-6 sm:p-8 rounded-2xl">
                        <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                          Welcome to <strong className="text-white font-semibold">Sazzad ICT Learning HUB</strong>, where we believe in the philosophy: <span className="text-cyan-400 font-bold italic">Learn today. Lead tomorrow.</span> As a #1 premier academic and technical hub, we are dedicated to providing complete ICT mastery to learners at all stages. Whether you are a high school or college student aiming for academic excellence, a university student preparing for the tech industry, or a working professional upgrading your digital skillset, our tailored programs bridge the gap between foundational knowledge and real-world expertise.
                        </p>
                      </div>

                    </div>
                  </div>
                </section>
                
                {/* Quick value proposition overview - "Learn today. Lead tomorrow." */}
                <section className="py-16 bg-white text-slate-800">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-12">
                      <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-bold rounded-full uppercase tracking-wider">
                        Our Philosophy
                      </span>
                      <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl mt-3">
                        Why Sazzad ICT Learning HUB?
                      </h2>
                      <p className="mt-4 text-slate-600">
                        We break down traditional memorization patterns to establish a strong logical and practical foundation for academic HSC ICT and master engineering skills.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      {/* Item 1 */}
                      <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl space-y-4">
                        <div className="h-12 w-12 bg-cyan-100 text-cyan-700 rounded-xl flex items-center justify-center font-bold">
                          <Code className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">No Memorization Coding</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          Learn C language algorithms, variables, loops, arrays and custom functions visually by drafting programs in our Interactive Lab without rote memorization.
                        </p>
                      </div>

                      {/* Item 2 */}
                      <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl space-y-4">
                        <div className="h-12 w-12 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center font-bold">
                          <Cpu className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">Real-time Portal Synergy</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          Admissions, real-time student class schedules, daily class attendance tracking, and grading sheets are connected to secure cloud Firestore databases.
                        </p>
                      </div>

                      {/* Item 3 */}
                      <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl space-y-4">
                        <div className="h-12 w-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-bold">
                          <BookOpen className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">Multiple Reference Guides</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          Access diverse reference guides from prominent authors including Engr. Mujibur Rahman and Mahbubur Rahman. Download chapter PDFs instantly.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Frequently Asked Questions Section */}
                <FAQ />

                {/* Chapter-Wise Course Details & Government Education Gateway Section */}
                <section className="py-12 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-y border-slate-800 relative overflow-hidden">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-2 text-center md:text-left max-w-2xl">
                      <span className="text-cyan-400 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                        Structured HSC ICT Curriculum · Chapters 1 to 6
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                        Chapter-Wise & Topic-by-Topic Course Details
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                        Explore every chapter topic-by-topic in Course Details — including Chapter 3 Number Systems, Signed Numbers & the Concept of 2's Complement, HTML, C Programming, and SQL Database — plus official Bangladesh Education Board & BCC portals.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        onClick={() => setActiveTab("courses")}
                        className="px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-sm rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
                      >
                        <span>Explore Chapter-Wise Syllabus</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setActiveTab("converter")}
                        className="px-5 py-3.5 bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 hover:text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer"
                      >
                        <span>Number System Converter &amp; Calculator</span>
                      </button>
                      <button
                        onClick={() => setActiveTab("achievers")}
                        className="px-5 py-3.5 bg-slate-950 hover:bg-slate-800 text-emerald-300 border border-emerald-500/40 hover:text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer"
                      >
                        <span>SSC/HSC Result Check-In &amp; Probable GPA</span>
                      </button>
                      <button
                        onClick={() => setActiveTab("gov-portal")}
                        className="px-5 py-3.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer"
                      >
                        <span>সরকারি বোর্ড ও বিসিসি পোর্টাল</span>
                      </button>
                    </div>
                  </div>
                </section>

                {/* Batch Student List / Board Achievers */}
                <BatchStudents />

                {/* Real-time Success Stories & Testimonials Carousel */}
                <SuccessStories onExploreCourses={() => setActiveTab("courses")} />

                {/* Quick Promo Card / Notice for HSC 26 Farewell Memories & Program Activities */}
                <section id="farewell-promo" className="py-12 bg-gradient-to-r from-pink-900/40 via-purple-950/40 to-slate-900/40 border-y border-slate-800 relative overflow-hidden">
                  <div className="absolute top-1/2 left-10 -translate-y-1/2 w-48 h-48 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-2 text-center md:text-left">
                      <span className="px-3 py-1 bg-pink-500/10 border border-pink-500/20 text-pink-400 text-xs font-bold rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 shadow-inner">
                        <Sparkles className="h-3.5 w-3.5 animate-bounce" />
                        Special Activities & Memories!
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                        HSC '26 Farewell Ceremony & Program Activities
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl font-normal">
                        The official photo snapshots, video guidance clips, and real-time student wishing wall are now live. Experience the celebratory energy and sign our digital guestbook.
                      </p>
                    </div>
                    <button
                      id="view-farewell-promo-btn"
                      onClick={() => {
                        if (currentStudent?.admissionStatus === "Pending") {
                          alert("🔒 Feature Locked:\nPlease complete your admission in your portal to explore batch farewell files and write in the digital guestbook.");
                          setActiveTab("portal");
                        } else {
                          setActiveTab("farewell");
                        }
                      }}
                      className="w-full md:w-auto shrink-0 px-6 py-3.5 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-extrabold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-pink-500/15 cursor-pointer transition-all duration-300"
                    >
                      <Award className="h-4.5 w-4.5" />
                      Explore Farewell Memories
                    </button>
                  </div>
                </section>

                <section className="py-16 bg-slate-950 border-t border-slate-900">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    <div className="text-center space-y-2">
                      <h2 className="text-2xl font-black text-white">Visit Sazzad ICT Learning HUB</h2>
                      <p className="text-slate-400 text-sm">Find us in the heart of Joypurhat.</p>
                    </div>
                    <LocationMap />
                  </div>
                </section>
              </div>
            )}

            {activeTab === "converter" && (
              <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <NumberSystemCalculator onBack={() => setActiveTab("home")} />
              </div>
            )}

            {activeTab === "gov-portal" && (
              <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <GovEducationGateway />
              </div>
            )}

            {activeTab === "achievers" && (
              <div className="py-8 space-y-6">
                <BoardResultCheckAndEstimator language={language} />
                <BatchStudents />
              </div>
            )}

            {activeTab === "xi-admission" && (
              <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <XIAdmissionHub onJoinAdmission={() => setActiveTab("courses")} />
              </div>
            )}

            {activeTab === "qna" && (
              <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {currentStudent?.admissionStatus === "Pending" ? (
                  <div className="max-w-xl mx-auto text-center my-12 p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6">
                    <div className="h-16 w-16 mx-auto bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-2xl flex items-center justify-center">
                      <Lock className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-xl font-extrabold text-white">Interactive AI Studio Gated</h2>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                        Sazzad Sir's flagship board question solver studio is reserved for fully admitted students. Pay your course admission fee in the portal to instantly unlock the full database and study assistant!
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("portal")}
                      className="px-5 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl transition duration-200"
                    >
                      Unlock Now in Portal
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
                      <span className="px-3 py-1 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 shadow-inner">
                        <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                        Flagship Premium AI Studio
                      </span>
                      <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                        HSC ICT AI Q&A Assistant Studio
                      </h1>
                      <p className="text-sm text-slate-400 max-w-xl mx-auto">
                        Explore Chapter 1 to 6. Click on any creative (Srijonshil) or critical Board question, and watch the AI form perfect board-standard answers instantly.
                      </p>
                    </div>
                    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl relative">
                      <IctChapterQnA student={currentStudent} />
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === "farewell" && (
              <>
                {currentStudent?.admissionStatus === "Pending" ? (
                  <div className="py-12 max-w-xl mx-auto text-center my-12 p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6">
                    <div className="h-16 w-16 mx-auto bg-pink-500/10 text-pink-500 border border-pink-500/20 rounded-2xl flex items-center justify-center">
                      <Lock className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-xl font-extrabold text-white">Farewell Memories Gated</h2>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                        The digital wishing wall and media logs for HSC '26 are accessible to admitted students. Complete your admission profile in your portal to view high-resolution celebrations.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("portal")}
                      className="px-5 py-3 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl transition duration-200"
                    >
                      Proceed to Portal
                    </button>
                  </div>
                ) : (
                  <FarewellMemories />
                )}
              </>
            )}

            {activeTab === "courses" && (
              <CourseCatalog
                onEnrollSuccess={handleEnrollSuccess}
                onNavigateToPortal={() => setActiveTab("portal")}
              />
            )}

            {activeTab === "books" && (
              <BookStore currentStudent={currentStudent} />
            )}

            {activeTab === "lab" && (
              <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {currentStudent?.admissionStatus === "Pending" ? (
                  <div className="max-w-xl mx-auto text-center my-12 p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6">
                    <div className="h-16 w-16 mx-auto bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-2xl flex items-center justify-center">
                      <Lock className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-xl font-extrabold text-white">Logic Lab Compiler Gated</h2>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                        Our interactive C programming compiler and logic gate sandbox is reserved for fully admitted academic program members. Proceed to your portal and verify admission to play!
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("portal")}
                      className="px-5 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl transition duration-200"
                    >
                      Proceed to Admission
                    </button>
                  </div>
                ) : (
                  <LogicLab currentStudent={currentStudent} />
                )}
              </div>
            )}

            {activeTab === "portal" && (
              currentStudent ? (
                <StudentPortal
                  currentStudent={currentStudent}
                  onLoginSuccess={(student) => setCurrentStudent(student)}
                  onLogout={() => setCurrentStudent(null)}
                />
              ) : (
                <WelcomeGateway
                  allStudents={allStudents}
                  onRegisterSuccess={(student) => {
                    setCurrentStudent(student);
                    setActiveTab("portal");
                  }}
                  onLoginSuccess={(student) => {
                    setCurrentStudent(student);
                    setActiveTab("portal");
                  }}
                  theme={theme}
                />
              )
            )}

            {activeTab === "admin" && (
              <AdminPanel
                isAdminLoggedIn={isAdminLoggedIn}
                onAdminLogin={() => setIsAdminLoggedIn(true)}
                onAdminLogout={() => setIsAdminLoggedIn(false)}
              />
            )}
      </main>

      {/* Global Brand Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-900 text-center md:text-left">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 rounded-xl overflow-hidden border border-cyan-500/30 shrink-0 shadow-md">
                <img
                  src="/assets/aistudio/logo_9a2cc00c.jpg"
                  alt="Sazzad ICT Learning HUB Logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <span className="font-extrabold text-white tracking-wider text-base sm:text-lg block">
                  Sazzad ICT Learning HUB
                </span>
                <p className="text-xs text-emerald-400 font-bold">
                  "Learn today. Lead tomorrow." — Joypurhat, Bangladesh
                </p>
              </div>
            </div>

            {/* Footer WhatsApp QR Direct Connect */}
            <div className="flex items-center gap-3 bg-slate-900/90 border border-emerald-500/30 px-3.5 py-2 rounded-2xl">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-08-03_at_7.10.27_PM_2a8675d6.jpeg"
                alt="Sazzad ICT Learning Hub WhatsApp QR Code"
                className="h-12 w-12 rounded-lg object-cover border border-slate-700 shrink-0"
              />
              <div className="text-left">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">WhatsApp Business QR</span>
                <span className="text-xs font-bold text-white block">Scan to Chat Directly</span>
                <span className="text-[10px] text-slate-400 block">Admissions: 01637029151</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => setActiveTab("converter")}
                className="px-4 py-2 bg-cyan-950/60 hover:bg-cyan-900 text-cyan-300 border border-cyan-900/40 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                🔢 নাম্বার সিস্টেম কনভার্টার ও ক্যালকুলেটর
              </button>
              <button
                onClick={() => setActiveTab("gov-portal")}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                🏛️ সরকারি শিক্ষা বোর্ড ও বিসিসি হাব
              </button>
              <button
                onClick={() => setActiveTab("courses")}
                className="px-4 py-2 bg-indigo-950/60 hover:bg-indigo-900 text-indigo-300 border border-indigo-900/40 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                📘 অধ্যায়ভিত্তিক কোর্স ও সিলেবাস
              </button>
              <button
                onClick={() => setActiveTab("books")}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                📚 এনসিটিবি অনুমোদিত বই ও লেখক
              </button>
            </div>
          </div>

          {/* Bangladesh Government Education & Technology Official Portals Links */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <span>গণপ্রজাতন্ত্রী বাংলাদেশ সরকার অনুমোদিত শিক্ষা ও প্রযুক্তি পোর্টাল লিংক</span>
              <button
                onClick={() => setActiveTab("gov-portal")}
                className="text-cyan-400 hover:underline cursor-pointer"
              >
                সবগুলো পোর্টাল দেখুন →
              </button>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
              <a
                href="https://dhakaeducationboard.gov.bd"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-900 hover:border-cyan-500/30 rounded-xl text-slate-300 hover:text-white transition flex flex-col"
              >
                <span className="font-bold text-white truncate">ঢাকা শিক্ষা বোর্ড</span>
                <span className="text-[10px] text-slate-500">dhakaeducationboard.gov.bd</span>
              </a>

              <a
                href="https://rajshahieducationboard.gov.bd"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-900 hover:border-cyan-500/30 rounded-xl text-slate-300 hover:text-white transition flex flex-col"
              >
                <span className="font-bold text-white truncate">রাজশাহী শিক্ষা বোর্ড</span>
                <span className="text-[10px] text-cyan-400">জয়পুরহাট প্যারেন্ট বোর্ড</span>
              </a>

              <a
                href="https://bteb.gov.bd"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-900 hover:border-cyan-500/30 rounded-xl text-slate-300 hover:text-white transition flex flex-col"
              >
                <span className="font-bold text-white truncate">কারিগরি বোর্ড (BTEB)</span>
                <span className="text-[10px] text-slate-500">bteb.gov.bd</span>
              </a>

              <a
                href="https://bmeb.gov.bd"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-900 hover:border-cyan-500/30 rounded-xl text-slate-300 hover:text-white transition flex flex-col"
              >
                <span className="font-bold text-white truncate">মাদ্রাসা শিক্ষা বোর্ড</span>
                <span className="text-[10px] text-slate-500">bmeb.gov.bd</span>
              </a>

              <a
                href="https://bcc.gov.bd"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-900 hover:border-cyan-500/30 rounded-xl text-slate-300 hover:text-white transition flex flex-col"
              >
                <span className="font-bold text-white truncate">বাংলাদেশ কম্পিউটার কাউন্সিল</span>
                <span className="text-[10px] text-indigo-400">bcc.gov.bd</span>
              </a>

              <a
                href="https://nctb.gov.bd"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-900 hover:border-cyan-500/30 rounded-xl text-slate-300 hover:text-white transition flex flex-col"
              >
                <span className="font-bold text-white truncate">এনসিটিবি পাঠ্যপুস্তক</span>
                <span className="text-[10px] text-emerald-400">nctb.gov.bd</span>
              </a>
            </div>
          </div>

          <div className="text-[11px] text-slate-600 text-center space-y-1 pt-4 border-t border-slate-900">
            <p>© 2026 Sazzad ICT Learning HUB. All Rights Reserved.</p>
            <p>Lead Instructor: Md Sazzad Hossain — BSc in Computer Science & Engineering, Full Stack Web & App Developer (Vibe Coding Expert) & Conception Basic Builder of ICT | Admissions Desk: Sohana Binte (01637029151).</p>
          </div>
        </div>
      </footer>

      {/* Real-time Toast Notification System */}
      <ToastSystem setActiveTab={setActiveTab} />

      {/* Offline Status Banner */}
      <OfflineBanner />

    </div>
  );
}
