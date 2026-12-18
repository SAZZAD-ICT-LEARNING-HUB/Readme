import React, { useState, useEffect } from "react";
import { 
  Megaphone, 
  Calendar, 
  Tv, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink, 
  Sparkles, 
  Eye, 
  EyeOff,
  BellRing,
  BookOpen,
  Code
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { subscribeToSchedules } from "../lib/firestoreService";
import { ClassSchedule } from "../types";

interface AnnouncementBannerProps {
  setActiveTab: (tab: string) => void;
}

interface AnnouncementItem {
  id: string;
  type: "live" | "upcoming" | "info" | "promo";
  badgeText: string;
  title: string;
  message: string;
  actionText?: string;
  onAction?: () => void;
  link?: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  icon: React.ComponentType<any>;
}

export default function AnnouncementBanner({ setActiveTab }: AnnouncementBannerProps) {
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // 1. Subscribe to Firestore Class Schedules in real-time
  useEffect(() => {
    const unsubscribe = subscribeToSchedules((data) => {
      // Filter out completed schedules, only keep Live and Upcoming
      const activeSchedules = data.filter(
        (sched) => sched.status === "Live" || sched.status === "Upcoming"
      ).map((sched) => {
        if (sched.topic === "HTML Forms & Custom Tables for Board Exam Practical Questions") {
          return { ...sched, topic: "Join online class by schedule." };
        }
        return sched;
      });
      setSchedules(activeSchedules);
    });
    return () => unsubscribe();
  }, []);

  // 2. Build announcements list (dynamic schedules + static info updates)
  const announcements: AnnouncementItem[] = [];

  // Add live class schedules from Firestore (only live class is included)
  schedules.forEach((sched) => {
    if (sched.status === "Live") {
      announcements.push({
        id: `sched-${sched.id}`,
        type: "live",
        badgeText: "🔴 Live Class",
        title: sched.topic,
        message: "The interactive online session is live right now! Join instantly to participate in real-time coding.",
        actionText: "Click here & Meet online class.",
        link: sched.meetingLink,
        colorClass: "text-red-400 font-bold tracking-wider",
        bgClass: "bg-red-950/40 backdrop-blur-md",
        borderClass: "border-red-500/30",
        icon: Tv,
      });
    }
  });

  // Add static rich announcements (only Admissions Open included)
  announcements.push(
    {
      id: "ann-admission",
      type: "promo",
      badgeText: "📢 Admissions Open",
      title: "HSC ICT Academic Full Syllabus for newcomer student HSC 2028 Batch and Running Student for HSC 2027.",
      message: "Completed HSC ICT Full Syllabus with every concept clarity method Learning system.",
      actionText: "Explore Syllabus & Enroll",
      onAction: () => setActiveTab("courses"),
      colorClass: "text-amber-400 font-semibold",
      bgClass: "bg-amber-950/10 backdrop-blur-md",
      borderClass: "border-amber-500/20",
      icon: Megaphone,
    }
  );

  // 3. Autoplay rotation logic
  useEffect(() => {
    if (isPaused || isCollapsed || announcements.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [isPaused, isCollapsed, announcements.length]);

  // Handle wraps / resets when schedules size changes dynamically
  useEffect(() => {
    if (currentIndex >= announcements.length) {
      setCurrentIndex(0);
    }
  }, [announcements.length, currentIndex]);

  if (announcements.length === 0) return null;

  const current = announcements[currentIndex] || announcements[0];
  const IconComponent = current.icon;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + announcements.length) % announcements.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % announcements.length);
  };

  return (
    <div id="announcement-banner-container" className="w-full bg-slate-950 border-b border-slate-900 transition-all duration-300">
      {isCollapsed ? (
        // Mini collapsed ribbon trigger
        <div className="max-w-7xl mx-auto px-4 py-2 flex justify-between items-center text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <BellRing className="h-4 w-4 text-indigo-400 animate-swing" />
            <span className="font-semibold text-slate-300">
              {schedules.some(s => s.status === "Live") ? (
                <span className="text-red-400 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 bg-red-500 rounded-full animate-ping" />
                  🔴 Interactive class is currently LIVE!
                </span>
              ) : (
                `Sazzad Learning HUB has ${announcements.length} updates for you.`
              )}
            </span>
          </div>
          <button
            id="banner-btn-expand"
            onClick={() => setIsCollapsed(false)}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-cyan-400 hover:text-cyan-300 bg-slate-900 border border-slate-800 rounded-md hover:bg-slate-800 transition"
          >
            <Eye className="h-3 w-3" />
            Show Announcements
          </button>
        </div>
      ) : (
        // Main high fidelity rich dynamic carousel
        <div 
          className={`relative border-l-4 transition-colors duration-500 ${
            current.type === 'live' ? 'border-red-500' : 'border-indigo-500'
          }`}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className={`py-4 sm:py-5 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto ${current.bgClass}`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Core Content Layout with Left-hand slider transition */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center flex-wrap gap-2 sm:gap-3 mb-2">
                  {/* Badge */}
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border ${
                    current.type === 'live' 
                      ? 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_12px_rgba(239,68,68,0.25)] animate-pulse' 
                      : current.type === 'upcoming'
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                      : current.type === 'promo'
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                  }`}>
                    <IconComponent className={`h-3 w-3 ${current.type === 'live' ? 'animate-bounce' : ''}`} />
                    {current.badgeText}
                  </span>

                  {/* Bullet indicator e.g. 1 of 4 */}
                  <span className="text-[11px] text-slate-500 font-medium font-mono">
                    ({currentIndex + 1} of {announcements.length})
                  </span>

                  {current.type === 'live' && (
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                  )}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="space-y-1"
                  >
                    <h4 className="text-sm sm:text-base font-extrabold text-white tracking-tight flex items-center gap-1.5">
                      {current.title}
                      {current.type === 'promo' && <Sparkles className="h-4 w-4 text-amber-400 animate-spin-slow" />}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-4xl font-normal">
                      {current.message}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Action and Navigation button column */}
              <div className="flex flex-row md:flex-row items-center gap-3 self-start md:self-center">
                
                {/* Custom CTA Action Button */}
                {(current.link || current.onAction) && (
                  <div id={`banner-cta-${current.id}`}>
                    {current.link ? (
                      <a
                        href={current.link}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg text-white bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 shadow-md shadow-red-500/20 transition-all duration-200"
                      >
                        {current.actionText}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <button
                        onClick={current.onAction}
                        className={`flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg text-white transition-all duration-200 shadow-md ${
                          current.type === 'upcoming'
                            ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-cyan-500/10'
                            : current.type === 'promo'
                            ? 'bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 shadow-amber-500/10'
                            : 'bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 shadow-indigo-500/10'
                        }`}
                      >
                        {current.actionText}
                      </button>
                    )}
                  </div>
                )}

                {/* Left/Right Carousel Controls */}
                {announcements.length > 1 && (
                  <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                    <button
                      id="banner-btn-prev"
                      onClick={handlePrev}
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition"
                      title="Previous update"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <div className="h-4 w-[1px] bg-slate-800 mx-0.5" />
                    <button
                      id="banner-btn-next"
                      onClick={handleNext}
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition"
                      title="Next update"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Collapse / Hide button */}
                <button
                  id="banner-btn-collapse"
                  onClick={() => setIsCollapsed(true)}
                  className="p-2 text-slate-500 hover:text-slate-300 bg-slate-900 border border-slate-800/80 rounded-lg transition"
                  title="Collapse Announcements"
                >
                  <EyeOff className="h-4 w-4" />
                </button>

              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
