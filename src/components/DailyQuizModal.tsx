import React, { useState, useEffect } from 'react';
import { Student, IctQuestion, LeaderboardEntry } from '../types';
import { subscribeToIctQuestions, subscribeToLeaderboard, upsertLeaderboardEntry, addQuizScore } from '../lib/firestoreService';
import { Trophy, Award, Clock, CheckCircle2, XCircle, Sparkles, X, ChevronRight, Flame, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DailyQuizModalProps {
  student: Student;
  onClose: () => void;
}

export default function DailyQuizModal({ student, onClose }: DailyQuizModalProps) {
  const [questions, setQuestions] = useState<IctQuestion[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'quiz' | 'leaderboard'>('quiz');

  // Quiz active states
  const [quizQuestions, setQuizQuestions] = useState<IctQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(60);
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const unsubQ = subscribeToIctQuestions((list) => {
      setQuestions(list);
    });
    const unsubL = subscribeToLeaderboard((list) => {
      setLeaderboard(list);
    });
    return () => {
      unsubQ();
      unsubL();
    };
  }, []);

  // Initialize randomized quiz once questions are loaded
  useEffect(() => {
    if (questions.length > 0 && quizQuestions.length === 0) {
      startNewQuiz(questions);
    }
  }, [questions]);

  // Timer countdown
  useEffect(() => {
    let timer: any;
    if (!isFinished && activeTab === 'quiz' && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0 && !isFinished && activeTab === 'quiz') {
      handleSubmitQuiz();
    }
    return () => clearTimeout(timer);
  }, [timeLeft, isFinished, activeTab]);

  const startNewQuiz = (allQs: IctQuestion[]) => {
    // Filter questions that have options or convert knowledge items to quiz format
    const validQuestions = allQs.filter(q => q.options && q.options.length > 0 && q.correctOptionIndex !== undefined);
    
    // If not enough MCQ questions, let's create dynamic fallback MCQ options for knowledge questions
    let pool = [...validQuestions];
    if (pool.length < 5) {
      // supplement with knowledge questions mapped to generic MCQ if needed
      allQs.forEach(q => {
        if (!pool.some(p => p.id === q.id)) {
          pool.push({
            ...q,
            options: q.options || ["True", "False", "Partially True", "None"],
            correctOptionIndex: q.correctOptionIndex !== undefined ? q.correctOptionIndex : 0
          });
        }
      });
    }

    // Shuffle and pick 5
    const shuffled = pool.sort(() => 0.5 - Math.random()).slice(0, 5);
    setQuizQuestions(shuffled);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setTimeLeft(75);
    setIsFinished(false);
    setScore(0);
  };

  const handleSelectOption = (optionIdx: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentIndex]: optionIdx
    }));
  };

  const handleNext = () => {
    if (currentIndex < quizQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      handleSubmitQuiz();
    }
  };

  const handleSubmitQuiz = async () => {
    setIsFinished(true);
    let correctCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctOptionIndex) {
        correctCount++;
      }
    });
    setScore(correctCount);

    // Save to Firestore student record & leaderboard
    setIsSaving(true);
    try {
      await addQuizScore(student.id, `daily-quiz-${Date.now()}`, correctCount, quizQuestions.length);
      
      const accuracy = Math.round((correctCount / (quizQuestions.length || 1)) * 100);
      
      // Calculate updated stats for leaderboard
      const existingEntry = leaderboard.find(l => l.studentId === student.id);
      const prevAnswered = existingEntry ? existingEntry.questionsAnswered : 0;
      const totalAnswered = prevAnswered + quizQuestions.length;

      await upsertLeaderboardEntry({
        studentId: student.id,
        studentName: student.name,
        rollNo: student.rollNo,
        questionsAnswered: totalAnswered,
        accuracy: accuracy
      });
    } catch (e) {
      console.error("Error saving quiz score / leaderboard:", e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-slate-900 border border-indigo-500/30 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl shadow-indigo-500/20 text-slate-100 relative overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                Daily ICT Quick Quiz & Leaderboard
                <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-extrabold uppercase rounded-full">AI Powered</span>
              </h3>
              <p className="text-xs text-slate-400">Test your HSC ICT board preparation with randomized questions</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="h-9 w-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800 my-6">
          <button
            onClick={() => setActiveTab('quiz')}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
              activeTab === 'quiz' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Daily Challenge Quiz
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
              activeTab === 'leaderboard' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Trophy className="h-4 w-4" />
            Student Leaderboard
          </button>
        </div>

        {/* Content area */}
        <div className="flex-grow overflow-y-auto pr-1">
          {activeTab === 'quiz' ? (
            <div>
              {quizQuestions.length === 0 ? (
                <div className="py-16 text-center text-slate-400">
                  <div className="animate-spin h-8 w-8 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto mb-3" />
                  Loading randomized questions from AI Q&A database...
                </div>
              ) : isFinished ? (
                <div className="text-center py-8 space-y-6">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-emerald-500 p-1 mx-auto shadow-xl shadow-indigo-500/20 flex items-center justify-center">
                    <div className="w-full h-full bg-slate-900 rounded-full flex flex-col items-center justify-center">
                      <span className="text-3xl font-extrabold text-white">{score}/{quizQuestions.length}</span>
                      <span className="text-[10px] text-indigo-400 font-bold uppercase">Correct</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xl font-bold text-white">Quiz Completed Successfully! 🎉</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      {score === quizQuestions.length ? "Outstanding! You got a perfect score!" : "Great effort! Your score and leaderboard standing have been updated."}
                    </p>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-left space-y-3">
                    <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Question Review:</h5>
                    {quizQuestions.map((q, idx) => {
                      const userAns = selectedAnswers[idx];
                      const isCorrect = userAns === q.correctOptionIndex;
                      return (
                        <div key={idx} className="text-xs p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                          <div className="flex items-center justify-between font-semibold text-white">
                            <span>Q{idx + 1}. {q.questionText}</span>
                            {isCorrect ? (
                              <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Correct</span>
                            ) : (
                              <span className="text-rose-400 flex items-center gap-1"><XCircle className="h-3.5 w-3.5" /> Incorrect</span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">
                            Your answer: <span className="text-slate-200">{userAns !== undefined && q.options ? q.options[userAns] : "Not answered"}</span>
                            {!isCorrect && q.options && q.correctOptionIndex !== undefined && (
                              <span className="ml-2 text-emerald-400">| Correct: {q.options[q.correctOptionIndex]}</span>
                            )}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      onClick={() => startNewQuiz(questions)}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-indigo-600/20"
                    >
                      Take Another Quiz
                    </button>
                    <button
                      onClick={onClose}
                      className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition"
                    >
                      Back to Dashboard
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Quiz Header info */}
                  <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Question {currentIndex + 1} of {quizQuestions.length}</span>
                      <h4 className="text-sm font-bold text-white">Chapter {quizQuestions[currentIndex].chapterNo} • {quizQuestions[currentIndex].type}</h4>
                    </div>
                    <div className={`flex items-center gap-1.5 font-mono font-bold text-sm px-3 py-1.5 rounded-xl border ${
                      timeLeft < 15 ? 'bg-rose-950/40 border-rose-900 text-rose-400 animate-pulse' : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}>
                      <Clock className="h-4 w-4" />
                      {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                    </div>
                  </div>

                  {/* Question Prompt */}
                  <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
                    <h4 className="text-base font-bold text-white leading-relaxed">
                      {quizQuestions[currentIndex].questionText}
                    </h4>

                    {/* Options */}
                    <div className="space-y-2.5 pt-2">
                      {quizQuestions[currentIndex].options?.map((opt, optIdx) => {
                        const isSelected = selectedAnswers[currentIndex] === optIdx;
                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleSelectOption(optIdx)}
                            className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-medium transition flex items-center gap-3 ${
                              isSelected 
                                ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md shadow-indigo-600/10' 
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                            }`}
                          >
                            <div className={`h-6 w-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                              isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {String.fromCharCode(65 + optIdx)}
                            </div>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Navigation Footer */}
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-xs text-slate-400">
                      Select the most appropriate option above
                    </span>
                    <button
                      onClick={handleNext}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-indigo-600/20 flex items-center gap-1.5"
                    >
                      <span>{currentIndex < quizQuestions.length - 1 ? "Next Question" : "Finish & Submit Quiz"}</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-amber-400" />
                    HSC ICT Student Leaderboard
                  </h4>
                  <p className="text-xs text-slate-400">Rankings based on total quiz accuracy and participation</p>
                </div>
                <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-xs font-bold flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5" /> Live Ranking
                </div>
              </div>

              {leaderboard.length === 0 ? (
                <div className="py-16 text-center text-slate-400 bg-slate-950 rounded-2xl border border-slate-800">
                  <Trophy className="h-8 w-8 text-slate-600 mx-auto mb-2 animate-bounce" />
                  No leaderboard entries yet. Be the first to take a daily quiz!
                </div>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((entry, index) => {
                    const isCurrentStudent = entry.studentId === student.id;
                    return (
                      <div 
                        key={entry.studentId}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between transition ${
                          isCurrentStudent 
                            ? 'bg-indigo-950/40 border-indigo-500/50 shadow-md shadow-indigo-500/10' 
                            : 'bg-slate-950 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 ${
                            index === 0 ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30' :
                            index === 1 ? 'bg-slate-300 text-slate-950' :
                            index === 2 ? 'bg-amber-700 text-white' : 'bg-slate-800 text-slate-400'
                          }`}>
                            #{index + 1}
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                              {entry.studentName}
                              {isCurrentStudent && <span className="px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 text-[9px] rounded font-bold uppercase">You</span>}
                            </h5>
                            <p className="text-[11px] text-slate-400">{entry.rollNo || "HSC-2026-ICT"}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-right">
                          <div>
                            <span className="text-[10px] text-slate-400 block uppercase">Answered</span>
                            <span className="text-xs font-bold text-slate-200">{entry.questionsAnswered} Qs</span>
                          </div>
                          <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                            <span className="text-[10px] text-emerald-400 block uppercase">Accuracy</span>
                            <span className="text-xs font-bold text-emerald-300">{entry.accuracy}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-[11px] text-slate-400">
          <span>Logged in as: <strong className="text-white">{student.name}</strong></span>
          <button 
            onClick={onClose}
            className="text-indigo-400 hover:text-indigo-300 font-bold transition"
          >
            Close Portal
          </button>
        </div>
      </motion.div>
    </div>
  );
}
