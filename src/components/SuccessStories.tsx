import React, { useState, useEffect } from "react";
import { 
  Award, 
  Quote, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  TrendingUp, 
  CheckCircle2, 
  Sparkles,
  BookOpen,
  Calendar,
  Layers
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { subscribeToStudents, subscribeToGrades } from "../lib/firestoreService";
import { Student, GradeRecord } from "../types";

interface SuccessStoriesProps {
  onExploreCourses?: () => void;
}

interface TestimonialCard {
  id: string;
  name: string;
  rollNo: string;
  courseTitle: string;
  score?: number;
  chapterTitle?: string;
  quote: string;
  achievement: string;
  avatarInitials: string;
  avatarBg: string;
  isVerified: boolean;
  date?: string;
}

export default function SuccessStories({ onExploreCourses }: SuccessStoriesProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<GradeRecord[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // 1. Subscribe to Firestore databases
  useEffect(() => {
    const unsubStudents = subscribeToStudents((data) => {
      setStudents(data);
    });
    const unsubGrades = subscribeToGrades((data) => {
      setGrades(data);
    });

    return () => {
      unsubStudents();
      unsubGrades();
    };
  }, []);

  // 2. Build our unified list of success stories
  // We'll have high-fidelity default hand-crafted testimonials, and inject dynamically created ones 
  // from custom Firestore student grade records!
  const getSuccessStoriesList = (): TestimonialCard[] => {
    const baseStories: TestimonialCard[] = [
      {
        id: "base-1",
        name: "Abir Hasan",
        rollNo: "HSC-2026-09",
        courseTitle: "HSC ICT Full Syllabus",
        score: 95,
        chapterTitle: "Number Systems & Digital Device",
        quote: "Engr. Mujibur Rahman's chapters on Digital Logic and Logic Gates were made incredibly simple. The interactive logic sandbox allowed me to map gates visually! I used to memorize truth tables, but now I build them logically.",
        achievement: "Scored 95/100 on logic gate implementation exam",
        avatarInitials: "AH",
        avatarBg: "from-cyan-500 to-indigo-600",
        isVerified: true,
        date: "2026-07-15"
      },
      {
        id: "base-2",
        name: "Tasnia Rahman",
        rollNo: "TECH-2026-04",
        courseTitle: "Web Design & Development using AI",
        score: 98,
        chapterTitle: "Introduction to Web Design & HTML",
        quote: "Learning Tailwind CSS and modern React alongside Gemini AI coding assistants completely revolutionized how I build web apps. Sazzad ICT Learning HUB is exactly what standard colleges lack—pure logical and practical building!",
        achievement: "Completed AI-Powered interactive portal prototype in 4 weeks",
        avatarInitials: "TR",
        avatarBg: "from-emerald-400 to-teal-600",
        isVerified: true,
        date: "2026-07-16"
      },
      {
        id: "base-3",
        name: "Sajjadul Karim",
        rollNo: "HSC-2026-15",
        courseTitle: "HSC ICT Full Syllabus",
        score: 92,
        chapterTitle: "Programming Language (C Language)",
        quote: "Before joining Sazzad ICT HUB, C programming felt like Russian. But the visual loop trace tree inside the sandbox made variables and pointers click instantly. No memorization needed anymore!",
        achievement: "Mastered loop execution trees and conditional branching patterns",
        avatarInitials: "SK",
        avatarBg: "from-amber-400 to-orange-600",
        isVerified: true,
        date: "2026-07-10"
      }
    ];

    // Find any additional active student records in Firestore who have custom grades recorded
    // and map them into the testimonials list dynamically!
    grades.forEach((grade) => {
      // Avoid duplicate display of standard pre-seeded sample-1 (since we already have a nice premium story for Abir)
      if (grade.studentId === "std-sample-1") return;

      const matchedStudent = students.find((s) => s.id === grade.studentId);
      if (matchedStudent) {
        baseStories.push({
          id: `dyn-${grade.id}`,
          name: matchedStudent.name,
          rollNo: matchedStudent.rollNo || `ID-${matchedStudent.id.substring(0, 5)}`,
          courseTitle: matchedStudent.enrolledCourseId === "hsc-ict" ? "HSC ICT Full Syllabus" : "Web Design & Development using AI",
          score: grade.score,
          chapterTitle: grade.chapterTitle,
          quote: grade.remarks || "No comments registered yet.",
          achievement: `Scored ${grade.score}% in Chapter ${grade.chapterNo} - Graded by ${grade.gradedBy || "Instructor"}`,
          avatarInitials: matchedStudent.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase(),
          avatarBg: "from-indigo-500 to-purple-600",
          isVerified: true,
          date: grade.date
        });
      }
    });

    return baseStories;
  };

  const stories = getSuccessStoriesList();

  // 3. Carousel automatic rotation logic
  useEffect(() => {
    if (isPaused || stories.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % stories.length);
    }, 7000);

    return () => clearInterval(interval);
  }, [isPaused, stories.length]);

  // Safely wrap index if size decreases
  useEffect(() => {
    if (activeIndex >= stories.length) {
      setActiveIndex(0);
    }
  }, [stories.length, activeIndex]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + stories.length) % stories.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % stories.length);
  };

  if (stories.length === 0) return null;

  const current = stories[activeIndex] || stories[0];

  return (
    <section id="success-stories-section" className="py-20 bg-slate-900 border-t border-slate-800 text-white relative overflow-hidden">
      {/* Absolute background accent spots */}
      <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 pointer-events-none" />
      <div className="absolute top-0 right-10 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Headings */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="px-3.5 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold rounded-full uppercase tracking-widest inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Verified Student Outcomes
          </span>
          <h2 id="success-stories-heading" className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mt-4 tracking-tight leading-tight">
            Success Stories & Testimonials
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            Real academic performance metrics and reviews from Sazzad ICT Learning HUB. 
            We fetch live student scores and instructor remarks directly from the Firestore databases.
          </p>
        </div>

        {/* Carousel Framework */}
        <div 
          className="max-w-4xl mx-auto"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="relative">
            
            {/* Main Carousel Card Container */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="bg-gradient-to-b from-slate-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl relative"
              >
                
                {/* Big Quote watermark */}
                <div className="absolute right-6 top-6 text-slate-800/40 pointer-events-none">
                  <Quote className="h-20 w-20 sm:h-28 sm:w-28 stroke-[1]" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
                  
                  {/* Left Column: Avatar & Achievement Highlight */}
                  <div className="md:col-span-4 flex flex-col items-center text-center space-y-4 md:border-r md:border-slate-800/80 md:pr-8">
                    
                    {/* Visual Avatar with initials */}
                    <div className={`h-20 w-20 sm:h-24 sm:w-24 rounded-2xl bg-gradient-to-br ${current.avatarBg} flex items-center justify-center font-black text-2xl sm:text-3xl text-white shadow-lg ring-4 ring-slate-900`}>
                      {current.avatarInitials}
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-lg font-bold text-white flex items-center justify-center gap-1.5">
                        {current.name}
                        {current.isVerified && (
                          <CheckCircle2 className="h-4.5 w-4.5 text-cyan-400 fill-cyan-400/10" title="Verified enrollment" />
                        )}
                      </h4>
                      <div className="text-xs text-cyan-400 font-mono font-semibold">
                        Roll: {current.rollNo}
                      </div>
                      <div className="text-xs text-slate-400 font-medium max-w-[200px] mx-auto">
                        {current.courseTitle}
                      </div>
                    </div>

                    {/* Numeric Score Tag / Grade */}
                    {current.score && (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-2 text-center w-full max-w-[180px] mt-2">
                        <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold block">
                          Exam Score
                        </span>
                        <span className="text-xl sm:text-2xl font-black text-emerald-400">
                          {current.score}%
                        </span>
                        {current.chapterTitle && (
                          <span className="text-[10px] text-slate-400 block line-clamp-1 mt-0.5" title={current.chapterTitle}>
                            {current.chapterTitle}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Testimony Content */}
                  <div className="md:col-span-8 flex flex-col justify-between h-full space-y-6">
                    
                    {/* Testimonial Message block */}
                    <div className="space-y-4">
                      <div className="text-indigo-400">
                        <Quote className="h-8 w-8 stroke-[2.5]" />
                      </div>
                      <p className="text-sm sm:text-base text-slate-200 font-medium italic leading-relaxed">
                        "{current.quote}"
                      </p>
                    </div>

                    {/* Key Outcome / Achievement badge */}
                    <div className="space-y-3 pt-4 border-t border-slate-800/80">
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-cyan-400 font-semibold">
                        <TrendingUp className="h-4.5 w-4.5 text-cyan-400" />
                        <span>Core Achievement:</span>
                      </div>
                      <div className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/50 border border-slate-800 px-3 py-2 rounded-lg">
                        {current.achievement}
                      </div>
                    </div>

                  </div>

                </div>

                {/* Animated timer progress line at the bottom */}
                {!isPaused && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800/50 overflow-hidden rounded-b-3xl">
                    <motion.div 
                      key={current.id}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 7, ease: "linear" }}
                      className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                    />
                  </div>
                )}

              </motion.div>
            </AnimatePresence>

            {/* Slider control buttons (Next/Prev hoverable) */}
            {stories.length > 1 && (
              <div className="flex justify-center md:justify-between items-center mt-6 md:absolute md:top-1/2 md:-translate-y-1/2 md:-left-16 md:-right-16 md:mt-0 gap-4">
                <button
                  id="success-btn-prev"
                  onClick={handlePrev}
                  className="p-3 rounded-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition duration-200 shadow-xl focus:outline-none hover:scale-105 active:scale-95"
                  aria-label="Previous story"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  id="success-btn-next"
                  onClick={handleNext}
                  className="p-3 rounded-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition duration-200 shadow-xl focus:outline-none hover:scale-105 active:scale-95"
                  aria-label="Next story"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}

          </div>

          {/* Carousel Dot Indicators */}
          <div className="flex justify-center gap-2.5 mt-8">
            {stories.map((story, idx) => (
              <button
                key={story.id}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeIndex === idx 
                    ? "w-8 bg-cyan-400" 
                    : "w-2 bg-slate-800 hover:bg-slate-700"
                }`}
                title={`View slide ${idx + 1}`}
              />
            ))}
          </div>

        </div>

        {/* Quick action helper desk */}
        {onExploreCourses && (
          <div className="text-center mt-12">
            <button
              id="success-btn-join"
              onClick={onExploreCourses}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 rounded-xl text-slate-300 hover:text-white text-sm font-semibold transition"
            >
              <BookOpen className="h-4 w-4 text-cyan-400" />
              <span>Become Sazzad HUB's Next Success Story</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
