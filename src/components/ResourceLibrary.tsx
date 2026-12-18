import React from 'react';
import { BOOKS } from '../data/coursesAndBooks';
import { BookOpen, FileText, Download, ExternalLink } from 'lucide-react';

export default function ResourceLibrary() {
  return (
    <div className="space-y-8 p-6 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-200">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">Resource Library</h2>
      
      {BOOKS.map((book) => (
        <div key={book.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-20 rounded-xl bg-gradient-to-br from-indigo-600/20 to-cyan-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
              {book.coverImage ? (
                <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover rounded-xl" />
              ) : (
                <BookOpen className="h-7 w-7 text-cyan-500" />
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{book.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm">By {book.writer}</p>
            </div>
          </div>
          
          <div className="space-y-4">
            {book.chapters.map((chapter) => (
              <div key={chapter.chapterNo} className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-slate-100">Chapter {chapter.chapterNo}: {chapter.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">Topics: {chapter.topics.join(', ')}</p>
                </div>
                <a 
                  href={chapter.pdfUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-bold text-white transition"
                >
                  <Download className="h-4 w-4" />
                  PDF
                </a>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
