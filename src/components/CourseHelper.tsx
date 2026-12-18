import React, { useState, useEffect, useRef } from 'react';
import { Course } from '../types';
import { Send, Bot, User, Loader2 } from 'lucide-react';

interface Props {
  course: Course | undefined;
  onBack: () => void;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function CourseHelper({ course, onBack }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: `Hi! I'm your AI Course Helper for ${course?.title || 'your course'}. How can I help you with your studies today?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      // Build context from course
      let context = '';
      if (course) {
        context = `Course Title: ${course.title}\nDescription: ${course.description}\nCategory: ${course.category}\nSyllabus: ${course.syllabus}`;
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages.slice(1), // Exclude the initial greeting from history sent to model (optional, but good practice if greeting is not from model)
          context,
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to fetch response');
      }
      const data = await response.json();
      
      setMessages(prev => [...prev, { role: 'model', text: data.text }]);
    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: `Sorry, I encountered an error: ${error.message || 'Please try again later.'}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 h-[600px] flex flex-col shadow-2xl relative overflow-hidden">
      <div className="absolute inset-0 bg-indigo-500/5 pointer-events-none" />
      
      <div className="flex items-center justify-between mb-6 border-b border-slate-200 dark:border-slate-800 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 dark:bg-indigo-600/20 p-2 rounded-xl text-indigo-600 dark:text-indigo-400">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">AI Course Helper</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{course?.title}</p>
          </div>
        </div>
        <button 
          onClick={onBack} 
          className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-300 rounded-lg text-sm font-bold transition"
        >
          Back
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 relative z-10 custom-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 text-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-2xl p-4 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-bl-none flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
              Thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="relative z-10 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a question about the course..."
          className="flex-1 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl p-4 text-sm border border-slate-200 dark:border-slate-800 focus:border-indigo-500 outline-none transition"
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="px-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition"
        >
          <Send className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
