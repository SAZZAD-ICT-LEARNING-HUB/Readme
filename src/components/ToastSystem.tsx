import React, { useState, useEffect } from 'react';
import { BellRing, BookOpen, X, Sparkles, CheckCircle2, ChevronRight, Tv } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { subscribeToSchedules } from '../lib/firestoreService';
import { ClassSchedule } from '../types';

interface ToastMessage {
  id: string;
  title: string;
  description: string;
  type: 'announcement' | 'material' | 'live';
  timestamp: string;
  link?: string;
}

interface ToastSystemProps {
  setActiveTab: (tab: string) => void;
}

export default function ToastSystem({ setActiveTab }: ToastSystemProps) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [prevSchedulesLength, setPrevSchedulesLength] = useState<number | null>(null);

  // Subscribe to schedules to detect new admin announcements / live classes
  useEffect(() => {
    const unsubscribe = subscribeToSchedules((schedules) => {
      if (prevSchedulesLength !== null && schedules.length > prevSchedulesLength) {
        // New schedule added!
        const newest = schedules[schedules.length - 1];
        const newToast: ToastMessage = {
          id: `toast-${Date.now()}`,
          title: newest.status === "Live" ? "🔴 Live Class Started by Sazzad Sir!" : "📢 New Class Schedule Posted!",
          description: `${newest.topic} (Course: ${newest.courseId}) on ${newest.date} at ${newest.time}`,
          type: newest.status === "Live" ? "live" : "announcement",
          timestamp: "Just now",
          link: newest.meetingLink
        };
        triggerToast(newToast);
      }
      setPrevSchedulesLength(schedules.length);
    });

    return () => unsubscribe();
  }, [prevSchedulesLength]);

  const triggerToast = (toast: ToastMessage) => {
    setToasts(prev => [toast, ...prev].slice(0, 3)); // Keep max 3 toasts
    // Auto remove after 7 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toast.id));
    }, 7000);
  };

  // Expose global window helper for manual toast triggering (e.g., when study materials are downloaded or admin posts material)
  useEffect(() => {
    (window as any).__triggerSazzadToast = (title: string, description: string, type: 'announcement' | 'material' | 'live' = 'announcement') => {
      triggerToast({
        id: `toast-${Date.now()}`,
        title,
        description,
        type,
        timestamp: "Just now"
      });
    };
  }, []);

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full px-4 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="pointer-events-auto bg-slate-900/95 backdrop-blur-xl border border-indigo-500/30 rounded-2xl p-4 shadow-2xl shadow-indigo-500/10 text-slate-100 flex items-start gap-3 relative overflow-hidden"
          >
            {/* Top glowing accent line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400" />

            <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
              toast.type === 'live' 
                ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse' 
                : toast.type === 'material'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
            }`}>
              {toast.type === 'live' ? <Tv className="h-5 w-5" /> : toast.type === 'material' ? <BookOpen className="h-5 w-5" /> : <BellRing className="h-5 w-5" />}
            </div>

            <div className="flex-grow space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-400">{toast.timestamp}</span>
                <button
                  onClick={() => dismissToast(toast.id)}
                  className="text-slate-400 hover:text-white transition p-1"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <h4 className="text-xs font-bold text-white leading-snug">{toast.title}</h4>
              <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">{toast.description}</p>

              <div className="pt-2 flex items-center gap-2">
                {toast.link ? (
                  <a
                    href={toast.link}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-md shadow-red-600/20"
                  >
                    <span>Join Class Now</span>
                    <ChevronRight className="h-3 w-3" />
                  </a>
                ) : (
                  <button
                    onClick={() => {
                      setActiveTab('portal');
                      dismissToast(toast.id);
                    }}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-md shadow-indigo-600/20"
                  >
                    <span>View in Student Portal</span>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
