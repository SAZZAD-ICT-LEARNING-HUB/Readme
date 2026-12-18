import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { addQuizScore } from '../lib/firestoreService';
import { CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';

interface Quiz {
  id: string;
  topic: string;
  questions: { question: string; options: string[]; answer: number }[];
  timeLimitSeconds: number;
}

const QUIZZES: Quiz[] = [
  {
    id: "quiz-1",
    topic: "Number Systems",
    timeLimitSeconds: 60,
    questions: [
      { question: "What is the binary equivalent of 10?", options: ["1010", "1100", "1001", "1011"], answer: 0 },
      { question: "Which base is Hexadecimal?", options: ["2", "8", "10", "16"], answer: 3 },
      { question: "Convert binary 110 to decimal.", options: ["4", "5", "6", "7"], answer: 2 },
    ]
  },
  {
    id: "quiz-2",
    topic: "HTML Basics",
    timeLimitSeconds: 60,
    questions: [
      { question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language", "None of the above"], answer: 0 },
      { question: "Who is making the Web standards?", options: ["Mozilla", "Microsoft", "Google", "The World Wide Web Consortium"], answer: 3 },
    ]
  }
];

interface Props {
  student: Student;
  onBack: () => void;
}

export default function QuizEngine({ student, onBack }: Props) {
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    let timer: any;
    if (selectedQuiz && !isFinished && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0 && selectedQuiz && !isFinished) {
      handleFinish();
    }
    return () => clearTimeout(timer);
  }, [timeLeft, selectedQuiz, isFinished]);

  const startQuiz = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setCurrentQuestionIdx(0);
    setSelectedAnswers(new Array(quiz.questions.length).fill(-1));
    setTimeLeft(quiz.timeLimitSeconds);
    setIsFinished(false);
    setScore(0);
  };

  const handleSelectAnswer = (idx: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIdx] = idx;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIdx < (selectedQuiz?.questions.length || 0) - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = async () => {
    setIsFinished(true);
    let currentScore = 0;
    selectedQuiz?.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) currentScore++;
    });
    setScore(currentScore);
    
    // Save to Firestore
    if (selectedQuiz) {
      await addQuizScore(student.id, selectedQuiz.id, currentScore, selectedQuiz.questions.length);
    }
  };

  if (isFinished && selectedQuiz) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 max-w-2xl mx-auto shadow-2xl text-center">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Quiz Completed!</h2>
        <div className="flex justify-center mb-6">
          <div className="w-32 h-32 rounded-full border-4 border-indigo-500 flex items-center justify-center flex-col">
            <span className="text-4xl font-bold text-indigo-400">{score}</span>
            <span className="text-slate-500 text-sm">out of {selectedQuiz.questions.length}</span>
          </div>
        </div>
        <p className="text-slate-600 dark:text-slate-300 mb-8">
          Your score has been saved to your profile.
        </p>
        <div className="flex justify-center gap-4">
          <button onClick={() => setSelectedQuiz(null)} className="px-6 py-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl font-bold transition">Take Another Quiz</button>
          <button onClick={onBack} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  if (selectedQuiz) {
    const q = selectedQuiz.questions[currentQuestionIdx];
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 max-w-2xl mx-auto shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-200">{selectedQuiz.topic}</h2>
          <div className={`flex items-center gap-2 font-mono font-bold ${timeLeft < 10 ? 'text-red-500 dark:text-red-400' : 'text-slate-600 dark:text-slate-300'}`}>
            <Clock className="h-5 w-5" />
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </div>
        </div>
        
        <div className="mb-8">
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">Question {currentQuestionIdx + 1} of {selectedQuiz.questions.length}</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{q.question}</h3>
        </div>

        <div className="space-y-3 mb-8">
          {q.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectAnswer(idx)}
              className={`w-full text-left p-4 rounded-xl border ${selectedAnswers[currentQuestionIdx] === idx ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'} transition font-medium`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleNext}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition"
          >
            {currentQuestionIdx < selectedQuiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Available Quizzes</h2>
        <button onClick={onBack} className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-sm font-bold transition hover:bg-slate-300 dark:hover:bg-slate-700">Back to Dashboard</button>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {QUIZZES.map(q => (
          <div key={q.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm hover:shadow-md transition">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">{q.topic}</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">{q.questions.length} questions • {q.timeLimitSeconds / 60} mins</p>
            <button onClick={() => startQuiz(q)} className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition">Start Quiz</button>
          </div>
        ))}
      </div>
    </div>
  );
}
