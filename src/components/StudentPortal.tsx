import React, { useState, useEffect, useRef } from "react";
import { Student, ClassSchedule, GradeRecord, AttendanceRecord, Course } from "../types";
import { 
  subscribeToSchedules, 
  subscribeToGrades, 
  subscribeToAttendance, 
  subscribeToStudents,
  checkStudentPaymentOverdue,
  updateStudentPassword,
  updateStudentBatchTime,
  recordStudentStudyStreak
} from "../lib/firestoreService";
import { COURSES, BOOKS } from "../data/coursesAndBooks";
import { 
  User, Mail, Phone, Calendar, BookOpen, AlertTriangle, 
  Play, Download, CheckCircle, Clock, ShieldCheck, GraduationCap, CreditCard, Award, MessageSquare, Bot, Sun, Moon, FileText, Sparkles, Camera, Gift, BarChart3, Banknote, Check
} from "lucide-react";
import PaymentGateway from "./PaymentGateway";
import ResourceLibrary from "./ResourceLibrary";
import QuizEngine from "./QuizEngine";
import CourseHelper from "./CourseHelper";
import PaymentHistory from "./PaymentHistory";
import IctChapterQnA from "./IctChapterQnA";
import DigitalStudentID from "./DigitalStudentID";
import QRScannerModal from "./QRScannerModal";
import DailyQuizModal from "./DailyQuizModal";
import BadgesMilestones from "./BadgesMilestones";
import ReferralAndPromoHub from "./ReferralAndPromoHub";
import GmailHub from "./GmailHub";
import PerformanceOverview from "./PerformanceOverview";
import AttendanceProgressChart from "./AttendanceProgressChart";
import StudentOverview from "./StudentOverview";
import jsPDF from 'jspdf';
import { downloadStudentReportCardPdf } from "../lib/studentReportPdf";

interface StudentPortalProps {
  currentStudent: Student | null;
  onLoginSuccess: (student: Student) => void;
  onLogout: () => void;
}

export default function StudentPortal({ currentStudent, onLoginSuccess, onLogout }: StudentPortalProps) {
  // Login input
  const [searchQuery, setSearchQuery] = useState("");
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [loginError, setLoginError] = useState("");

  // Live collections from Firestore
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [grades, setGrades] = useState<GradeRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  // Payment popup
  const [showPayment, setShowPayment] = useState(false);
  const [showResourceLibrary, setShowResourceLibrary] = useState(false);
  const [showQuizEngine, setShowQuizEngine] = useState(false);
  const [showCourseHelper, setShowCourseHelper] = useState(false);
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);
  const [showIctQnA, setShowIctQnA] = useState(false);
  const [showDailyQuiz, setShowDailyQuiz] = useState(false);
  const [showGmailHub, setShowGmailHub] = useState(false);
  const [showReferralHub, setShowReferralHub] = useState(false);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [isOverdue, setIsOverdue] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const prevGradesRef = useRef<GradeRecord[]>([]);

  // QR scanner states
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [scannerTitle, setScannerTitle] = useState("Digital Student ID Scanner");
  const [passwordInput, setPasswordInput] = useState("");
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [showBatchTimeModal, setShowBatchTimeModal] = useState(false);
  const [customBatchTime, setCustomBatchTime] = useState(currentStudent?.batchTime || "5:00 PM - 6:00 PM (Evening Batch - 1 Hour)");
  const [batchTimeMessage, setBatchTimeMessage] = useState("");
  const [inlineCustomTime, setInlineCustomTime] = useState("");
  const [showInlineCustomInput, setShowInlineCustomInput] = useState(false);
  const [pdfDownloaded, setPdfDownloaded] = useState(false);

  // Subscribe to students list for quick simulated sign-in via email/phone
  useEffect(() => {
    const unsubStudents = subscribeToStudents((list) => {
      setAllStudents(list);
    });

    const unsubSchedules = subscribeToSchedules(setSchedules);
    const unsubGrades = subscribeToGrades(setGrades);
    const unsubAttendance = subscribeToAttendance(setAttendance);

    return () => {
      unsubStudents();
      unsubSchedules();
      unsubGrades();
      unsubAttendance();
    };
  }, []);

  useEffect(() => {
    async function checkPayment() {
      if (currentStudent && currentStudent.admissionStatus === "Active") {
        const overdue = await checkStudentPaymentOverdue(currentStudent.id);
        setIsOverdue(overdue);
        if (overdue && !notifications.includes("Your payment is overdue!")) {
           setNotifications(prev => [...prev, "Your payment is overdue!"]);
        }
      }
    }
    checkPayment();
  }, [currentStudent]);

  useEffect(() => {
    // New grade check
    if (grades.length > prevGradesRef.current.length) {
      setNotifications(prev => [...prev, "A new grade has been posted!"]);
    }
    prevGradesRef.current = grades;
  }, [grades]);

  useEffect(() => {
    if (currentStudent?.id) {
      recordStudentStudyStreak(currentStudent.id, "login", currentStudent.studyStreak);
    }
  }, [currentStudent?.id]);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setLoginError("Please enter your registered Email, Phone, or Roll No.");
      return;
    }

    const found = allStudents.find(
      (s) => 
        s.email.toLowerCase() === searchQuery.trim().toLowerCase() ||
        s.phone === searchQuery.trim() ||
        s.rollNo.toLowerCase() === searchQuery.trim().toLowerCase()
    );

    if (found) {
      if (found.password && found.password !== passwordInput) {
        setLoginError("Invalid student account password. Please enter your correct personal password.");
        return;
      }
      recordStudentStudyStreak(found.id, "login", found.studyStreak);
      onLoginSuccess(found);
      setLoginError("");
      setSearchQuery("");
      setPasswordInput("");
    } else {
      setLoginError("Student profile not found. Have you applied for admission yet?");
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) return;
    if (newPassword.length < 4) {
      setPasswordMessage("Password must be at least 4 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("New passwords do not match.");
      return;
    }
    try {
      await updateStudentPassword(currentStudent.id, newPassword);
      setPasswordMessage("Password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setShowChangePasswordModal(false);
        setPasswordMessage("");
      }, 1500);
    } catch (err) {
      setPasswordMessage("Failed to update password. Try again.");
    }
  };

  const handleUpdateBatchTime = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent || !customBatchTime.trim()) return;
    try {
      await updateStudentBatchTime(currentStudent.id, customBatchTime.trim());
      currentStudent.batchTime = customBatchTime.trim();
      setBatchTimeMessage("Batch time updated successfully!");
      setTimeout(() => {
        setShowBatchTimeModal(false);
        setBatchTimeMessage("");
      }, 1500);
    } catch (err) {
      setBatchTimeMessage("Failed to update batch time.");
    }
  };

  const handleSaveBatchTimeDirect = async (time: string) => {
    if (!currentStudent || !time.trim()) return;
    try {
      await updateStudentBatchTime(currentStudent.id, time.trim());
      currentStudent.batchTime = time.trim();
      setCustomBatchTime(time.trim());
      setBatchTimeMessage(`Batch time set to ${time.trim()} successfully!`);
      setTimeout(() => {
        setBatchTimeMessage("");
      }, 3000);
    } catch (err) {
      setBatchTimeMessage("Failed to update batch time.");
    }
  };

  const generateCertificate = (student: Student) => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    // Simple Certificate Design
    doc.setFillColor(250, 250, 250);
    doc.rect(0, 0, 297, 210, 'F');
    doc.setDrawColor(30, 41, 59);
    doc.setLineWidth(2);
    doc.rect(10, 10, 277, 190);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(30);
    doc.text("Certificate of Completion", 148.5, 50, { align: 'center' });
    
    doc.setFontSize(16);
    doc.text("This is to certify that", 148.5, 80, { align: 'center' });
    doc.setFontSize(24);
    doc.text(student.name, 148.5, 100, { align: 'center' });
    
    doc.setFontSize(16);
    doc.text(`has successfully completed the course ${currentCourse?.title}`, 148.5, 120, { align: 'center' });
    
    doc.text("Digitally Signed by Sazzad ICT Learning HUB", 148.5, 170, { align: 'center' });
    
    doc.save(`Certificate_${student.name}.pdf`);
  };

  const generateStudentReport = (student: Student) => {
    downloadStudentReportCardPdf({
      student,
      course: currentCourse,
      grades,
      attendance
    });
    setPdfDownloaded(true);
    setTimeout(() => setPdfDownloaded(false), 2500);
  };

  // Calculate statistics
  const currentCourse = COURSES.find(c => c.id === currentStudent?.enrolledCourseId);
  const studentGrades = grades.filter(g => g.studentId === currentStudent?.id);
  
  // Calculate attendance metrics
  const courseAttendance = attendance.filter(a => a.courseId === currentStudent?.enrolledCourseId);
  const totalClasses = courseAttendance.length;
  const attendedClasses = courseAttendance.filter(a => a.presentStudents.includes(currentStudent?.id || "")).length;
  const attendancePct = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 100;
  
  const isEligible = studentGrades.length > 0 && studentGrades.every(g => g.score >= 60);

  const badges = [];
  if (totalClasses > 0 && attendancePct === 100) badges.push({ name: "100% Attendance", color: "text-emerald-500", bg: "bg-emerald-50 border-emerald-200" });
  if (studentGrades.some(g => g.score > 90)) badges.push({ name: "Top Grader", color: "text-amber-500", bg: "bg-amber-50 border-amber-200" });
  if (totalClasses > 5 && attendancePct > 80) badges.push({ name: "Consistent Learner", color: "text-indigo-500", bg: "bg-indigo-50 border-indigo-200" });

  useEffect(() => {
    // Attendance threshold check (threshold: 75%)
    if (totalClasses > 5 && attendancePct < 75) {
      if (!notifications.includes("Attendance dropped below 75%!")) {
        setNotifications(prev => [...prev, "Attendance dropped below 75%!"]);
      }
    }
  }, [attendancePct, totalClasses]);

  // Filter book resources for the student's specific course
  const studentBooks = BOOKS; // let them access all books for comprehensive studies

  return (
    <div className={`${isDarkMode ? 'dark' : ''} w-full`}>
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-200 py-12 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Sign In Screen if not logged in */}
        {!currentStudent ? (
          <div className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden relative">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
              title="Toggle Theme"
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <div className="bg-slate-900 p-6 sm:p-8 text-white text-center pt-10 sm:pt-12">
              <div className="h-16 w-16 mx-auto rounded-full bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center mb-3">
                <img
                  src="/assets/aistudio/logo_9a2cc00c.jpg"
                  alt="Sazzad ICT Learning HUB Logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="text-2xl font-black">Student Portal Sign In</h3>
              <p className="text-slate-400 text-xs sm:text-sm mt-1">Enter your credential to view attendance, grades, and schedules</p>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Registered Email, Phone, or Roll No</label>
                  <input
                    id="search-portal-query"
                    type="text"
                    placeholder="e.g. sohana.binte@gmail.com or 01637029151"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Student Account Password</label>
                  <input
                    id="search-portal-password"
                    type="password"
                    placeholder="Enter personal account password (optional for demo)"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white text-sm sm:text-base"
                  />
                </div>

                {loginError && (
                  <p className="text-rose-500 text-xs font-semibold flex items-center gap-1.5 bg-rose-50 p-3 rounded-lg border border-rose-100">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    {loginError}
                  </p>
                )}

                <button
                  id="portal-signin-btn"
                  type="submit"
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition"
                >
                  Access Student Portal
                </button>

                <div className="relative flex items-center justify-center my-3 text-[10px] uppercase text-slate-400 font-extrabold tracking-widest">
                  <span className="absolute bg-white dark:bg-slate-900 px-3 z-10">Or scan card</span>
                  <hr className="w-full border-slate-200 dark:border-slate-800" />
                </div>

                <button
                  id="portal-qr-signin-btn"
                  type="button"
                  onClick={() => {
                    setScannerTitle("Scan Digital ID to Sign In");
                    setIsQRScannerOpen(true);
                  }}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-extrabold rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 transition"
                >
                  <Camera className="h-4 w-4 text-indigo-500 shrink-0" />
                  Scan Student ID QR
                </button>
              </form>

              {/* Guide/Mock suggestions for easy review */}
              <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Instant Demo Accounts (from database):</p>
                <div className="space-y-2">
                  <div 
                    onClick={() => { setSearchQuery("sohana.binte@gmail.com"); setLoginError(""); }}
                    className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-indigo-400 cursor-pointer flex justify-between items-center text-xs transition"
                  >
                    <div>
                      <p className="font-bold text-slate-700 dark:text-slate-300">Sohana Binte (Active Student)</p>
                      <p className="text-slate-400">Email: sohana.binte@gmail.com | Phone: 01637029151</p>
                    </div>
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 font-extrabold rounded text-[10px]">Active</span>
                  </div>

                  <div 
                    onClick={() => { setSearchQuery("tasnia@example.com"); setLoginError(""); }}
                    className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-indigo-400 cursor-pointer flex justify-between items-center text-xs transition"
                  >
                    <div>
                      <p className="font-bold text-slate-700 dark:text-slate-300">Tasnia Rahman (Needs Payment)</p>
                      <p className="text-slate-400">Email: tasnia@example.com</p>
                    </div>
                    <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-800 font-extrabold rounded text-[10px]">Pending</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <>
            <div className={showResourceLibrary && !showQuizEngine && !showCourseHelper && !showPaymentHistory && !showIctQnA ? '' : 'hidden'}>
              <ResourceLibrary />
            </div>
            
            <div className={showQuizEngine && !showResourceLibrary && !showCourseHelper && !showPaymentHistory && !showIctQnA ? '' : 'hidden'}>
              <QuizEngine student={currentStudent} onBack={() => setShowQuizEngine(false)} />
            </div>

            <div className={showCourseHelper && !showResourceLibrary && !showQuizEngine && !showPaymentHistory && !showIctQnA ? '' : 'hidden'}>
              <CourseHelper course={currentCourse} onBack={() => setShowCourseHelper(false)} />
            </div>

            <div className={showPaymentHistory && !showResourceLibrary && !showQuizEngine && !showCourseHelper && !showIctQnA ? '' : 'hidden'}>
              <PaymentHistory 
                student={currentStudent} 
                course={currentCourse} 
                onBack={() => setShowPaymentHistory(false)}
                onPayCash={() => {
                  setShowPaymentHistory(false);
                  setShowPayment(true);
                }}
              />
            </div>

            <div className={showIctQnA && !showResourceLibrary && !showQuizEngine && !showCourseHelper && !showPaymentHistory && !showReferralHub ? '' : 'hidden'}>
              <IctChapterQnA 
                student={currentStudent} 
                onBack={() => setShowIctQnA(false)} 
                onStreakActivity={() => {
                  if (currentStudent?.id) {
                    recordStudentStudyStreak(currentStudent.id, "qna_interaction", currentStudent.studyStreak);
                  }
                }}
              />
            </div>

            <div className={showReferralHub && !showResourceLibrary && !showQuizEngine && !showCourseHelper && !showPaymentHistory && !showIctQnA ? '' : 'hidden'}>
              <div className="py-6 space-y-4">
                <button 
                  onClick={() => setShowReferralHub(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-300 transition"
                >
                  ← Back to Portal Dashboard
                </button>
                <ReferralAndPromoHub student={currentStudent} />
              </div>
            </div>

            <div className={showResourceLibrary || showQuizEngine || showCourseHelper || showPaymentHistory || showIctQnA || showReferralHub ? 'hidden' : ''}>
              {/* Student Portal Dashboard */}
              <div className="space-y-8">
            
            {/* Dashboard Welcome Header */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-2xl shadow-md">
                  {currentStudent.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-black text-slate-800 dark:text-slate-200">{currentStudent.name}</h2>
                    <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                      currentStudent.admissionStatus === "Active"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-yellow-100 text-yellow-800 animate-pulse"
                    }`}>
                      {currentStudent.admissionStatus} Admission
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs sm:text-sm mt-1">
                    Roll/ID: <strong className="text-slate-700 dark:text-slate-300">{currentStudent.rollNo}</strong> • Course: <strong className="text-indigo-600">{currentCourse?.title}</strong>
                    {currentStudent.batch && (
                      <> • Batch: <strong className="text-cyan-600">{currentStudent.batch}</strong></>
                    )}
                  </p>
                  {badges.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {badges.map((b, i) => (
                        <span key={i} className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-md border ${b.bg} ${b.color}`}>
                          <Award className="h-3 w-3" /> {b.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Status and Logouts */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                  title="Toggle Theme"
                >
                  {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>

                <button
                  onClick={() => {
                    setScannerTitle("Verify Digital Student ID");
                    setIsQRScannerOpen(true);
                  }}
                  className="px-4 py-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  title="Scan & verify a digital student ID's validity"
                >
                  <Camera className="h-3.5 w-3.5 shrink-0" />
                  Verify ID (QR Scanner)
                </button>

                {currentStudent.admissionStatus === "Pending" && (
                  <button
                    id="pay-fee-dashboard-btn"
                    onClick={() => setShowPayment(true)}
                    className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition shadow-lg shadow-emerald-600/20"
                  >
                    <CreditCard className="h-4 w-4" />
                    Pay Fee (SSL Commerz)
                  </button>
                )}

                {isEligible && (
                  <button
                    onClick={() => generateCertificate(currentStudent)}
                    className="px-5 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition shadow-lg shadow-purple-600/20"
                  >
                    <Award className="h-4 w-4" />
                    Download Certificate
                  </button>
                )}

                <button
                  id="download-report-btn"
                  type="button"
                  onClick={() => generateStudentReport(currentStudent)}
                  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition shadow-lg shadow-indigo-600/20 cursor-pointer"
                >
                  {pdfDownloaded ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                  {pdfDownloaded ? "Report Card Downloaded" : "Download as PDF"}
                </button>
                
                <button
                  onClick={() => setShowResourceLibrary(!showResourceLibrary)}
                  className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition"
                >
                  {showResourceLibrary ? "Back to Dashboard" : "Resource Library"}
                </button>

                <button
                  onClick={() => setShowQuizEngine(true)}
                  className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition"
                >
                  Take a Quiz
                </button>

                <button
                  onClick={() => setShowPaymentHistory(true)}
                  className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Banknote className="h-4 w-4" />
                  Payment History & Cash Ledger
                </button>

                <a
                  href="#student-overview"
                  className="px-4 py-2 bg-cyan-50 dark:bg-cyan-950/30 hover:bg-cyan-100 dark:hover:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Sparkles className="h-4 w-4" />
                  Student Overview
                </a>

                <a
                  href="#performance-overview"
                  className="px-4 py-2 bg-indigo-50 dark:bg-indigo-950/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  <BarChart3 className="h-4 w-4" />
                  Performance Overview
                </a>

                <a
                  href="#attendance-progress-chart"
                  className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  <CheckCircle className="h-4 w-4" />
                  Attendance & Progress
                </a>

                <button
                  onClick={() => setShowChangePasswordModal(true)}
                  className="px-4 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-900/40 text-amber-700 dark:text-amber-400 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Change Password
                </button>

                <button
                  onClick={() => setShowBatchTimeModal(true)}
                  className="px-4 py-2 bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950/30 dark:hover:bg-cyan-900/40 text-cyan-700 dark:text-cyan-400 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Clock className="h-4 w-4" />
                  Customize Batch Time ({currentStudent.batchTime ? currentStudent.batchTime.split(" (")[0] : "Set Time"})
                </button>

                <button
                  onClick={() => setShowCourseHelper(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-2"
                >
                  <Bot className="h-4 w-4" />
                  AI Course Helper
                </button>

                <button
                  onClick={() => setShowIctQnA(true)}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow shadow-cyan-600/10"
                >
                  <Sparkles className="h-4 w-4" />
                  Premium ICT Q&A
                </button>

                <button
                  onClick={() => setShowDailyQuiz(true)}
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow shadow-purple-600/10"
                >
                  <Award className="h-4 w-4" />
                  Daily Quick Quiz & Leaderboard
                </button>

                <button
                  onClick={() => setShowGmailHub(true)}
                  className="px-4 py-2 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow shadow-rose-600/10"
                >
                  <Mail className="h-4 w-4" />
                  Gmail Workspace Hub
                </button>

                <button
                  onClick={() => setShowReferralHub(true)}
                  className="px-4 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow shadow-teal-600/10"
                >
                  <Gift className="h-4 w-4" />
                  Refer a Friend & Vouchers
                </button>

                <a
                  href="https://wa.me/1234567890?text=Hello,%20I%20need%20help%20with%20my%20student%20portal."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-2"
                >
                  <MessageSquare className="h-4 w-4" />
                  Quick Support
                </a>
                
                <button
                  id="portal-logout-btn"
                  onClick={onLogout}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition"
                >
                  Sign Out of Portal
                </button>
              </div>
            </div>

            {/* Warning Callout for Pending Students showing Official Merchant Number 01725920977 */}
            {currentStudent.admissionStatus === "Pending" && (
              <div className="bg-amber-50/80 border border-amber-200/60 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
                <div className="space-y-2 max-w-3xl">
                  <h4 className="text-base font-black text-amber-800 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                    Admission Pending: Complete Course Fee Payment
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                    To activate your academic files, join upcoming live digital classes, and access premium reference guidebooks, please pay the course fee. Send money to Sazzad Learning HUB's official coordinates or click the secure checkout gateway.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-amber-100 w-fit">
                    <span className="font-medium text-slate-500">Official Wallet Recipient:</span>
                    <strong className="text-indigo-900 font-extrabold select-all text-sm bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">01725920977</strong>
                    <span className="text-[10px] bg-pink-100 text-pink-700 px-1.5 py-0.5 rounded-md font-bold">bKash</span>
                    <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-md font-bold">Nagad</span>
                    <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-md font-bold">Rocket</span>
                  </div>
                </div>
                <button
                  id="pay-fee-banner-btn"
                  onClick={() => setShowPayment(true)}
                  className="w-full md:w-auto shrink-0 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10 transition"
                >
                  <CreditCard className="h-4.5 w-4.5" />
                  Pay 5,000 BDT via SSLCommerz
                </button>
              </div>
            )}

            {/* Student Overview Hub (Recent Progress, Real-time Attendance, and Upcoming Class Schedule) */}
            <div id="student-overview" className="scroll-mt-6">
              <StudentOverview
                student={currentStudent}
                course={currentCourse}
                attendance={attendance}
                schedules={schedules}
                grades={studentGrades}
                onOpenBatchTimeModal={() => setShowBatchTimeModal(true)}
                onNavigateToPerformance={() => {
                  const el = document.getElementById("performance-overview");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                onNavigateToQuiz={() => setShowDailyQuiz(true)}
                onNavigateToResources={() => setShowResourceLibrary(true)}
                onOpenQnA={() => setShowIctQnA(true)}
                onOpenPayment={() => setShowPayment(true)}
              />
            </div>

            {/* Performance Overview Widget (Completed Assignments Progress Bar & Grades Bar Chart) */}
            <div id="performance-overview" className="scroll-mt-6">
              <PerformanceOverview
                student={currentStudent}
                course={currentCourse}
                grades={grades}
                onOpenQuickQuiz={() => setShowDailyQuiz(true)}
              />
            </div>

            {/* Recharts Attendance & Progress Analytics Chart + PDF Export */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Report Card &amp; Progress Analytics Export
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Export complete grades, assignment progress, attendance records, and study streak as an official PDF transcript.
                  </p>
                </div>
                <button
                  type="button"
                  id="download-progress-pdf-btn"
                  onClick={() => generateStudentReport(currentStudent)}
                  className="px-4 py-2.5 bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition shrink-0 self-start sm:self-auto cursor-pointer shadow-sm"
                >
                  {pdfDownloaded ? <Check className="h-4 w-4 text-emerald-400" /> : <Download className="h-4 w-4 text-cyan-400" />}
                  {pdfDownloaded ? "Downloaded PDF" : "Download as PDF"}
                </button>
              </div>
              <AttendanceProgressChart
                student={currentStudent}
                course={currentCourse}
                attendance={attendance}
                grades={grades}
              />
            </div>

            {/* Batch Time Customization & Payment History Hub */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Card 1: Batch Time Customization (HSC 27 & HSC 28) */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 text-xs font-black rounded-xl uppercase tracking-wider flex items-center gap-1.5 border border-cyan-200 dark:border-cyan-800">
                      <Clock className="h-3.5 w-3.5" /> Batch Schedule (HSC 27 & 28)
                    </span>
                    <button
                      onClick={() => setShowBatchTimeModal(true)}
                      className="text-xs font-bold text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      Advanced Options →
                    </button>
                  </div>

                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    Batch Time Customization
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Select your preferred shift or customize a specific timing according to your college class routine.
                  </p>

                  {/* Current Active Slot Display */}
                  <div className="mt-4 p-4 bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-transparent border border-cyan-500/20 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Current Assigned Shift (1 Hour):</span>
                      <p className="text-base font-black text-cyan-700 dark:text-cyan-300 flex items-center gap-2 mt-0.5">
                        <Clock className="h-4 w-4 shrink-0" />
                        {currentStudent.batchTime || "5:00 PM - 6:00 PM (Evening Batch - 1 Hour)"}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs font-bold rounded-lg border border-cyan-500/30">
                      1-Hour Slot
                    </span>
                  </div>

                  {batchTimeMessage && (
                    <div className="mt-3 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                      {batchTimeMessage}
                    </div>
                  )}

                  {/* Standard Shift Preset Options */}
                  <div className="mt-4 space-y-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Standard 1-Hour Batch Slots:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        { label: "Afternoon Batch", time: "3:00 PM - 4:00 PM (Afternoon Batch - 1 Hour)" },
                        { label: "Late Afternoon", time: "4:00 PM - 5:00 PM (Late Afternoon - 1 Hour)" },
                        { label: "Evening Batch", time: "5:00 PM - 6:00 PM (Evening Batch - 1 Hour)" },
                        { label: "Sunset Batch", time: "6:00 PM - 7:00 PM (Sunset Batch - 1 Hour)" },
                        { label: "Night Prime Batch", time: "7:00 PM - 8:00 PM (Night Prime Batch - 1 Hour)" },
                        { label: "Morning Special", time: "10:00 AM - 11:00 AM (Morning Special - 1 Hour)" },
                      ].map((slot, idx) => {
                        const isSelected = (currentStudent.batchTime || "").includes(slot.time.split(" ")[0]);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSaveBatchTimeDirect(slot.time)}
                            className={`p-2.5 rounded-xl text-left border transition text-xs font-bold flex items-center justify-between cursor-pointer ${
                              isSelected
                                ? "bg-cyan-600 text-white border-cyan-600 shadow-sm"
                                : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-cyan-500"
                            }`}
                          >
                            <div>
                              <p className="font-extrabold">{slot.label}</p>
                              <p className={`text-[11px] font-mono ${isSelected ? "text-cyan-100" : "text-slate-500"}`}>{slot.time.split(" (")[0]}</p>
                            </div>
                            {isSelected && <Check className="h-4 w-4 shrink-0 text-white" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom Time Input Toggle */}
                  <div className="mt-3">
                    {!showInlineCustomInput ? (
                      <button
                        type="button"
                        onClick={() => setShowInlineCustomInput(true)}
                        className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        + Type custom shift timing (e.g. 8:00 PM - 9:00 PM)
                      </button>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (inlineCustomTime.trim()) {
                            handleSaveBatchTimeDirect(inlineCustomTime.trim());
                            setInlineCustomTime("");
                            setShowInlineCustomInput(false);
                          }
                        }}
                        className="flex items-center gap-2 mt-2"
                      >
                        <input
                          type="text"
                          required
                          placeholder="e.g. 8:00 PM - 9:00 PM (1 Hour Shift)"
                          value={inlineCustomTime}
                          onChange={(e) => setInlineCustomTime(e.target.value)}
                          className="flex-grow px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                        <button
                          type="submit"
                          className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition shrink-0 cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowInlineCustomInput(false)}
                          className="px-2 py-2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>HSC 2027 & HSC 2028 Academic Sessions</span>
                  <span className="text-cyan-600 font-bold">Auto-synced to Cloud</span>
                </div>
              </div>

              {/* Card 2: Payment History & Cash for Paid Hub */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-black rounded-xl uppercase tracking-wider flex items-center gap-1.5 border border-emerald-200 dark:border-emerald-800">
                      <Banknote className="h-3.5 w-3.5" /> Cash & Fees Management
                    </span>
                    <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                      currentStudent.admissionStatus === "Active"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-400"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-400"
                    }`}>
                      {currentStudent.admissionStatus === "Active" ? "Fee Paid & Active" : "Admission Due"}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    Payment History & Cash Received
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Direct access to official fee ledger receipts, offline cash vouchers received at campus, and digital payments.
                  </p>

                  {/* Summary Box */}
                  <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Total Course Fee:</span>
                      <strong className="text-slate-900 dark:text-white font-bold">
                        {(currentCourse?.fee || (currentStudent.batch?.includes("28") ? 4500 : 3000)).toLocaleString()} BDT
                      </strong>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Paid Amount:</span>
                      <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
                        {(currentStudent.paidAmount || (currentStudent.admissionStatus === "Active" ? (currentCourse?.fee || (currentStudent.batch?.includes("28") ? 4500 : 3000)) : 0)).toLocaleString()} BDT
                      </strong>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Settlement Method:</span>
                      <span className="font-bold flex items-center gap-1 text-slate-700 dark:text-slate-300 capitalize">
                        {currentStudent.paymentMethod === "cash" ? (
                          <span className="text-emerald-600 flex items-center gap-1">
                            <Banknote className="h-3.5 w-3.5" /> Physical Cash (Campus Desk)
                          </span>
                        ) : (
                          <span className="text-indigo-600 flex items-center gap-1">
                            <CreditCard className="h-3.5 w-3.5" /> {currentStudent.paymentMethod || "bKash / Online"}
                          </span>
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Voucher / Txn ID:</span>
                      <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">
                        {currentStudent.paymentTxnId || (currentStudent.payments?.[0]?.txnId) || "PAID-VERIFIED"}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200/60 dark:border-slate-800">
                      <span className="text-slate-500">Official Receiving Desk:</span>
                      <span className="text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                        Joypurhat Main Campus Desk (Md Sazzad Hossain)
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
                    <button
                      id="view-payment-history-btn"
                      onClick={() => setShowPaymentHistory(true)}
                      className="w-full sm:w-1/2 py-2.5 px-3 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <FileText className="h-4 w-4" />
                      View Full Ledger & Invoices
                    </button>
                    <button
                      id="pay-cash-gateway-btn"
                      onClick={() => setShowPayment(true)}
                      className="w-full sm:w-1/2 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
                    >
                      <Banknote className="h-4 w-4" />
                      Pay via Cash / Online
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Cash receipts recorded at Joypurhat campus</span>
                  <span className="text-emerald-600 font-bold">100% Verified</span>
                </div>
              </div>

            </div>

            {/* Calendar Heatmap */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-600" />
                Attendance Calendar ({new Date().toLocaleString('default', { month: 'long', year: 'numeric' })})
              </h3>
              
              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                  <div key={`day-${idx}`} className="text-[10px] font-bold text-slate-400 text-center pb-2">{day}</div>
                ))}
                
                {Array.from({ length: new Date(new Date().getFullYear(), new Date().getMonth(), 1).getDay() }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square" />
                ))}
                
                {Array.from({ length: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() }).map((_, i) => {
                  const day = i + 1;
                  const dateString = new Date(new Date().getFullYear(), new Date().getMonth(), day).toISOString().split('T')[0];
                  const record = attendance.find(a => a.date === dateString && a.courseId === currentStudent?.enrolledCourseId);
                  const isPresent = record?.presentStudents.includes(currentStudent?.id || "");
                  const statusColor = record ? (isPresent ? "bg-emerald-500" : "bg-rose-500") : "bg-slate-100";
                  
                  return (
                    <div 
                      key={day}
                      className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-bold ${statusColor} text-white`}
                      title={`${dateString}: ${record ? (isPresent ? "Present" : "Absent") : "No Class"}`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Badges & Milestones Center */}
            <BadgesMilestones student={currentStudent} grades={studentGrades} attendance={attendance} />

            {/* Main Portal Section Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Side: Schedules & Grades */}
              <div className="lg:col-span-8 space-y-8">
                
                {/* Real-time Schedule Board */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-indigo-600" />
                    Real-time Class Schedule
                  </h3>

                  <div className="space-y-4">
                    {schedules.filter(s => s.courseId === currentStudent.enrolledCourseId).length === 0 ? (
                      <div className="text-center py-8 bg-slate-50 dark:bg-slate-950 border border-dashed rounded-xl text-slate-400 text-sm">
                        No scheduled classes loaded at this moment. Stay tuned!
                      </div>
                    ) : (
                      schedules
                        .filter(s => s.courseId === currentStudent.enrolledCourseId)
                        .map((sched) => (
                          <div 
                            key={sched.id}
                            className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                  sched.status === "Live"
                                    ? "bg-rose-100 text-rose-800 animate-pulse border border-rose-200"
                                    : sched.status === "Completed"
                                      ? "bg-slate-200 text-slate-700 dark:text-slate-300"
                                      : "bg-indigo-100 text-indigo-800"
                                }`}>
                                  {sched.status}
                                </span>
                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                  <Calendar className="h-3.5 w-3.5" />
                                  {sched.date} at {sched.time}
                                </span>
                              </div>
                              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm sm:text-base mt-2">{sched.topic}</h4>
                            </div>

                            {sched.status === "Live" && currentStudent.admissionStatus === "Active" ? (
                              <a
                                href={sched.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition shrink-0 self-start sm:self-center"
                              >
                                <Play className="h-3.5 w-3.5 fill-white" />
                                Join Live Class
                              </a>
                            ) : sched.status === "Upcoming" && currentStudent.admissionStatus === "Active" ? (
                              <button
                                disabled
                                className="px-4 py-2 bg-slate-200 text-slate-500 font-bold text-xs rounded-xl shrink-0 self-start sm:self-center"
                              >
                                Locked (Upcoming)
                              </button>
                            ) : (
                              <button
                                disabled
                                className="px-4 py-2 bg-slate-100 text-slate-400 text-xs rounded-xl cursor-not-allowed shrink-0"
                                title="Please pay course fee to unlock class links"
                              >
                                {currentStudent.admissionStatus === "Pending" ? "Locked (Pay Fee)" : "No Link"}
                              </button>
                            )}
                          </div>
                        ))
                    )}
                  </div>
                </div>

                {/* Real-time Grades & Instructor Feedback (Report Card) */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-emerald-500" />
                      Logical Grade Sheet &amp; Report Card
                    </h3>
                    <button
                      type="button"
                      id="download-gradecard-pdf-btn"
                      onClick={() => generateStudentReport(currentStudent)}
                      className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition shrink-0 self-start sm:self-auto cursor-pointer"
                    >
                      {pdfDownloaded ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
                      {pdfDownloaded ? "Downloaded PDF" : "Download as PDF"}
                    </button>
                  </div>

                  {studentGrades.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 dark:bg-slate-950 border border-dashed rounded-xl text-slate-400 text-sm space-y-1">
                      <p>No exams graded yet for your profile.</p>
                      <p className="text-xs text-slate-400">Your instructor, Md Sazzad Hossain, will grade your logic sheets soon!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {studentGrades.map((grade) => (
                        <div 
                          key={grade.id}
                          className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <span className="text-xs text-slate-400 block font-semibold">Chapter {grade.chapterNo}: {grade.chapterTitle}</span>
                            <h4 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm sm:text-base mt-1">Instructor Review & Feedback</h4>
                            <p className="text-xs text-emerald-700 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100 mt-2 font-medium">
                              "{grade.remarks}"
                            </p>
                          </div>

                          <div className="text-center shrink-0 self-end sm:self-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-2xl shadow-sm min-w-[80px]">
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Score</span>
                            <span className="text-2xl font-black text-indigo-600">{grade.score}</span>
                            <span className="text-xs text-slate-400">/100</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quiz Scores */}
                {currentStudent.quizScores && currentStudent.quizScores.length > 0 && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
                      <CheckCircle className="h-6 w-6 text-emerald-600" />
                      Quiz History
                    </h3>

                    <div className="space-y-4">
                      {currentStudent.quizScores.map((score, i) => (
                        <div 
                          key={i}
                          className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <span className="text-xs text-slate-400 block font-semibold">{new Date(score.date).toLocaleDateString()}</span>
                            <h4 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm sm:text-base mt-1">
                              {score.quizId === 'quiz-1' ? 'Number Systems' : (score.quizId === 'quiz-2' ? 'HTML Basics' : score.quizId)}
                            </h4>
                          </div>

                          <div className="text-center shrink-0 self-end sm:self-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-2xl shadow-sm min-w-[80px]">
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Score</span>
                            <span className="text-2xl font-black text-indigo-600">{score.score}</span>
                            <span className="text-xs text-slate-400">/{score.total}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Right Side: Chapter PDF Resources (Blocked if Pending) & Digital ID Card */}
              <div className="lg:col-span-4 space-y-6">
                {currentStudent && (
                  <DigitalStudentID 
                    student={currentStudent} 
                    courseTitle={currentCourse?.title || "ICT Academic Course"} 
                  />
                )}

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-indigo-600" />
                    Chapter PDF Locker
                  </h3>

                  {currentStudent.admissionStatus === "Pending" ? (
                    
                    /* Blocked State if Unpaid */
                    <div className="p-5 bg-yellow-50 border border-yellow-200 rounded-2xl text-center space-y-4">
                      <div className="inline-flex p-3 bg-yellow-100 rounded-full text-yellow-600">
                        <AlertTriangle className="h-8 w-8 animate-bounce" />
                      </div>
                      <h4 className="font-bold text-yellow-800 text-sm">PDF Download Locked</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        To study the different writers' books and download chapter-wise PDF materials, please complete your course fee payment of 5,000 BDT.
                      </p>
                      
                      <button
                        id="portal-pay-now-action"
                        onClick={() => setShowPayment(true)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition"
                      >
                        <CreditCard className="h-4 w-4" />
                        Pay with SSL COMMERZE
                      </button>
                    </div>
                  ) : (
                    
                    /* Active State: Download allowed */
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500 leading-relaxed mb-2">
                        You have unlocked premium guides! Download chapters as high-quality PDF references.
                      </p>

                      {studentBooks.map((book) => (
                        <div key={book.id} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-700 rounded-xl space-y-2">
                          <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 block truncate">{book.title}</h4>
                          <div className="space-y-1">
                            {book.chapters.slice(0, 3).map((ch) => (
                              <div key={ch.chapterNo} className="flex justify-between items-center bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-700 text-xs">
                                <span className="font-semibold text-slate-600 text-[11px] truncate">
                                  Ch {ch.chapterNo}: {ch.title.substring(0, 18)}...
                                </span>
                                <button
                                  id={`portal-pdf-dl-${book.id}-${ch.chapterNo}`}
                                  onClick={() => alert(`Downloading Chapter ${ch.chapterNo} PDF from ${book.title}.`)}
                                  className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"
                                  title="Download Chapter PDF"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              </div>

            </div>

          </div>
        </div>
      </>
    )}

      </div>

      {/* SSL Commerz Payment Modal */}
      {showPayment && currentStudent && (
        <PaymentGateway
          student={currentStudent}
          onPaymentSuccess={() => {
            setShowPayment(false);
            // Refresh local attendance/profile details
          }}
          onClose={() => setShowPayment(false)}
        />
      )}

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        allStudents={allStudents}
        onLoginSuccess={onLoginSuccess}
        title={scannerTitle}
      />

      {/* Daily Quick Quiz & Leaderboard Modal */}
      {showDailyQuiz && currentStudent && (
        <DailyQuizModal
          student={currentStudent}
          onClose={() => setShowDailyQuiz(false)}
        />
      )}

      {/* Gmail Workspace Hub Modal */}
      {showGmailHub && (
        <GmailHub
          student={currentStudent}
          onClose={() => setShowGmailHub(false)}
        />
      )}

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-indigo-600" />
                Update Student Portal Password
              </h3>
              <button 
                onClick={() => { setShowChangePasswordModal(false); setPasswordMessage(""); }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">New Password</label>
                <input
                  type="password"
                  placeholder="At least 4 characters"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {passwordMessage && (
                <p className={`text-xs font-bold p-3 rounded-xl ${passwordMessage.includes('success') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                  {passwordMessage}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowChangePasswordModal(false); setPasswordMessage(""); }}
                  className="px-4 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition"
                >
                  Save New Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch Time Modal */}
      {showBatchTimeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="h-5 w-5 text-cyan-600" />
                Customize Batch Time (HSC 27 & 28)
              </h3>
              <button 
                onClick={() => { setShowBatchTimeModal(false); setBatchTimeMessage(""); }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleUpdateBatchTime} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Standard 1-Hour Shifts (Click to Select):</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                  {[
                    { label: "Afternoon Shift", time: "3:00 PM - 4:00 PM (Afternoon Batch - 1 Hour)" },
                    { label: "Late Afternoon Shift", time: "4:00 PM - 5:00 PM (Late Afternoon - 1 Hour)" },
                    { label: "Evening Shift", time: "5:00 PM - 6:00 PM (Evening Batch - 1 Hour)" },
                    { label: "Sunset Shift", time: "6:00 PM - 7:00 PM (Sunset Batch - 1 Hour)" },
                    { label: "Night Prime Shift", time: "7:00 PM - 8:00 PM (Night Prime Batch - 1 Hour)" },
                    { label: "Morning Special Shift", time: "10:00 AM - 11:00 AM (Morning Special - 1 Hour)" },
                  ].map((slot, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCustomBatchTime(slot.time)}
                      className={`p-2.5 rounded-xl text-left border text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                        customBatchTime === slot.time 
                          ? "bg-cyan-50 dark:bg-cyan-950/40 border-cyan-500 text-cyan-700 dark:text-cyan-300" 
                          : "border-slate-200 dark:border-slate-800 hover:border-cyan-300 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <div>
                        <span>{slot.label}</span>
                        <span className="block text-[11px] font-mono text-slate-400">{slot.time.split(" (")[0]}</span>
                      </div>
                      {customBatchTime === slot.time && <Check className="h-4 w-4 text-cyan-600" />}
                    </button>
                  ))}
                </div>

                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Or Type Custom Batch Time (1 Hour):</label>
                <input
                  type="text"
                  placeholder="e.g. 8:00 PM - 9:00 PM (1 Hour)"
                  value={customBatchTime}
                  onChange={e => setCustomBatchTime(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              {batchTimeMessage && (
                <p className={`text-xs font-bold p-3 rounded-xl ${batchTimeMessage.includes('success') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                  {batchTimeMessage}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowBatchTimeModal(false); setBatchTimeMessage(""); }}
                  className="px-4 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl shadow-md transition"
                >
                  Save Batch Time
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="fixed top-20 right-4 z-50 space-y-2">
          {notifications.map((notif, i) => (
            <div key={i} className="bg-rose-600 text-white p-4 rounded-xl shadow-lg flex items-center gap-3">
              <AlertTriangle className="h-5 w-5" />
              {notif}
              <button 
                onClick={() => setNotifications(prev => prev.filter((_, idx) => idx !== i))}
                className="ml-2 hover:bg-rose-500 rounded-full p-1"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
