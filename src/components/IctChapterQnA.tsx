import React, { useState, useEffect, useRef } from "react";
import { Student, IctQuestion, LeaderboardEntry } from "../types";
import { subscribeToIctQuestions, addQnaFeedback, subscribeToLeaderboard, upsertLeaderboardEntry, recordStudentStudyStreak } from "../lib/firestoreService";
import { 
  BookOpen, HelpCircle, ArrowLeft, Send, Sparkles, 
  CheckCircle, ChevronRight, MessageSquare, Terminal, RefreshCw, Cpu, Bot,
  Award, Trophy, Zap, Flame, Lock, Unlock, Check, Search, Download, Mic, MicOff,
  ThumbsUp, ThumbsDown
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { jsPDF } from "jspdf";

interface Props {
  student?: Student | null;
  onBack?: () => void;
  onStreakActivity?: () => void;
}

const CHAPTER_NAMES: Record<number, { title: string; subtitle: string; iconBg: string }> = {
  1: { 
    title: "Chapter 1: World & Bangladesh Perspective", 
    subtitle: "তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত", 
    iconBg: "bg-blue-500/10 text-blue-500 border-blue-500/20" 
  },
  2: { 
    title: "Chapter 2: Communication Systems & Networking", 
    subtitle: "কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং", 
    iconBg: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20" 
  },
  3: { 
    title: "Chapter 3: Number Systems & Digital Devices", 
    subtitle: "সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস", 
    iconBg: "bg-purple-500/10 text-purple-500 border-purple-500/20" 
  },
  4: { 
    title: "Chapter 4: Web Design & HTML", 
    subtitle: "ওয়েব ডিজাইন পরিচিতি এবং এইচটিএমএল", 
    iconBg: "bg-amber-500/10 text-amber-500 border-amber-500/20" 
  },
  5: { 
    title: "Chapter 5: Programming Language (C)", 
    subtitle: "প্রোগ্রামিং ভাষা (C Programming)", 
    iconBg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
  },
  6: { 
    title: "Chapter 6: Database Management System", 
    subtitle: "ডাটাবেজ ম্যানেজমেন্ট সিস্টেম (DBMS)", 
    iconBg: "bg-rose-500/10 text-rose-500 border-rose-500/20" 
  }
};

const BADGE_DETAILS: Record<number, { title: string; desc: string; color: string; hoverColor: string; iconBg: string }> = {
  1: { 
    title: "Chapter 1 Master: Global Visionary", 
    desc: "Unlocked by answering all Board questions from Chapter 1 (World & Bangladesh Perspective). This badge highlights your understanding of Biometrics, Artificial Intelligence, Virtual Reality, and global computing paradigms.",
    color: "from-blue-500 to-cyan-500 text-blue-400 border-blue-500/20 shadow-blue-500/10",
    hoverColor: "hover:border-blue-500 hover:shadow-blue-500/20",
    iconBg: "bg-blue-500/10 text-blue-400"
  },
  2: { 
    title: "Chapter 2 Master: Net Architect", 
    desc: "Unlocked by answering all Board questions from Chapter 2 (Communication Systems & Networking). This badge certifies your expertise in network topologies, optical fibers, media transmission models, and 5G/4G technologies.",
    color: "from-indigo-500 to-purple-500 text-indigo-400 border-indigo-500/20 shadow-indigo-500/10",
    hoverColor: "hover:border-indigo-500 hover:shadow-indigo-500/20",
    iconBg: "bg-indigo-500/10 text-indigo-400"
  },
  3: { 
    title: "Chapter 3 Master: Logic Synthesizer", 
    desc: "Unlocked by answering all Board questions from Chapter 3 (Number Systems & Digital Devices). This badge honors your deep command over base transformations, binary arithmetic rules, Unicode models, and universal logical NAND/NOR gateways.",
    color: "from-purple-500 to-pink-500 text-purple-400 border-purple-500/20 shadow-purple-500/10",
    hoverColor: "hover:border-purple-500 hover:shadow-purple-500/20",
    iconBg: "bg-purple-500/10 text-purple-400"
  },
  4: { 
    title: "Chapter 4 Master: Web Craftsman", 
    desc: "Unlocked by answering all Board questions from Chapter 4 (Web Design & HTML). This badge showcases your technical skills in designing hypertext structures, routing tables, and building responsive, semantic HTML code.",
    color: "from-amber-500 to-orange-500 text-amber-400 border-amber-500/20 shadow-amber-500/10",
    hoverColor: "hover:border-amber-500 hover:shadow-amber-500/20",
    iconBg: "bg-amber-500/10 text-amber-400"
  },
  5: { 
    title: "Chapter 5 Master: C Programming Guru", 
    desc: "Unlocked by answering all Board questions from Chapter 5 (Programming Language - C). This badge honors your problem-solving execution, algorithmic flowcharts, compilation pipelines, and nested loop paradigms inside C.",
    color: "from-emerald-500 to-teal-500 text-emerald-400 border-emerald-500/20 shadow-emerald-500/10",
    hoverColor: "hover:border-emerald-500 hover:shadow-emerald-500/20",
    iconBg: "bg-emerald-500/10 text-emerald-400"
  },
  6: { 
    title: "Chapter 6 Master: Database Admiral", 
    desc: "Unlocked by answering all Board questions from Chapter 6 (Database Management System). This badge proves your tactical understanding of indexed tables, integrity keys, and primary-foreign relationship architectures.",
    color: "from-rose-500 to-red-500 text-rose-400 border-rose-500/20 shadow-rose-500/10",
    hoverColor: "hover:border-rose-500 hover:shadow-rose-500/20",
    iconBg: "bg-rose-500/10 text-rose-400"
  }
};

interface AiResponse {
  thinkingProcess: string;
  category1: string;
  category2: string;
  category3: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export default function IctChapterQnA({ student, onBack, onStreakActivity }: Props) {
  const [questions, setQuestions] = useState<IctQuestion[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [selectedQuestion, setSelectedQuestion] = useState<IctQuestion | null>(null);
  
  // Custom user typed question state
  const [customQuestionText, setCustomQuestionText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  
  // AI Response states
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResponse, setAiResponse] = useState<AiResponse | null>(null);
  const [errorText, setErrorText] = useState("");
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isDownloadingChapterPdf, setIsDownloadingChapterPdf] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  // Quiz specific states
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizError, setQuizError] = useState("");
  
  // Voice Dictation States
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please try Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.warn(e);
        }
      }
      setIsListening(false);
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.lang = "bn-BD"; // Set to Bengali for native local language support
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setCustomQuestionText(prev => {
            const trimmedPrev = prev.trim();
            return trimmedPrev ? `${trimmedPrev} ${transcript}` : transcript;
          });
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setIsListening(false);
    }
  };
  
  // Answer viewing category tab
  const [activeCategoryTab, setActiveCategoryTab] = useState<1 | 2 | 3>(1);

  // Gamified achievements states
  const [answeredQuestionIds, setAnsweredQuestionIds] = useState<string[]>([]);
  const [newUnlockedChapter, setNewUnlockedChapter] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [selectedBadgeDetails, setSelectedBadgeDetails] = useState<number | null>(null);

  // Leaderboard states & Firestore sync
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);

  useEffect(() => {
    const unsub = subscribeToLeaderboard(setLeaderboardEntries);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (student && answeredQuestionIds.length > 0) {
      const answeredCount = answeredQuestionIds.length;
      const accuracy = questions.length > 0 ? Math.min(100, Math.round((answeredCount / Math.max(1, questions.length)) * 100 + 10)) : 85;
      upsertLeaderboardEntry({
        studentId: student.id,
        studentName: student.name,
        rollNo: student.rollNo,
        questionsAnswered: answeredCount,
        accuracy: Math.min(100, Math.max(70, accuracy))
      }).catch(err => console.error("Leaderboard update error:", err));
    }
  }, [answeredQuestionIds, student, questions.length]);

  // Load questions in real-time
  useEffect(() => {
    const unsub = subscribeToIctQuestions(setQuestions);
    return () => unsub();
  }, []);

  // Load progress on mount / student change
  useEffect(() => {
    const key = `hsc-ict-answered-questions-${student?.id || "guest"}`;
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        setAnsweredQuestionIds(JSON.parse(saved));
      } else {
        setAnsweredQuestionIds([]);
      }
    } catch (err) {
      console.error(err);
    }
  }, [student]);

  // Filter questions based on selected chapter
  const filteredQuestions = questions.filter(q => q.chapterNo === selectedChapter && q.questionText.toLowerCase().includes(searchTerm.toLowerCase()));

  // Trigger Gemini API to generate structured educational responses
  const handleFetchAnswer = async (questionText: string, type: string, qId?: string) => {
    setIsGenerating(true);
    setErrorText("");
    setAiResponse(null);
    setActiveCategoryTab(1);
    setFeedbackSubmitted(false);

    try {
      const response = await fetch("/api/ict-questions/generate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText,
          chapterNo: selectedChapter,
          type
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Cloud generator was unable to parse the query. Please retry.");
      }

      const data = await response.json();
      setAiResponse(data);

      // Record daily study streak update on AI Q&A interaction
      if (student?.id) {
        recordStudentStudyStreak(student.id, "qna_interaction", student.studyStreak);
      } else {
        recordStudentStudyStreak("guest", "qna_interaction");
      }
      if (onStreakActivity) {
        onStreakActivity();
      }

      // Save learning progress on success
      if (qId && qId !== "custom-query") {
        setAnsweredQuestionIds(prev => {
          if (prev.includes(qId)) return prev;
          const updated = [...prev, qId];
          const key = `hsc-ict-answered-questions-${student?.id || "guest"}`;
          localStorage.setItem(key, JSON.stringify(updated));

          // Check if this newly answered question completes the whole chapter
          const chQuestions = questions.filter(q => q.chapterNo === selectedChapter);
          const chQIds = chQuestions.map(q => q.id);
          const answeredInCh = updated.filter(id => chQIds.includes(id));

          if (chQuestions.length > 0 && answeredInCh.length === chQuestions.length) {
            setNewUnlockedChapter(selectedChapter);
            setShowCelebration(true);
          }

          return updated;
        });
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Failed to produce answers. Please check your internet connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  const submitFeedback = async (rating: "up" | "down") => {
    if (!aiResponse) return;
    setIsSubmittingFeedback(true);
    try {
      await addQnaFeedback({
        questionText: selectedQuestion ? selectedQuestion.questionText : "Custom Q&A Query",
        rating,
        studentId: student?.id || "anonymous",
        studentName: student?.name || "Anonymous Student",
        chapterNo: selectedChapter
      });
      setFeedbackSubmitted(true);
    } catch (err) {
      console.error("Failed to submit feedback:", err);
      alert("Could not submit feedback to database, but thank you for your input!");
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleCustomQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuestionText.trim()) return;
    
    // Create a mock temporary question object
    const tempQ: IctQuestion = {
      id: "custom-query",
      chapterNo: selectedChapter,
      type: "Application",
      questionText: customQuestionText.trim(),
      createdAt: new Date().toISOString()
    };
    
    setSelectedQuestion(tempQ);
    handleFetchAnswer(tempQ.questionText, "Application", "custom-query");
    setCustomQuestionText("");
  };

  const handleResetProgress = () => {
    if (confirm("Are you sure you want to reset your Q&A mastery progress? This will relock all badges and clear your study history.")) {
      const key = `hsc-ict-answered-questions-${student?.id || "guest"}`;
      localStorage.removeItem(key);
      setAnsweredQuestionIds([]);
      setNewUnlockedChapter(null);
      setShowCelebration(false);
    }
  };

  const downloadPdf = async () => {
    if (!aiResponse || !selectedQuestion) return;
    setIsDownloadingPdf(true);
    
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      // Attempt to load Bengali Unicode TrueType Font for high-quality rendering
      let fontLoaded = false;
      try {
        const fontUrl = "https://raw.githubusercontent.com/enamul95/SolaimanLipi/master/SolaimanLipi.ttf";
        const response = await fetch(fontUrl);
        if (response.ok) {
          const fontBuffer = await response.arrayBuffer();
          const bytes = new Uint8Array(fontBuffer);
          let binary = '';
          const len = bytes.byteLength;
          for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          const fontBase64 = btoa(binary);
          
          doc.addFileToVFS("SolaimanLipi.ttf", fontBase64);
          doc.addFont("SolaimanLipi.ttf", "SolaimanLipi", "normal");
          doc.setFont("SolaimanLipi");
          fontLoaded = true;
        }
      } catch (fontErr) {
        console.warn("Could not load custom SolaimanLipi font, using Helvetica fallback", fontErr);
      }

      if (!fontLoaded) {
        doc.setFont("helvetica");
      }

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      let y = 20;
      
      const checkPageOverflow = (neededHeight: number) => {
        if (y + neededHeight > pageHeight - 20) {
          doc.addPage();
          if (fontLoaded) {
            doc.setFont("SolaimanLipi");
          } else {
            doc.setFont("helvetica");
          }
          y = 20;
        }
      };

      // Header Brand Block
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(15, y, pageWidth - 30, 24, "F");
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.text("HSC ICT Q&A Studio - Study Sheet", 20, y + 10);
      
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      const today = new Date().toLocaleDateString("bn-BD");
      doc.text(`Generated on: ${today} | Powered by Gemini AI`, 20, y + 18);
      
      y += 30;

      // Question Block
      checkPageOverflow(30);
      doc.setFillColor(248, 250, 252); // slate-50
      doc.rect(15, y, pageWidth - 30, 18, "F");
      
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.rect(15, y, pageWidth - 30, 18, "S");
      
      doc.setTextColor(14, 116, 144); // cyan-700
      doc.setFontSize(9);
      doc.text(`CHAPTER ${selectedChapter} QUESTION:`, 20, y + 6);
      
      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFontSize(10);
      
      // Auto-wrap question if long
      const qLines = doc.splitTextToSize(selectedQuestion.questionText, pageWidth - 40);
      if (qLines.length > 1) {
        doc.text(qLines[0], 20, y + 11);
        if (qLines[1]) doc.text(qLines[1], 20, y + 15);
      } else {
        doc.text(selectedQuestion.questionText, 20, y + 12);
      }
      
      y += 24;

      // Helper function to render text sections with bullet-points and paragraphs
      const printTextBlock = (title: string, content: string, headerColor: [number, number, number]) => {
        checkPageOverflow(20);
        
        // Section Title
        doc.setFontSize(11);
        doc.setTextColor(headerColor[0], headerColor[1], headerColor[2]);
        doc.text(title, 15, y);
        y += 6;
        
        // Horizontal Divider line
        doc.setDrawColor(226, 232, 240);
        doc.line(15, y, pageWidth - 15, y);
        y += 6;
        
        // Split content into lines and draw
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85); // slate-700
        
        const paragraphs = content.split('\n');
        for (const para of paragraphs) {
          if (!para.trim()) {
            y += 4;
            continue;
          }
          
          const lines = doc.splitTextToSize(para.trim(), pageWidth - 30);
          for (const line of lines) {
            checkPageOverflow(6);
            doc.text(line, 15, y);
            y += 5.5;
          }
          y += 2.5;
        }
        
        y += 6;
      };

      // 1. Thinking Process
      if (aiResponse.thinkingProcess) {
        printTextBlock("Thinking Process (মানসিক বিশ্লেষণ)", aiResponse.thinkingProcess, [15, 23, 42]);
      }

      // 2. Category 1: Core Definition
      if (aiResponse.category1) {
        printTextBlock("১. জ্ঞান ও সংজ্ঞা (Category 1: Core Definition)", aiResponse.category1, [14, 116, 144]);
      }

      // 3. Category 2: Explanation
      if (aiResponse.category2) {
        printTextBlock("২. অনুধাবন ও বিশ্লেষণ (Category 2: Explanation & Analysis)", aiResponse.category2, [109, 40, 217]);
      }

      // 4. Category 3: Application & Real-World Demo
      if (aiResponse.category3) {
        printTextBlock("৩. বাস্তবমুখী উদাহরণ (Category 3: Practical Application & Case)", aiResponse.category3, [5, 150, 105]);
      }

      // Add footer decoration on each page
      const totalPages = doc.internal.pages.length - 1;
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: "center" });
        doc.text("HSC ICT Q&A Studio Study Companion", 15, pageHeight - 10);
      }

      // Save the generated document
      const cleanedTitle = selectedQuestion.questionText
        .replace(/[^a-zA-Z0-9]/g, "_")
        .substring(0, 25);
      const fileName = `HSC_ICT_Ch${selectedChapter}_Q_${cleanedTitle || "Answer"}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Something went wrong while generating the PDF Study Sheet. Please try again.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const downloadChapterPdf = async () => {
    if (!aiResponse || !selectedQuestion) return;
    setIsDownloadingChapterPdf(true);
    
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      // Attempt to load Bengali Unicode TrueType Font for high-quality rendering
      let fontLoaded = false;
      try {
        const fontUrl = "https://raw.githubusercontent.com/enamul95/SolaimanLipi/master/SolaimanLipi.ttf";
        const response = await fetch(fontUrl);
        if (response.ok) {
          const fontBuffer = await response.arrayBuffer();
          const bytes = new Uint8Array(fontBuffer);
          let binary = '';
          const len = bytes.byteLength;
          for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          const fontBase64 = btoa(binary);
          
          doc.addFileToVFS("SolaimanLipi.ttf", fontBase64);
          doc.addFont("SolaimanLipi.ttf", "SolaimanLipi", "normal");
          doc.setFont("SolaimanLipi");
          fontLoaded = true;
        }
      } catch (fontErr) {
        console.warn("Could not load custom SolaimanLipi font, using Helvetica fallback", fontErr);
      }

      if (!fontLoaded) {
        doc.setFont("helvetica");
      }

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      let y = 20;
      
      const checkPageOverflow = (neededHeight: number) => {
        if (y + neededHeight > pageHeight - 20) {
          doc.addPage();
          if (fontLoaded) {
            doc.setFont("SolaimanLipi");
          } else {
            doc.setFont("helvetica");
          }
          y = 20;
        }
      };

      const info = CHAPTER_NAMES[selectedChapter];

      // Header Chapter Cover Brand Block
      doc.setFillColor(14, 116, 144); // cyan-700
      doc.rect(15, y, pageWidth - 30, 32, "F");
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.text(`HSC ICT COMPLETE CHAPTER ${selectedChapter} COMPANION`, 20, y + 10);
      
      doc.setFontSize(10);
      doc.text(info ? info.title : `Chapter ${selectedChapter}`, 20, y + 17);
      doc.text(info ? info.subtitle : "", 20, y + 23);
      
      doc.setFontSize(8);
      doc.setTextColor(207, 250, 254);
      const today = new Date().toLocaleDateString("bn-BD");
      doc.text(`Official Physical Resource Study Sheet | Generated: ${today} | Powered by Sazzad ICT Studio`, 20, y + 28);
      
      y += 38;

      // Question Block
      checkPageOverflow(30);
      doc.setFillColor(248, 250, 252); // slate-50
      doc.rect(15, y, pageWidth - 30, 18, "F");
      
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.rect(15, y, pageWidth - 30, 18, "S");
      
      doc.setTextColor(14, 116, 144); // cyan-700
      doc.setFontSize(9);
      doc.text(`FEATURED BOARD SOLVED CHALLENGE:`, 20, y + 6);
      
      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFontSize(10);
      
      const qLines = doc.splitTextToSize(selectedQuestion.questionText, pageWidth - 40);
      if (qLines.length > 1) {
        doc.text(qLines[0], 20, y + 11);
        if (qLines[1]) doc.text(qLines[1], 20, y + 15);
      } else {
        doc.text(selectedQuestion.questionText, 20, y + 12);
      }
      
      y += 24;

      // Helper function to render text sections with bullet-points and paragraphs
      const printTextBlock = (title: string, content: string, headerColor: [number, number, number]) => {
        checkPageOverflow(20);
        
        // Section Title
        doc.setFontSize(11);
        doc.setTextColor(headerColor[0], headerColor[1], headerColor[2]);
        doc.text(title, 15, y);
        y += 6;
        
        // Horizontal Divider line
        doc.setDrawColor(226, 232, 240);
        doc.line(15, y, pageWidth - 15, y);
        y += 6;
        
        // Split content into lines and draw
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85); // slate-700
        
        const paragraphs = content.split('\n');
        for (const para of paragraphs) {
          if (!para.trim()) {
            y += 4;
            continue;
          }
          
          const lines = doc.splitTextToSize(para.trim(), pageWidth - 30);
          for (const line of lines) {
            checkPageOverflow(6);
            doc.text(line, 15, y);
            y += 5.5;
          }
          y += 2.5;
        }
        
        y += 6;
      };

      // 1. Thinking Process
      if (aiResponse.thinkingProcess) {
        printTextBlock("Thinking Process (মানসিক বিশ্লেষণ)", aiResponse.thinkingProcess, [15, 23, 42]);
      }

      // 2. Category 1: Core Definition
      if (aiResponse.category1) {
        printTextBlock("১. জ্ঞান ও সংজ্ঞা (Category 1: Core Definition)", aiResponse.category1, [14, 116, 144]);
      }

      // 3. Category 2: Explanation
      if (aiResponse.category2) {
        printTextBlock("২. অনুধাবন ও বিশ্লেষণ (Category 2: Explanation & Analysis)", aiResponse.category2, [109, 40, 217]);
      }

      // 4. Category 3: Application & Real-World Demo
      if (aiResponse.category3) {
        printTextBlock("৩. বাস্তবমুখী উদাহরণ (Category 3: Practical Application & Case)", aiResponse.category3, [5, 150, 105]);
      }

      // 5. Append Checklist of all Board Questions in this Chapter for a physically useful worksheet
      checkPageOverflow(30);
      y += 5;
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text("Chapter Board Q&A Practice Checklist", 15, y);
      y += 6;
      doc.setDrawColor(226, 232, 240);
      doc.line(15, y, pageWidth - 15, y);
      y += 8;

      const chQuestions = questions.filter(q => q.chapterNo === selectedChapter);
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      
      for (const q of chQuestions) {
        checkPageOverflow(12);
        // Draw checkbox square
        doc.setDrawColor(148, 163, 184);
        doc.rect(15, y - 3, 3.5, 3.5, "S");
        
        // Print the question text wrapped nicely
        const isCurrentText = q.id === selectedQuestion.id ? " (SOLVED INSIDE) " : "";
        const qLine = `[${q.type} - ${q.marks || 1}M] ${q.questionText}${isCurrentText}`;
        const lines = doc.splitTextToSize(qLine, pageWidth - 42);
        
        let lineIndex = 0;
        for (const line of lines) {
          checkPageOverflow(5);
          doc.text(line, 22, y + (lineIndex * 4.5));
          lineIndex++;
        }
        y += (lineIndex * 4.5) + 3;
      }

      // Add footer decoration on each page
      const totalPages = doc.internal.pages.length - 1;
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: "center" });
        doc.text(`HSC ICT Chapter ${selectedChapter} Study Sheet Resource`, 15, pageHeight - 10);
      }

      // Save the generated document
      const fileName = `HSC_ICT_Ch${selectedChapter}_Study_Sheet_Companion.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("Chapter PDF generation failed:", err);
      alert("Something went wrong while compiling the Chapter PDF. Please try again.");
    } finally {
      setIsDownloadingChapterPdf(false);
    }
  };

  // Quiz Functions
  const handleStartChapterQuiz = async () => {
    setIsQuizMode(true);
    setIsGeneratingQuiz(true);
    setQuizError("");
    setQuizSubmitted(false);
    setSelectedAnswers({});
    setCurrentQuizIndex(0);
    setQuizQuestions([]);
    setSelectedQuestion(null);
    setAiResponse(null);

    try {
      const response = await fetch("/api/ict-questions/generate-quiz", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ chapterNo: selectedChapter }),
      });

      if (!response.ok) {
        throw new Error("Failed to load chapter quiz from AI cluster.");
      }

      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        setQuizQuestions(data);
      } else {
        throw new Error("Empty quiz response received from Gemini.");
      }
    } catch (err: any) {
      console.error(err);
      setQuizError(err.message || "An error occurred while generating the chapter quiz. Please try again.");
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSelectAnswer = (questionIndex: number, optionIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: optionIndex
    }));
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
  };

  return (
    <div className="w-full space-y-6">
      
      {/* Upper Navigation Row */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-cyan-100 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800/40 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-800 dark:text-white">AI Premium HSC ICT Q&A Studio</h2>
            <p className="text-[10px] sm:text-xs text-slate-500">Instant board-standard responses categorized in 3 core layers with real-time thinking process</p>
          </div>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Portal
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Chapter Tabs, Achievements Hub & Question Selectors */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* HSC ICT MASTERY HUB & STREAK TRACKER */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 dark:from-slate-950 dark:to-black text-white border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Trophy className="h-24 w-24 text-amber-400" />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500 animate-pulse" />
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
                  ICT Mastery Hub (মাস্টারি প্রোগ্রেস)
                </h3>
              </div>
              <button
                onClick={handleResetProgress}
                className="text-[9px] font-bold text-slate-400 hover:text-rose-400 transition cursor-pointer underline decoration-dotted"
              >
                Reset Progress
              </button>
            </div>

            {/* Streak & Core Counters */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500 shrink-0">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Answer Streak</p>
                  <p className="text-base font-black text-white">{answeredQuestionIds.length} answered</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Overall Mastery</p>
                  <p className="text-base font-black text-white">
                    {questions.length > 0 ? Math.round((answeredQuestionIds.length / questions.length) * 100) : 0}%
                  </p>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                <span>TOTAL BOARD QUESTIONS MASTERED</span>
                <span>{answeredQuestionIds.length} / {questions.length}</span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${questions.length > 0 ? (answeredQuestionIds.length / questions.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <button
              onClick={() => setShowLeaderboardModal(true)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
            >
              <Trophy className="h-4 w-4 text-white animate-bounce" />
              View Competitive Leaderboard (লিডারবোর্ড)
            </button>

            {/* Chapter Badges Grid */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Award className="h-3 w-3 text-cyan-400" />
                Unlockable Chapter Badges (ক্লিক করে বিস্তারিত দেখুন)
              </p>
              
              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6].map((num) => {
                  const badge = BADGE_DETAILS[num];
                  const chQuestions = questions.filter(q => q.chapterNo === num);
                  const isCompleted = chQuestions.length > 0 && chQuestions.every(q => answeredQuestionIds.includes(q.id));
                  
                  return (
                    <button
                      key={num}
                      onClick={() => setSelectedBadgeDetails(num)}
                      className={`p-2 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center relative group ${
                        isCompleted
                          ? `bg-gradient-to-br ${badge.color} border-transparent text-white font-bold shadow-sm`
                          : "bg-slate-900/40 hover:bg-slate-900/80 text-slate-500 border-slate-800"
                      }`}
                    >
                      <div className="absolute top-1 right-1">
                        {isCompleted ? (
                          <Check className="h-3 w-3 text-white bg-emerald-500 rounded-full p-0.5" />
                        ) : (
                          <Lock className="h-2 w-2 text-slate-600" />
                        )}
                      </div>
                      
                      <Award className={`h-6 w-6 mb-1 ${isCompleted ? "text-white animate-bounce" : "text-slate-700"}`} />
                      <p className="text-[9px] font-bold tracking-tight truncate w-full">Ch {num} Badge</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Chapter Selector Grid */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" />
              Select Chapter (অধ্যায় নির্বাচন)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {[1, 2, 3, 4, 5, 6].map((num) => {
                const info = CHAPTER_NAMES[num];
                const isSelected = selectedChapter === num;
                return (
                  <button
                    key={num}
                    onClick={() => {
                      setSelectedChapter(num);
                      setSelectedQuestion(null);
                      setAiResponse(null);
                      setIsQuizMode(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                      isSelected 
                        ? "bg-slate-950 text-white border-slate-800 shadow"
                        : "bg-slate-50/55 dark:bg-slate-950/20 hover:bg-slate-100/70 text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-slate-800/60"
                    }`}
                  >
                    <div className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 font-bold text-xs ${info.iconBg}`}>
                      {num}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs font-extrabold truncate ${isSelected ? "text-cyan-400" : "text-slate-800 dark:text-slate-200"}`}>
                        {info.title}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5">{info.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Take Chapter Quiz Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 border border-indigo-900 rounded-3xl p-5 shadow-lg space-y-3">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-amber-400 animate-pulse" />
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-indigo-300">
                AI Diagnostic Quiz (অধ্যায় কুইজ)
              </h3>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Test your knowledge on <strong>Chapter {selectedChapter}</strong> with 5 custom, high-scoring MCQs generated in real-time by our expert AI.
            </p>
            <button
              onClick={handleStartChapterQuiz}
              className="w-full py-2.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 hover:from-cyan-600 hover:via-indigo-600 hover:to-purple-700 text-white rounded-xl transition font-black text-xs cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-slate-950/40 border border-indigo-400/20"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              Take Chapter {selectedChapter} Quiz
            </button>
          </div>

          {/* Chapter Question List */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4" />
              Available Board Questions (প্রশ্নসমূহ)
            </h3>

            <div className="relative">
              <input
                type="text"
                placeholder="Search board questions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 pl-9 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 text-slate-800 dark:text-slate-100 font-medium"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {filteredQuestions.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs italic">
                  No board questions configured for Chapter {selectedChapter} yet. Go to the Admin Panel database tab to seed core ones!
                </div>
              ) : (
                filteredQuestions.map((q) => {
                  const isCurrent = selectedQuestion?.id === q.id;
                  const answered = answeredQuestionIds.includes(q.id);
                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        setIsQuizMode(false);
                        setSelectedQuestion(q);
                        handleFetchAnswer(q.questionText, q.type, q.id);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                        isCurrent
                          ? "bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-400 border-cyan-800/40"
                          : "bg-slate-50/40 dark:bg-slate-950/10 hover:bg-slate-100/60 dark:hover:bg-slate-800/30 text-slate-700 dark:text-slate-300 border-slate-200/40 dark:border-slate-800/40"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {answered && <CheckCircle className="h-3 w-3 text-emerald-500 shrink-0" />}
                          <p className="text-xs font-bold leading-relaxed line-clamp-2">{q.questionText}</p>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-black tracking-wider ${
                            q.type === "MCQ" ? "bg-amber-100 text-amber-800" :
                            q.type === "Knowledge" ? "bg-cyan-100 text-cyan-800" :
                            q.type === "Understanding" ? "bg-purple-100 text-purple-800" :
                            "bg-emerald-100 text-emerald-800"
                          }`}>
                            {q.type}
                          </span>
                          <span className="text-[9px] text-slate-400">{q.marks || 1} Marks</span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </button>
                  );
                })
              )}
            </div>

            {/* Custom Question Entry */}
            <form onSubmit={handleCustomQuestionSubmit} className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Ask Your Custom Chapter Question</label>
                {isListening && (
                  <span className="text-[9px] font-bold text-red-500 animate-pulse flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 inline-block"></span>
                    Listening (বলুন)...
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={customQuestionText}
                  onChange={(e) => setCustomQuestionText(e.target.value)}
                  placeholder={isListening ? "Listening... Speak your question now!" : "Type or speak anything from Chapter..."}
                  className={`flex-1 bg-slate-50 dark:bg-slate-950 border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 text-slate-800 dark:text-slate-100 font-medium transition-all ${
                    isListening ? "border-red-500 focus:ring-red-500 bg-red-50/10" : "border-slate-200 dark:border-slate-800"
                  }`}
                />
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`px-3 rounded-xl border transition-all cursor-pointer flex items-center justify-center shrink-0 shadow-sm ${
                    isListening
                      ? "bg-red-500 hover:bg-red-600 text-white border-red-500 animate-pulse"
                      : "bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 border-slate-200 dark:border-slate-800"
                  }`}
                  title={isListening ? "Stop listening" : "Speak question"}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                <button
                  type="submit"
                  className="px-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl transition cursor-pointer flex items-center justify-center shrink-0 shadow"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* RIGHT COLUMN: AI Live Analytical Board (Span 7) */}
        <div className="lg:col-span-7">
          
          <AnimatePresence mode="wait">
            
            {/* QUIZ PLAYGROUND CONTAINER */}
            {isQuizMode && (
              <motion.div
                key="chapter-quiz-playground"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6 min-h-[600px] flex flex-col justify-between"
              >
                {/* QUIZ HEADER */}
                <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 bg-indigo-100 dark:bg-indigo-950/40 rounded-xl text-indigo-600 dark:text-indigo-400">
                      <Zap className="h-5 w-5 animate-pulse text-amber-500" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-black text-indigo-500 tracking-wider">HSC ICT Chapter {selectedChapter} Quiz</span>
                      <h3 className="text-xs font-black text-slate-500 dark:text-slate-400">Interactive Diagnostic Session</h3>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsQuizMode(false)}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-wider transition cursor-pointer"
                  >
                    Exit Quiz
                  </button>
                </div>

                {/* LOADING STATE */}
                {isGeneratingQuiz && (
                  <div className="flex-1 flex flex-col items-center justify-center py-16 space-y-4">
                    <div className="relative">
                      <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
                        <Cpu className="h-7 w-7 animate-spin text-indigo-500" />
                      </div>
                      <Sparkles className="h-4 w-4 text-amber-400 absolute -top-1 -right-1 animate-bounce" />
                    </div>
                    <div className="text-center space-y-1.5 max-w-sm">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 animate-pulse">Sazzad ICT AI is setting up your challenge...</p>
                      <p className="text-[10px] text-slate-500">Generating 5 board-standard conceptual MCQs with detailed pedagogical explanations in Bengali.</p>
                    </div>
                  </div>
                )}

                {/* ERROR STATE */}
                {quizError && !isGeneratingQuiz && (
                  <div className="flex-1 flex flex-col items-center justify-center py-16 space-y-4">
                    <div className="h-12 w-12 rounded-full bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xl">
                      !
                    </div>
                    <div className="text-center space-y-3 max-w-sm">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{quizError}</p>
                      <button
                        onClick={handleStartChapterQuiz}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-extrabold transition cursor-pointer"
                      >
                        Try Again
                      </button>
                    </div>
                  </div>
                )}

                {/* ACTIVE QUIZ PLAYGROUND */}
                {quizQuestions.length > 0 && !isGeneratingQuiz && !quizError && (
                  <div className="flex-1 flex flex-col justify-between gap-6">
                    <div>
                      {/* QUIZ SCORE BAR */}
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                        <span className="font-bold">QUESTION {currentQuizIndex + 1} OF {quizQuestions.length}</span>
                        <span className="font-bold">
                          {Object.keys(selectedAnswers).length} / {quizQuestions.length} Answered
                        </span>
                      </div>
                      
                      {/* Progress Steps */}
                      <div className="flex gap-1.5 mb-6">
                        {quizQuestions.map((_, idx) => {
                          const isCurrent = idx === currentQuizIndex;
                          const isAnswered = selectedAnswers[idx] !== undefined;
                          const isCorrect = quizSubmitted && selectedAnswers[idx] === quizQuestions[idx].correctIndex;
                          const isWrong = quizSubmitted && isAnswered && selectedAnswers[idx] !== quizQuestions[idx].correctIndex;
                          
                          let bgClass = "bg-slate-200 dark:bg-slate-800";
                          if (isCurrent) bgClass = "bg-indigo-600";
                          else if (quizSubmitted && isCorrect) bgClass = "bg-emerald-500";
                          else if (quizSubmitted && isWrong) bgClass = "bg-rose-500";
                          else if (isAnswered) bgClass = "bg-cyan-500/80 dark:bg-cyan-600/80";

                          return (
                            <button
                              key={idx}
                              onClick={() => setCurrentQuizIndex(idx)}
                              className={`h-2.5 flex-1 rounded-full transition-all cursor-pointer ${bgClass}`}
                              title={`Go to Question ${idx + 1}`}
                            />
                          );
                        })}
                      </div>

                      {/* QUESTION CARD */}
                      <div className="space-y-4">
                        <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                          <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 leading-relaxed">
                            {quizQuestions[currentQuizIndex].question}
                          </h4>
                        </div>

                        {/* OPTIONS LIST */}
                        <div className="grid grid-cols-1 gap-2.5">
                          {quizQuestions[currentQuizIndex].options.map((option, optIdx) => {
                            const isSelected = selectedAnswers[currentQuizIndex] === optIdx;
                            const isCorrectAnswer = quizQuestions[currentQuizIndex].correctIndex === optIdx;
                            const showSuccess = quizSubmitted && isCorrectAnswer;
                            const showFailure = quizSubmitted && isSelected && !isCorrectAnswer;

                            let cardStyle = "border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40";
                            
                            if (isSelected && !quizSubmitted) {
                              cardStyle = "border-indigo-600 bg-indigo-50/25 dark:bg-indigo-950/25 text-indigo-600 dark:text-indigo-400 font-extrabold";
                            } else if (showSuccess) {
                              cardStyle = "border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/25 text-emerald-600 dark:text-emerald-400 font-extrabold";
                            } else if (showFailure) {
                              cardStyle = "border-rose-500 bg-rose-50/20 dark:bg-rose-950/25 text-rose-600 dark:text-rose-400 font-extrabold";
                            } else if (quizSubmitted) {
                              cardStyle = "border-slate-200/40 dark:border-slate-800/40 opacity-60 text-slate-400 bg-slate-50/20 dark:bg-slate-900/20 pointer-events-none";
                            }

                            return (
                              <button
                                key={optIdx}
                                disabled={quizSubmitted}
                                onClick={() => handleSelectAnswer(currentQuizIndex, optIdx)}
                                className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-medium transition-all flex items-center justify-between gap-3 cursor-pointer ${cardStyle}`}
                              >
                                <span>{option}</span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {showSuccess && <Check className="h-4 w-4 text-emerald-500" />}
                                  {showFailure && <span className="text-rose-500 font-bold">✕</span>}
                                  {!quizSubmitted && (
                                    <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                                      isSelected ? "border-indigo-600 bg-indigo-600" : "border-slate-300 dark:border-slate-700"
                                    }`}>
                                      {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                                    </div>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* POST-SUBMISSION EXPLANATION */}
                      {quizSubmitted && (
                        <div className="mt-5 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 space-y-2.5">
                          <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-extrabold text-[11px] uppercase tracking-wider">
                            <Bot className="h-4 w-4" />
                            AI Explanation & Study Insight
                          </div>
                          <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                            {quizQuestions[currentQuizIndex].explanation}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* CONTROLS */}
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-col gap-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <button
                            disabled={currentQuizIndex === 0}
                            onClick={() => setCurrentQuizIndex(prev => prev - 1)}
                            className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                          >
                            Previous
                          </button>
                          <button
                            disabled={currentQuizIndex === quizQuestions.length - 1}
                            onClick={() => setCurrentQuizIndex(prev => prev + 1)}
                            className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                          >
                            Next
                          </button>
                        </div>

                        {!quizSubmitted ? (
                          <button
                            onClick={handleSubmitQuiz}
                            className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-black transition shadow cursor-pointer border border-indigo-400/10"
                          >
                            Submit Answer Sheet
                          </button>
                        ) : (
                          <div className="flex items-center gap-3">
                            <div className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl font-black text-xs border border-indigo-100 dark:border-indigo-900/50">
                              Score: {
                                quizQuestions.filter((q, idx) => selectedAnswers[idx] === q.correctIndex).length
                              } / {quizQuestions.length}
                            </div>
                            
                            <button
                              onClick={handleStartChapterQuiz}
                              className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              Retake Quiz
                            </button>
                          </div>
                        )}
                      </div>

                      {/* SUMMARY OF PERFORMANCE */}
                      {quizSubmitted && (
                        <div className="p-4 rounded-2xl text-center border bg-gradient-to-br from-indigo-50/10 to-purple-50/10 dark:from-slate-950/20 dark:to-slate-950/10 border-indigo-500/15 space-y-1">
                          {(() => {
                            const correctCount = quizQuestions.filter((q, idx) => selectedAnswers[idx] === q.correctIndex).length;
                            if (correctCount === 5) {
                              return (
                                <>
                                  <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">🏆 Flawless Victory! (৫-এ-৫)</p>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400">You have fully mastered Chapter {selectedChapter} MCQs. Outstanding examiner quality!</p>
                                </>
                              );
                            } else if (correctCount >= 3) {
                              return (
                                <>
                                  <p className="text-xs font-black text-indigo-600 dark:text-indigo-400">🌟 Excellent Performance! (উত্তম)</p>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Great job! Study the incorrect questions' explanations above to secure a perfect board grade.</p>
                                </>
                              );
                            } else {
                              return (
                                <>
                                  <p className="text-xs font-black text-amber-600 dark:text-amber-500">📚 Practice Makes Perfect! (পুনরাবৃত্তি প্রয়োজন)</p>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Don't lose focus! Use standard chapter Q&A on the left column to strengthen your basics, then retake this quiz!</p>
                                </>
                              );
                            }
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* INITIAL STATE: Please select a question */}
            {!isQuizMode && !selectedQuestion && !isGenerating && !aiResponse && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-4 shadow-sm h-[600px] flex flex-col items-center justify-center"
              >
                <div className="h-16 w-16 rounded-2xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center border border-cyan-500/20 animate-bounce">
                  <Bot className="h-8 w-8" />
                </div>
                <div className="space-y-1.5 max-w-md">
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Interactive Q&A Board is Ready</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Select any standard board exam question on the left sidebar, or input a custom inquiry to consult Gemini's expert educational synthesizer.
                  </p>
                </div>
              </motion.div>
            )}

            {/* GENERATING STATE: Interactive terminal loader */}
            {!isQuizMode && isGenerating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl h-[600px] flex flex-col justify-between font-mono text-xs text-slate-400"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                      <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </div>
                    <span className="text-[10px] text-cyan-400 uppercase font-extrabold flex items-center gap-1">
                      <Terminal className="h-3.5 w-3.5 animate-spin" />
                      ICT-AI: ONLINE
                    </span>
                  </div>
                  
                  <div className="space-y-1 leading-relaxed">
                    <p className="text-cyan-500 font-extrabold">&gt;&gt; CONNECTING TO GEMINI-3.5-FLASH COGNITIVE CLUSTER...</p>
                    <p className="text-slate-500">&gt;&gt; Chapter reference identified: Chapter {selectedChapter}</p>
                    {selectedQuestion && (
                      <p className="text-slate-300 font-bold leading-relaxed mt-2 bg-slate-900/50 p-2.5 rounded-lg border border-slate-900">
                        Query: "{selectedQuestion.questionText}"
                      </p>
                    )}
                    <p className="text-purple-400 mt-2 animate-pulse">&gt;&gt; Initiating pedagogical structure evaluation...</p>
                    <p className="text-emerald-500/80">&gt;&gt; Aligning with National Curriculum and Textbook Board (NCTB) rules...</p>
                    <p className="text-slate-400">&gt;&gt; Synthesizing definitions, detailed context, and practical demos...</p>
                  </div>
                </div>

                <div className="flex items-center justify-center py-6">
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCw className="h-8 w-8 text-cyan-500 animate-spin" />
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold animate-pulse">Running Thinking Engine...</span>
                  </div>
                </div>

                <div className="text-[9px] text-slate-600 text-center border-t border-slate-900 pt-2.5">
                  Secure server-side request execution. API key protected.
                </div>
              </motion.div>
            )}

            {/* RESPONSE STATE: Render the beautiful answer panel */}
            {!isQuizMode && aiResponse && selectedQuestion && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6"
              >
                {/* Header question reference */}
                <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                  <span className="text-[9px] uppercase font-black text-cyan-500 tracking-wider">Active Query in Chapter {selectedChapter}</span>
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 mt-1 leading-relaxed">{selectedQuestion.questionText}</h3>
                </div>

                {/* REAL TIME THINKING TERMINAL - COLLAPSIBLE ACCORDION */}
                <div className="bg-slate-950 rounded-2xl border border-slate-900 overflow-hidden shadow-inner">
                  <div className="bg-slate-900/60 px-4 py-2 flex items-center justify-between border-b border-slate-950">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase font-extrabold flex items-center gap-1.5">
                      <Cpu className="h-4 w-4 animate-spin text-cyan-400" />
                      Expert Pedagogical Thinking Process (মানসিক বিশ্লেষণ)
                    </span>
                    <span className="text-[8px] bg-slate-950 text-slate-500 font-mono px-2 py-0.5 rounded">
                      Live Draft Trace
                    </span>
                  </div>
                  <div className="p-4 font-mono text-[11px] text-slate-300 leading-relaxed max-h-[140px] overflow-y-auto custom-scrollbar">
                    {aiResponse.thinkingProcess}
                  </div>
                </div>

                {/* THE 3-CATEGORY PEDAGOGICAL TAB PANEL */}
                <div className="space-y-4">
                  
                  {/* Tabs switchers */}
                  <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl gap-1">
                    <button
                      onClick={() => setActiveCategoryTab(1)}
                      className={`flex-1 py-2 text-[10px] sm:text-xs font-black rounded-lg uppercase tracking-wider transition cursor-pointer ${
                        activeCategoryTab === 1
                          ? "bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      ১. জ্ঞান ও সংজ্ঞা
                    </button>
                    <button
                      onClick={() => setActiveCategoryTab(2)}
                      className={`flex-1 py-2 text-[10px] sm:text-xs font-black rounded-lg uppercase tracking-wider transition cursor-pointer ${
                        activeCategoryTab === 2
                          ? "bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      ২. অনুধাবন ও বিশ্লেষণ
                    </button>
                    <button
                      onClick={() => setActiveCategoryTab(3)}
                      className={`flex-1 py-2 text-[10px] sm:text-xs font-black rounded-lg uppercase tracking-wider transition cursor-pointer ${
                        activeCategoryTab === 3
                          ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      ৩. বাস্তবমুখী উদাহরণ
                    </button>
                  </div>

                  {/* Tab Display Area */}
                  <div className="min-h-[220px] bg-slate-50 dark:bg-slate-950/20 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed space-y-3 font-medium">
                    {activeCategoryTab === 1 && (
                      <motion.div
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-2.5"
                      >
                        <h4 className="text-xs font-extrabold uppercase text-cyan-500 tracking-wider flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          Category 1: Core Definition & direct scoring response (ক-জ্ঞানমূলক)
                        </h4>
                        <p className="whitespace-pre-line leading-relaxed">{aiResponse.category1}</p>
                      </motion.div>
                    )}

                    {activeCategoryTab === 2 && (
                      <motion.div
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-2.5"
                      >
                        <h4 className="text-xs font-extrabold uppercase text-purple-500 tracking-wider flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          Category 2: Contextual Insight, Explanation & Working Logic (খ-অনুধাবনমূলক)
                        </h4>
                        <p className="whitespace-pre-line leading-relaxed">{aiResponse.category2}</p>
                      </motion.div>
                    )}

                    {activeCategoryTab === 3 && (
                      <motion.div
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-2.5"
                      >
                        <h4 className="text-xs font-extrabold uppercase text-emerald-500 tracking-wider flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          Category 3: Real-World Demonstration, Hands-On Demos & Step-by-Step Cases (গ/ঘ-বাস্তবমুখী উদাহরণ)
                        </h4>
                        <p className="whitespace-pre-line leading-relaxed">{aiResponse.category3}</p>
                      </motion.div>
                    )}
                  </div>

                </div>

                {/* Thumbs up/down feedback widget */}
                <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
                  <div className="space-y-0.5">
                    <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">আপনাকে কি এই উত্তরটি সাহায্য করেছে? (Was this answer helpful?)</h5>
                    <p className="text-[10px] text-slate-400 font-medium">আপনার মতামত আমাদের উত্তরের মান উন্নত করতে সাহায্য করে। (Your feedback helps refine study companion output quality.)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {feedbackSubmitted ? (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm border border-emerald-100/50 dark:border-emerald-900/30"
                      >
                        <Check className="h-4 w-4" />
                        Thank you for your feedback! (ধন্যবাদ!)
                      </motion.span>
                    ) : (
                      <>
                        <button
                          onClick={() => submitFeedback("up")}
                          disabled={isSubmittingFeedback}
                          className="px-3 py-2 bg-white dark:bg-slate-950 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:text-emerald-600 dark:hover:text-emerald-400 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-850 rounded-xl transition-all font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
                          title="Thumbs Up"
                        >
                          <ThumbsUp className="h-4 w-4" />
                          <span>Helpful</span>
                        </button>
                        <button
                          onClick={() => submitFeedback("down")}
                          disabled={isSubmittingFeedback}
                          className="px-3 py-2 bg-white dark:bg-slate-950 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 dark:hover:text-red-400 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-850 rounded-xl transition-all font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
                          title="Thumbs Down"
                        >
                          <ThumbsDown className="h-4 w-4" />
                          <span>Not Helpful</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-[11px] text-slate-500">
                  <span>{student ? `Authorized for student account ID: ${student.id}` : "Free Public AI Q&A Studio Access"}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={downloadPdf}
                      disabled={isDownloadingPdf}
                      className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                    >
                      {isDownloadingPdf ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          Generating PDF...
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5" />
                          Download as PDF
                        </>
                      )}
                    </button>
                    <button
                      onClick={downloadChapterPdf}
                      disabled={isDownloadingChapterPdf}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                    >
                      {isDownloadingChapterPdf ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          Generating Chapter PDF...
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5" />
                          Download Chapter PDF
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleFetchAnswer(selectedQuestion.questionText, selectedQuestion.type)}
                      className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Regenerate Answer
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Error display */}
            {errorText && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 rounded-3xl p-6 text-center text-rose-600 dark:text-rose-400 space-y-3 h-[400px] flex flex-col items-center justify-center"
              >
                <HelpCircle className="h-10 w-10 text-rose-500" />
                <h4 className="text-sm font-bold">Generation Error</h4>
                <p className="text-xs max-w-md">{errorText}</p>
                <button
                  onClick={() => selectedQuestion && handleFetchAnswer(selectedQuestion.questionText, selectedQuestion.type)}
                  className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-600/10 cursor-pointer"
                >
                  Retry Generator
                </button>
              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>

      {/* Celebration Modal Overlay when showCelebration is true */}
      <AnimatePresence>
        {showCelebration && newUnlockedChapter && (() => {
          const badge = BADGE_DETAILS[newUnlockedChapter];
          return (
            <motion.div
              key="celebration-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full text-center space-y-5 relative overflow-hidden shadow-2xl"
              >
                {/* Interactive visual particles */}
                <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/15 to-purple-500/15 pointer-events-none" />
                <div className="absolute -top-12 -left-12 h-32 w-32 bg-cyan-500/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-12 -right-12 h-32 w-32 bg-purple-500/20 rounded-full blur-3xl" />

                <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20 animate-bounce">
                  <Trophy className="h-10 w-10" />
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-black tracking-widest text-cyan-400">Mastery Achievement Unlocked</span>
                  <h3 className="text-xl font-black text-white">Congratulations! 🎉</h3>
                  <p className="text-xs text-slate-400">
                    You have answered every single Board exam question in Chapter {newUnlockedChapter}.
                  </p>
                </div>

                {/* The Earned Badge card */}
                <div className={`p-4 rounded-2xl border bg-gradient-to-br ${badge.color} text-white space-y-2 shadow-xl text-left`}>
                  <Award className="h-12 w-12 mx-auto animate-pulse text-white mb-1" />
                  <h4 className="text-sm font-black tracking-tight text-center">{badge.title}</h4>
                  <p className="text-[11px] opacity-90 leading-relaxed font-medium">
                    {badge.desc}
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setShowCelebration(false);
                      setNewUnlockedChapter(null);
                    }}
                    className="w-full py-3 bg-white hover:bg-slate-100 text-slate-950 font-black rounded-xl text-xs tracking-wider uppercase transition shadow-lg hover:shadow-white/5 cursor-pointer"
                  >
                    Claim Badge & Keep Studying
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Badge details modal */}
      <AnimatePresence>
        {selectedBadgeDetails && (() => {
          const badge = BADGE_DETAILS[selectedBadgeDetails];
          const chQuestions = questions.filter(q => q.chapterNo === selectedBadgeDetails);
          const isCompleted = chQuestions.length > 0 && chQuestions.every(q => answeredQuestionIds.includes(q.id));
          const completedCount = chQuestions.filter(q => answeredQuestionIds.includes(q.id)).length;
          
          return (
            <motion.div
              key="badge-details"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 relative shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Badge Specification</span>
                  <button
                    onClick={() => setSelectedBadgeDetails(null)}
                    className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Displaying visual badge card */}
                <div className={`p-5 rounded-2xl border text-center space-y-2.5 ${
                  isCompleted
                    ? `bg-gradient-to-br ${badge.color} text-white border-transparent shadow-xl`
                    : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                }`}>
                  <div className="mx-auto h-16 w-16 rounded-full flex items-center justify-center bg-slate-500/10">
                    <Award className={`h-10 w-10 ${isCompleted ? "text-white animate-pulse" : "text-slate-400"}`} />
                  </div>
                  <div>
                    <h4 className="text-base font-black tracking-tight">{badge.title}</h4>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase mt-1 ${
                      isCompleted ? "bg-white/20 text-white animate-pulse" : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                    }`}>
                      {isCompleted ? "✓ Unlocked & Mastered" : "🔒 Locked"}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed opacity-95">
                    {badge.desc}
                  </p>
                </div>

                {/* Completion Progress list */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span>CHAPTER COMPLETION STEPS</span>
                    <span>{completedCount} / {chQuestions.length} Questions</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-300"
                      style={{ width: `${chQuestions.length > 0 ? (completedCount / chQuestions.length) * 100 : 0}%` }}
                    />
                  </div>
                  
                  <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1 mt-2 text-[11px] custom-scrollbar">
                    {chQuestions.map((q, i) => {
                      const answered = answeredQuestionIds.includes(q.id);
                      return (
                        <div key={q.id} className="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/60">
                          <span className="font-medium truncate max-w-[280px] text-slate-700 dark:text-slate-300">
                            {i + 1}. {q.questionText}
                          </span>
                          <span className={`font-black uppercase tracking-wider text-[8px] shrink-0 ${answered ? "text-emerald-500" : "text-slate-400"}`}>
                            {answered ? "Mastered" : "Pending"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={() => setSelectedBadgeDetails(null)}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close Details
                </button>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Leaderboard Modal */}
      <AnimatePresence>
        {showLeaderboardModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-6 overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                    <Trophy className="h-6 w-6 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">HSC ICT Leaderboard & Rankings</h3>
                    <p className="text-xs text-slate-500">Top students ranked by questions mastered and accuracy</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowLeaderboardModal(false)}
                  className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {leaderboardEntries.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs italic">
                    No leaderboard activity recorded yet. Start answering questions in the Q&A studio to claim the #1 spot!
                  </div>
                ) : (
                  leaderboardEntries.map((entry, index) => {
                    const isMe = student && entry.studentId === student.id;
                    const rank = index + 1;
                    return (
                      <div
                        key={entry.studentId}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between transition ${
                          isMe
                            ? "bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/40 shadow-sm"
                            : "bg-slate-50/50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div className={`h-8 w-8 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                            rank === 1 ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30" :
                            rank === 2 ? "bg-slate-300 text-slate-900" :
                            rank === 3 ? "bg-amber-700 text-white" :
                            "bg-slate-800 text-slate-400"
                          }`}>
                            {rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-black text-slate-800 dark:text-slate-100">{entry.studentName}</p>
                              {isMe && (
                                <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-[9px] font-black uppercase">You</span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400">Roll: {entry.rollNo || "HSC-ICT Student"}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-right">
                          <div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Mastered</p>
                            <p className="text-xs font-black text-cyan-500">{entry.questionsAnswered} Qs</p>
                          </div>
                          <div className="w-16">
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Accuracy</p>
                            <p className="text-xs font-black text-emerald-500">{entry.accuracy}%</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-between items-center text-xs text-slate-500 font-medium">
                <span>Updated in real-time via Firestore</span>
                <button
                  onClick={() => setShowLeaderboardModal(false)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 text-white rounded-xl font-bold transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
