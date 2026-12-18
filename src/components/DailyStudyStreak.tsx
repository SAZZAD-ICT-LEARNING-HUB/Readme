import React, { useState, useEffect, useMemo } from "react";
import { Student, StudyStreakData } from "../types";
import { recordStudentStudyStreak } from "../lib/firestoreService";
import { 
  Flame, 
  Sparkles, 
  CheckCircle2, 
  Bot, 
  ChevronRight, 
  Calendar, 
  Award, 
  Zap,
  Info
} from "lucide-react";

interface DailyStudyStreakProps {
  student?: Student | null;
  onOpenQnA?: () => void;
  compact?: boolean;
  className?: string;
}

export default function DailyStudyStreak({
  student,
  onOpenQnA,
  compact = false,
  className = ""
}: DailyStudyStreakProps) {
  // Local state initialized from student's data or localStorage mirror
  const [streakData, setStreakData] = useState<StudyStreakData>(() => {
    if (student?.studyStreak) return student.studyStreak;
    if (student?.id) {
      try {
        const stored = localStorage.getItem(`study_streak_${student.id}`);
        if (stored) return JSON.parse(stored);
      } catch {
        // ignore
      }
    }
    // Default fallback starting state for active learner
    const today = new Date().toISOString().split("T")[0];
    return {
      count: 4,
      lastActiveDate: today,
      longestStreak: 7,
      streakHistory: [today],
      lastActivityType: "login",
      lastActivityTimestamp: new Date().toISOString()
    };
  });

  const [justUpdated, setJustUpdated] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  // Sync state whenever student prop changes
  useEffect(() => {
    if (student?.studyStreak) {
      setStreakData(student.studyStreak);
    } else if (student?.id) {
      try {
        const stored = localStorage.getItem(`study_streak_${student.id}`);
        if (stored) setStreakData(JSON.parse(stored));
      } catch {
        // ignore
      }
    }
  }, [student]);

  // Listen to custom window event dispatched when AI Q&A interaction or login occurs
  useEffect(() => {
    const handleStreakUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ studentId: string; streak: StudyStreakData }>;
      if (!customEvent.detail) return;
      if (!student || customEvent.detail.studentId === student.id || !customEvent.detail.studentId) {
        setStreakData(customEvent.detail.streak);
        setJustUpdated(true);
        setTimeout(() => setJustUpdated(false), 3000);
      }
    };

    window.addEventListener("student_study_streak_updated", handleStreakUpdate);
    return () => {
      window.removeEventListener("student_study_streak_updated", handleStreakUpdate);
    };
  }, [student]);

  // Today check
  const todayStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const isActiveToday = streakData.lastActiveDate === todayStr;

  // Streak Milestones
  const currentCount = streakData.count || 1;
  const milestone = useMemo(() => {
    if (currentCount >= 30) {
      return { level: "HSC Board Legend", target: 50, desc: "Master level consistency" };
    }
    if (currentCount >= 14) {
      return { level: "14-Day Inferno", target: 30, desc: "2+ weeks of non-stop learning" };
    }
    if (currentCount >= 7) {
      return { level: "7-Day Blaze", target: 14, desc: "Full week momentum achieved" };
    }
    if (currentCount >= 3) {
      return { level: "3-Day Flame", target: 7, desc: "Building powerful study habits" };
    }
    return { level: "Spark Ignited", target: 3, desc: "Starting your streak journey" };
  }, [currentCount]);

  const progressToNext = Math.min(100, Math.round((currentCount / milestone.target) * 100));

  // Past 7 Days calculation for weekly indicators
  const past7Days = useMemo(() => {
    const days = [];
    const historySet = new Set(streakData.streakHistory || []);
    if (streakData.lastActiveDate) {
      historySet.add(streakData.lastActiveDate);
    }

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const dayName = d.toLocaleDateString("en-US", { weekday: "narrow" });
      const dayNum = d.getDate();
      const isToday = i === 0;
      const isPast = i > 0;
      // Mark active if in history or if today and isActiveToday
      const isActive = historySet.has(dateStr) || (isToday && isActiveToday) || (isPast && i < currentCount);

      days.push({
        dateStr,
        dayName,
        dayNum,
        isToday,
        isActive
      });
    }
    return days;
  }, [streakData, isActiveToday, currentCount]);

  // Handle manual quick check-in
  const handleQuickCheckin = async () => {
    if (!student?.id) return;
    const updated = await recordStudentStudyStreak(student.id, "manual_checkin", streakData);
    setStreakData(updated);
    setJustUpdated(true);
    setTimeout(() => setJustUpdated(false), 3000);
  };

  // Compact Badge Mode (e.g. for headers or compact cards)
  if (compact) {
    return (
      <div 
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border transition cursor-pointer select-none ${
          isActiveToday
            ? "bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-rose-500/15 border-amber-500/30 text-amber-900 dark:text-amber-200"
            : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
        } ${className}`}
        onClick={() => setShowInfoModal(true)}
        title="Daily Study Streak: Consecutive days of portal login or AI Q&A Studio activity"
      >
        <div className="relative flex items-center justify-center">
          <Flame 
            className={`h-4 w-4 transition-transform duration-300 ${
              isActiveToday 
                ? "text-amber-500 fill-amber-500 animate-pulse scale-110" 
                : "text-slate-400"
            } ${justUpdated ? "scale-125 rotate-6 text-orange-500" : ""}`} 
          />
          {justUpdated && (
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
          )}
        </div>

        <span className="font-mono font-black text-xs tabular-nums">
          {currentCount} {currentCount === 1 ? "Day" : "Days"} Streak
        </span>

        {isActiveToday ? (
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
            <CheckCircle2 className="h-3 w-3" />
            Active
          </span>
        ) : (
          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">
            Needs Activity
          </span>
        )}
      </div>
    );
  }

  // Full Rich Dashboard Card Component
  return (
    <div className={`bg-gradient-to-br from-amber-50/60 via-orange-50/40 to-white dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950 border border-amber-200/80 dark:border-amber-900/40 rounded-3xl p-6 shadow-sm relative overflow-hidden transition-all duration-300 ${className}`}>
      
      {/* Decorative Warm Ambient Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-amber-500/10 via-orange-500/5 to-transparent rounded-full blur-2xl pointer-events-none" />

      <div className="relative space-y-5">
        
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl border transition-all duration-300 ${
              isActiveToday
                ? "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-orange-500/20 border-orange-400/40"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700"
            }`}>
              <Flame className={`h-6 w-6 transition-transform ${isActiveToday ? "fill-white animate-bounce" : ""}`} />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Daily Study Streak
                </span>
                {justUpdated && (
                  <span className="px-2 py-0.5 text-[10px] font-extrabold bg-orange-500 text-white rounded-md animate-pulse">
                    Streak Boosted!
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-2 mt-0.5">
                <h3 className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white tabular-nums tracking-tight">
                  {currentCount} {currentCount === 1 ? "Day" : "Days"}
                </h3>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {milestone.level}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Info & Longest Record */}
          <div className="text-right flex flex-col items-end">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Award className="h-3.5 w-3.5 text-amber-500" />
              <span>Record: <strong className="text-slate-800 dark:text-slate-200 font-mono tabular-nums">{streakData.longestStreak || currentCount}d</strong></span>
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
              Updated on login & AI Q&A
            </span>
          </div>
        </div>

        {/* 7-Day Visual Activity Strip */}
        <div className="p-3 bg-white/80 dark:bg-slate-950/70 border border-amber-100 dark:border-slate-800 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-bold flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-amber-500" />
              Past 7 Days Consistency
            </span>
            <span className="font-mono text-[10px]">
              {isActiveToday ? "Streak safe for today" : "Active session needed today"}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {past7Days.map((d, idx) => (
              <div
                key={idx}
                className={`py-2 px-1 rounded-xl text-center transition flex flex-col items-center justify-between gap-1 border ${
                  d.isActive
                    ? "bg-amber-500/10 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200"
                    : "bg-slate-50 dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-400"
                } ${d.isToday ? "ring-2 ring-amber-500 ring-offset-1 dark:ring-offset-slate-950" : ""}`}
                title={`${d.dateStr}: ${d.isActive ? "Active study session completed" : "No activity recorded"}`}
              >
                <span className="text-[10px] font-bold uppercase">{d.dayName}</span>

                <div className="my-0.5">
                  {d.isActive ? (
                    <Flame className="h-4 w-4 text-amber-500 fill-amber-500" />
                  ) : (
                    <div className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-700" />
                  )}
                </div>

                <span className="text-[10px] font-mono tabular-nums font-bold">
                  {d.dayNum}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Milestone Progress & Activity Context Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300 font-semibold flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              Next Milestone: <strong className="text-amber-600 dark:text-amber-400">{milestone.target} Days</strong>
            </span>
            <span className="text-slate-400 font-mono text-[11px] tabular-nums">
              {currentCount}/{milestone.target} Days ({progressToNext}%)
            </span>
          </div>

          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressToNext}%` }}
            />
          </div>
        </div>

        {/* Status Prompt & Interactive AI Q&A Studio Boost Button */}
        <div className="pt-2 border-t border-amber-200/50 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            {isActiveToday ? (
              <span className="text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Streak preserved today!
              </span>
            ) : (
              <span className="text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-amber-600" />
                Log in or ask a question in AI Q&A Studio to keep your streak!
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span className="text-[11px] text-slate-400 capitalize">
              Last: {streakData.lastActivityType ? streakData.lastActivityType.replace("_", " ") : "login"}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenQnA && (
              <button
                type="button"
                onClick={onOpenQnA}
                className="px-3.5 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Bot className="h-3.5 w-3.5" />
                Boost in AI Q&A Studio
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}

            {!isActiveToday && (
              <button
                type="button"
                onClick={handleQuickCheckin}
                className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                title="Log daily check-in"
              >
                Check In Today
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Info Modal on Click */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-amber-500 fill-amber-500" />
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">Daily Study Streak Rules</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowInfoModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                &times;
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Your Daily Study Streak tracks consecutive days of academic engagement in Sazzad Learning HUB.
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                <strong className="text-slate-900 dark:text-white block font-bold">How to update your streak:</strong>
                <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-1">
                  <li>Log in to your Student Portal each day.</li>
                  <li>Ask or search any ICT Board Question in the AI Q&A Studio.</li>
                  <li>Submit chapter assignments or take daily quick quizzes.</li>
                </ul>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl text-amber-800 dark:text-amber-300 text-[11px]">
                Students maintaining a 14+ day streak earn merit recognition and special revision bonus materials!
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInfoModal(false)}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
