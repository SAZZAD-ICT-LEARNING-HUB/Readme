import React, { useState } from 'react';
import { Send, X, AlertTriangle } from 'lucide-react';
import { Student } from '../types';

interface Props {
  students: Student[];
  onClose: () => void;
}

export default function SMSModal({ students, onClose }: Props) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSend = async () => {
    if (!message.trim()) return;
    setIsSending(true);
    setStatus('idle');
    try {
      // Collect valid numbers
      const phoneNumbers = students
        .map(s => s.phone)
        .filter(p => p && p.trim() !== '');

      const response = await fetch('/api/send-sms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumbers,
          message
        })
      });
      
      if (!response.ok) throw new Error('Failed to send SMS');
      setStatus('success');
      setTimeout(() => onClose(), 2000);
    } catch (error) {
      console.error("SMS Error:", error);
      setStatus('error');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Send className="h-5 w-5" />
            Send SMS Broadcast
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-300">
              This message will be sent to <strong>{students.length}</strong> students. Ensure your Twilio credentials are set in the environment variables.
            </p>
          </div>
          
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full bg-slate-950 text-white rounded-xl p-3 text-sm border border-slate-800 focus:border-indigo-500 outline-none"
            placeholder="e.g., Tomorrow's class is cancelled."
            rows={4}
          />
          
          {status === 'success' && <p className="text-emerald-400 text-sm font-bold">SMS Sent Successfully!</p>}
          {status === 'error' && <p className="text-red-400 text-sm font-bold">Failed to send SMS. Check console or credentials.</p>}

          <button
            onClick={handleSend}
            disabled={isSending || !message.trim()}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            {isSending ? 'Sending...' : 'Send to All Students'}
          </button>
        </div>
      </div>
    </div>
  );
}
