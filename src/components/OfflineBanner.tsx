import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function OfflineBanner() {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [showReconnected, setShowReconnected] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowReconnected(true);
      setTimeout(() => setShowReconnected(false), 4000);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showReconnected) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        className={`fixed top-0 left-0 right-0 z-50 py-2 px-4 text-center text-xs font-bold flex items-center justify-center gap-2 shadow-lg ${
          !isOnline 
            ? 'bg-amber-600 text-slate-950' 
            : 'bg-emerald-600 text-white'
        }`}
      >
        {!isOnline ? (
          <>
            <WifiOff className="h-4 w-4 shrink-0 animate-pulse" />
            <span>You are currently offline. Student Portal and Q&A Studio are running on cached offline mode.</span>
          </>
        ) : (
          <>
            <Wifi className="h-4 w-4 shrink-0" />
            <span>Connection restored! Syncing with Sazzad ICT Cloud...</span>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
