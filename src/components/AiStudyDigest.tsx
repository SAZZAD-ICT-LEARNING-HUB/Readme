import React, { useState, useEffect, useMemo } from "react";
import { Student, Course, GradeRecord } from "../types";
import {
  Sparkles,
  Lock,
  Unlock,
  CheckCircle2,
  Clock,
  BookOpen,
  ArrowRight,
  RefreshCw,
  CreditCard,
  Banknote,
  Lightbulb,
  Target,
  Flame,
  Check,
  ChevronRight,
  AlertCircle
} from "lucide-react";

interface FocusArea {
  topic: string;
  chapter: string;
  recommendedMinutes: number;
  priority: "Essential" | "High" | "Medium";
  actionableAdvice: string;
}

interface DigestData {
  summary: string;
  focusAreas: FocusArea[];
  dailyTarget: string;
  quickTip: string;
  motivationalKicker: string;
  generatedAt?: string;
}

interface AiStudyDigestProps {
  student: Student;
  course?: Course;
  grades: GradeRecord[];
  attendancePct: number;
  streakCount: number;
  completedAssignmentsCount: number;
  totalAssignmentsCount: number;
  onOpenPayment?: () => void;
  onOpenQnA?: () => void;
}

// High-quality fallback digest if offline or network timeout
const DEFAULT_DIGEST: DigestData = {
  summary: "You are maintaining impressive consistency in your HSC ICT preparation. Your solid performance in Chapter 3 logic gates and active study streak prove you are firmly on track for an A+ (GPA-5 standard).",
  focusAreas: [
    {
      topic: "Universal NAND & NOR Gate Circuit Conversions",
      chapter: "Chapter 3: Digital Devices",
      recommendedMinutes: 30,
      priority: "Essential",
      actionableAdvice: "Practice 3 creative questions (CQs) converting standard Boolean expressions solely using NAND gates. Remember (A+B)' = A'·B'."
    },
    {
      topic: "C Programming: For & While Loop Boundary Logic",
      chapter: "Chapter 5: Programming Language",
      recommendedMinutes: 25,
      priority: "High",
      actionableAdvice: "Trace loop execution tables carefully. Watch for off-by-one errors (i <= n vs i < n) in series summation algorithms."
    },
    {
      topic: "Star vs Mesh Topology Latency & Fiber Media",
      chapter: "Chapter 2: Communication Systems",
      recommendedMinutes: 20,
      priority: "Medium",
      actionableAdvice: "Review comparative cost, fault tolerance, and cable length formulas for campus network design CQs."
    }
  ],
  dailyTarget: "Solve 10 board MCQs and construct a Full Adder using two Half Adders.",
  quickTip: "Board Exam Tip: In C programming, '=' is an assignment operator while '==' is a relational comparison operator. Never confuse them in 'if' conditions!",
  motivationalKicker: "Consistency beats talent every single time. Stay disciplined today, and ICT will be your highest-scoring board subject! — Sazzad Sir"
};

export default function AiStudyDigest({
  student,
  course,
  grades,
  attendancePct,
  streakCount,
  completedAssignmentsCount,
  totalAssignmentsCount,
  onOpenPayment,
  onOpenQnA
}: AiStudyDigestProps) {
  // Access control check: Active students have completed payment
  const isPaidAndActive = student.admissionStatus === "Active" || Boolean(student.paidAmount && student.paidAmount > 0);

  const [loading, setLoading] = useState(false);
  const [digest, setDigest] = useState<DigestData>(() => {
    // Check localStorage cached digest for today
    const cacheKey = `ai_study_digest_${student.id}_${new Date().toISOString().split("T")[0]}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch {
      // ignore
    }
    return DEFAULT_DIGEST;
  });

  const [completedTopicIndices, setCompletedTopicIndices] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const courseFee = useMemo(() => {
    if (course?.fee) return course.fee;
    if (student.batch?.includes("28") || student.enrolledCourseId?.includes("28")) return 4500;
    return 3000;
  }, [course, student]);

  const handleGenerateDigest = async () => {
    if (!isPaidAndActive) return;
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/study-digest/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: student.name,
          rollNo: student.rollNo,
          courseTitle: course?.title || "HSC ICT Program",
          batch: student.batch || "Academic Batch",
          batchTime: student.batchTime || "1-Hour Shift",
          recentGrades: grades.map((g) => ({
            chapterNo: g.chapterNo,
            title: g.chapterTitle,
            score: g.score,
            remarks: g.remarks
          })),
          attendancePct,
          streakCount,
          completedAssignmentsCount,
          totalAssignmentsCount
        })
      });

      if (!response.ok) {
        throw new Error("Unable to contact AI engine. Using local coaching syllabus benchmark.");
      }

      const data = await response.json();
      const enriched: DigestData = {
        ...data,
        generatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setDigest(enriched);

      const cacheKey = `ai_study_digest_${student.id}_${new Date().toISOString().split("T")[0]}`;
      try {
        localStorage.setItem(cacheKey, JSON.stringify(enriched));
      } catch {
        // ignore
      }
    } catch (err: any) {
      console.warn("AI Study Digest generated with fallback:", err);
      setDigest(DEFAULT_DIGEST);
    } finally {
      setLoading(false);
    }
  };

  const toggleTopicCompleted = (index: number) => {
    setCompletedTopicIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleCopyDigest = () => {
    const text = `🎯 Daily AI Study Digest for ${student.name} (${new Date().toLocaleDateString()})
Summary: ${digest.summary}
Target: ${digest.dailyTarget}
Focus Areas:
${digest.focusAreas.map((f, i) => `${i + 1}. [${f.chapter}] ${f.topic} (${f.recommendedMinutes}m): ${f.actionableAdvice}`).join("\n")}
Exam Tip: ${digest.quickTip}
— ${digest.motivationalKicker}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // =========================================================================
  // VIEW 1: UNPAID / PENDING STUDENT -> "DEMO HUB OF FREE USER"
  // =========================================================================
  if (!isPaidAndActive) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-6">
          {/* Header Row: Demo Hub Indicator */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded-2xl border border-amber-200 dark:border-amber-800/80">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    Demo Hub of Free User
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    Payment Pending
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Complete your course fee payment to unlock the full AI Study Digest & unrestricted student features.
                </p>
              </div>
            </div>

            {/* Quick Fee Badge */}
            <div className="text-right sm:border-l sm:border-slate-200 sm:dark:border-slate-800 sm:pl-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Course Fee Due</span>
              <span className="text-lg font-black text-slate-900 dark:text-white font-mono tabular-nums">
                {courseFee.toLocaleString()} BDT
              </span>
            </div>
          </div>

          {/* Locked Demo Preview with Interactive Blurred Cards */}
          <div className="relative rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-950 dark:to-slate-900/50 overflow-hidden">
            
            {/* Lock Overlay Callout */}
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[3px] z-10 flex flex-col items-center justify-center p-6 text-center">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 text-indigo-600 mb-3">
                <Sparkles className="h-6 w-6 text-indigo-600 animate-pulse" />
              </div>
              <h4 className="text-base sm:text-lg font-black text-white max-w-md">
                Unlock Full AI Study Digest & Premium Student Features
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg mt-1.5 leading-relaxed">
                As a free/pending user, you are currently viewing the demo preview. Once course fee payment is completed, the system unlocks:
              </p>
              <ul className="text-xs text-slate-200 flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2.5 max-w-md">
                <li>✓ Daily Personalized AI Study Digest</li>
                <li>✓ 1-Hour Live Classroom Google Meet</li>
                <li>✓ Digital Student QR Pass</li>
                <li>✓ Official Exam Verification</li>
              </ul>

              {/* Action Buttons to Pay */}
              <div className="flex flex-col sm:flex-row items-center gap-3 mt-5">
                {onOpenPayment && (
                  <button
                    type="button"
                    onClick={onOpenPayment}
                    className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center gap-2 cursor-pointer"
                  >
                    <CreditCard className="h-4 w-4" />
                    Pay {courseFee.toLocaleString()} BDT via SSLCommerz
                  </button>
                )}
                {onOpenPayment && (
                  <button
                    type="button"
                    onClick={onOpenPayment}
                    className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl backdrop-blur-sm border border-white/20 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Banknote className="h-4 w-4" />
                    Pay via Cash / Hotline
                  </button>
                )}
              </div>
            </div>

            {/* Blurred Background Content (Simulating Full Digest) */}
            <div className="opacity-40 filter blur-[2px] select-none pointer-events-none space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Daily AI Progress Synthesis
                </span>
                <span className="text-[11px] font-mono text-slate-400">Targeting GPA-5 (80%+ Marks)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {DEFAULT_DIGEST.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {DEFAULT_DIGEST.focusAreas.map((f, i) => (
                  <div key={i} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold text-indigo-600">{f.chapter}</span>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">{f.topic}</h5>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{f.actionableAdvice}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Hotline & Joypurhat Cash Desk Footer Notice */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-cyan-600 shrink-0" />
              <span>
                Need admission assistance? Direct Desk Hotline: <strong className="text-slate-900 dark:text-white font-mono select-all">01637029151</strong> / <strong className="text-slate-900 dark:text-white font-mono select-all">01725920977</strong>
              </span>
            </div>
            <span className="text-slate-400 text-[11px] font-semibold">Joypurhat Private Batch Campus</span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE PAID STUDENT -> FULL UNRESTRICTED AI STUDY DIGEST
  // =========================================================================
  return (
    <div className="bg-gradient-to-br from-indigo-50/70 via-white to-cyan-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-indigo-200/80 dark:border-indigo-950/60 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
      {/* Decorative ambient gradient */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-indigo-500/10 via-cyan-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="relative space-y-6">
        {/* Header Row: Title, Model Badge & Regenerate Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-indigo-100 dark:border-slate-800">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-600/20">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                AI Study Digest
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                <Unlock className="h-3 w-3" />
                Premium Active Access
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              Personalized progress synthesis and recommended study focus areas tailored to your HSC batch and recent quiz results.
            </p>
          </div>

          {/* Action Buttons: Regenerate & Copy */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleGenerateDigest}
              disabled={loading}
              className="px-3.5 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              title="Refresh digest using Gemini"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Analyzing Activity..." : "Refresh Digest"}
            </button>

            <button
              type="button"
              onClick={handleCopyDigest}
              className="p-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl transition cursor-pointer"
              title="Copy study digest plan"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <BookOpen className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Personalized Progress Summary Card */}
        <div className="p-4 sm:p-5 bg-white/90 dark:bg-slate-950/80 border border-indigo-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <span className="flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
              <Target className="h-4 w-4 text-indigo-600" />
              Today's Academic Synthesis
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {digest.generatedAt ? `Generated at ${digest.generatedAt}` : "Daily Certified"}
            </span>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
            {digest.summary}
          </p>

          {/* Daily Target Pill Banner */}
          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 font-extrabold rounded-md text-[10px] uppercase">
              Micro-Goal
            </span>
            <strong className="text-slate-800 dark:text-slate-100">{digest.dailyTarget}</strong>
          </div>
        </div>

        {/* Recommended Study Focus Areas for the Day (Tri-Card Grid) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Recommended Study Focus Areas (Click to Check Off)
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              {completedTopicIndices.length} of {digest.focusAreas.length} Completed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {digest.focusAreas.map((area, idx) => {
              const isChecked = completedTopicIndices.includes(idx);
              const priorityColor =
                area.priority === "Essential"
                  ? "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800"
                  : area.priority === "High"
                  ? "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                  : "bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800";

              return (
                <div
                  key={idx}
                  onClick={() => toggleTopicCompleted(idx)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                    isChecked
                      ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800/80"
                      : "bg-white dark:bg-slate-950/70 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 shadow-sm"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-400 font-bold uppercase truncate max-w-[140px]">
                        {area.chapter}
                      </span>
                      <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded border ${priorityColor}`}>
                        {area.priority}
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <div className={`mt-0.5 h-4 w-4 rounded-md border flex items-center justify-center shrink-0 transition ${
                        isChecked
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "border-slate-300 dark:border-slate-600"
                      }`}>
                        {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>

                      <h4 className={`text-xs font-black leading-tight ${
                        isChecked
                          ? "line-through text-slate-400 dark:text-slate-500"
                          : "text-slate-900 dark:text-white"
                      }`}>
                        {area.topic}
                      </h4>
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                      {area.actionableAdvice}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {area.recommendedMinutes} Minutes
                    </span>
                    <span className={isChecked ? "text-emerald-600 font-bold" : "text-indigo-600 font-bold"}>
                      {isChecked ? "Completed" : "Focus Now"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Tip & Teacher Motivational Kicker Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Box 1: Quick Exam Tip */}
          <div className="p-4 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 rounded-2xl space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-amber-700 dark:text-amber-400 tracking-wider flex items-center gap-1">
              <Lightbulb className="h-3 w-3" />
              Board Exam Strategy Tip
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {digest.quickTip}
            </p>
          </div>

          {/* Box 2: Teacher Encouragement */}
          <div className="p-4 bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-900/40 rounded-2xl space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-indigo-700 dark:text-indigo-400 tracking-wider flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              Instructor's Daily Encouragement
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
              "{digest.motivationalKicker}"
            </p>
          </div>
        </div>

        {/* Bottom Shortcut to Boost Practice in AI Q&A Studio */}
        {onOpenQnA && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              Ready to test your understanding on today's focus topics?
            </span>
            <button
              type="button"
              onClick={onOpenQnA}
              className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              Open AI Q&A Studio Practice
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
