import React, { useState, useEffect, useRef, useMemo } from "react";
import { Student, ClassSchedule, GradeRecord, AttendanceRecord, IctQuestion } from "../types";
import { 
  subscribeToStudents, 
  subscribeToSchedules, 
  subscribeToGrades, 
  subscribeToAttendance, 
  updateStudentStatus,
  addStudentGrade,
  addClassSchedule,
  recordAttendance,
  subscribeToIctQuestions,
  addIctQuestion,
  deleteIctQuestion,
  addStudent
} from "../lib/firestoreService";
import { COURSES, BOOKS } from "../data/coursesAndBooks";
import {
  Bell, Users, CheckCircle, ShieldAlert, Award, Calendar, 
  BookOpen, Plus, ClipboardCheck, MessageSquare, Landmark, LogIn, Phone, Mail,
  Server, Database, Activity, Terminal, Search, RefreshCw, HardDrive, Wifi,
  Sliders, Check, AlertCircle, Play, Info, LogOut, Cpu, Settings, Upload, FileText, Download, ExternalLink, Bookmark, ShieldCheck
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import InternalNotesModal from './InternalNotesModal';
import SMSModal from './SMSModal';

interface AdminPanelProps {
  isAdminLoggedIn: boolean;
  onAdminLogin: () => void;
  onAdminLogout: () => void;
}

export default function AdminPanel({ isAdminLoggedIn, onAdminLogin, onAdminLogout }: AdminPanelProps) {
  const [pin, setPin] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showSMSModal, setShowSMSModal] = useState(false);

  // Firestore live states
  const [students, setStudents] = useState<Student[]>([]);
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [grades, setGrades] = useState<GradeRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  // Form states: New Schedule
  const [newTopic, setNewTopic] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newCourseId, setNewCourseId] = useState("hsc-ict");
  const [newLink, setNewLink] = useState("https://meet.google.com/ict-live-session");

  // Form states: New Grade
  const [gradeStudentId, setGradeStudentId] = useState("");
  const [gradeCourseId, setGradeCourseId] = useState("hsc-ict");
  const [gradeChapterNo, setGradeChapterNo] = useState(1);
  const [gradeChapterTitle, setGradeChapterTitle] = useState("");
  const [gradeScore, setGradeScore] = useState(85);
  const [gradeRemarks, setGradeRemarks] = useState("");

  // Form states: Take Attendance
  const [attCourseId, setAttCourseId] = useState("hsc-ict");
  const [attDate, setAttDate] = useState(new Date().toISOString().split("T")[0]);
  const [attPresents, setAttPresents] = useState<string[]>([]);

  // Real-time notification system states
  const [showNotifications, setShowNotifications] = useState(false);
  const [toasts, setToasts] = useState<{ id: string; title: string; description: string; type: "admission" | "payment"; studentId: string }[]>([]);
  const [selectedStudentForNotes, setSelectedStudentForNotes] = useState<Student | null>(null);
  const prevPendingIdsRef = useRef<string[]>([]);

  // Live alerts derived from the Firestore students collection
  const alerts = useMemo(() => {
    return students
      .filter((s) => s.admissionStatus === "Pending")
      .map((student) => {
        const isPayment = !!student.paymentTxnId;
        const courseTitle = COURSES.find((c) => c.id === student.enrolledCourseId)?.title || student.enrolledCourseId;
        return {
          id: student.id,
          studentName: student.name,
          studentId: student.id,
          type: isPayment ? "payment_verification" as const : "admission_request" as const,
          courseTitle,
          message: isPayment 
            ? `Paid ${student.paidAmount} BDT via ${student.paymentMethod}. Txn ID: ${student.paymentTxnId}`
            : `Awaiting payment and roll activation.`,
          timestamp: student.createdAt,
          paymentDetails: isPayment ? {
            method: student.paymentMethod || "unknown",
            txnId: student.paymentTxnId || "",
            amount: student.paidAmount || 0
          } : undefined
        };
      });
  }, [students]);

  // Sub tab control (database = specified system dashboard mockup, others = original panel tabs)
  const [activeSubTab, setActiveSubTab] = useState<"database" | "stores" | "students" | "attendance" | "grades" | "schedules" | "questions" | "books_vault">("books_vault");
  const [bookVaultList, setBookVaultList] = useState(BOOKS);
  const [selectedWriterFilter, setSelectedWriterFilter] = useState<string>("All");
  const [bookSearchQuery, setBookSearchQuery] = useState<string>("");

  // ICT Chapter Questions states
  const [questions, setQuestions] = useState<IctQuestion[]>([]);
  const [newQText, setNewQText] = useState("");
  const [newQChapter, setNewQChapter] = useState<number>(1);
  const [newQType, setNewQType] = useState<"MCQ" | "Knowledge" | "Understanding" | "Application">("Knowledge");
  const [newQMarks, setNewQMarks] = useState<number>(1);
  const [newQOptions, setNewQOptions] = useState<string[]>(["", "", "", ""]);
  const [newQCorrectIndex, setNewQCorrectIndex] = useState<number>(0);

  // Database maintenance & health metrics states
  const [autoBackup, setAutoBackup] = useState(true);
  const [queryCaching, setQueryCaching] = useState(true);
  const [telemetryMode, setTelemetryMode] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [logSearchQuery, setLogSearchQuery] = useState("");
  
  // Backup snapshot list
  const [backupLogs, setBackupLogs] = useState([
    { id: "BAK-89A2-2026", timestamp: "2026-07-16 22:00:15", size: "148.4 MB", type: "Scheduled Snapshot", status: "Success", region: "asia-east1" },
    { id: "BAK-8991-2026", timestamp: "2026-07-16 16:00:12", size: "148.1 MB", type: "Scheduled Snapshot", status: "Success", region: "asia-east1" },
    { id: "BAK-8979-2026", timestamp: "2026-07-16 10:00:08", size: "147.6 MB", type: "Scheduled Snapshot", status: "Success", region: "asia-east1" },
    { id: "BAK-8968-2026", timestamp: "2026-07-16 04:00:11", size: "147.2 MB", type: "Scheduled Snapshot", status: "Success", region: "asia-east1" },
    { id: "BAK-CUSTOM-99", timestamp: "2026-07-15 21:14:45", size: "146.9 MB", type: "Manual Optimization", status: "Success", region: "asia-east1" },
    { id: "BAK-8957-2026", timestamp: "2026-07-15 16:00:18", size: "146.5 MB", type: "Scheduled Snapshot", status: "Success", region: "asia-east1" },
  ]);

  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupSuccessMessage, setBackupSuccessMessage] = useState("");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizeMessage, setOptimizeMessage] = useState("");

  // Live running terminal logs
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    `[${new Date(Date.now() - 60000).toLocaleTimeString()}] INF: Connected to Firestore DB: ai-studio-remixsazzadictle-bb7042c4`,
    `[${new Date(Date.now() - 55000).toLocaleTimeString()}] INF: Initialized database connection pool size: 20`,
    `[${new Date(Date.now() - 50000).toLocaleTimeString()}] INF: Database read pool verified - 18 pools active`,
    `[${new Date(Date.now() - 45000).toLocaleTimeString()}] INF: Listening for live mutations in collections: ['students', 'grades', 'attendance']`,
    `[${new Date(Date.now() - 30000).toLocaleTimeString()}] INF: Completed automatic schema verification - tables are fully synced`,
    `[${new Date(Date.now() - 15000).toLocaleTimeString()}] INF: Memory allocation stabilized. GC executed successfully.`,
    `[${new Date(Date.now() - 5000).toLocaleTimeString()}] INF: Server latency monitoring: 12ms average`
  ]);

  // Subscribe to Firestore collections
  useEffect(() => {
    if (isAdminLoggedIn) {
      const unsubStudents = subscribeToStudents(setStudents);
      const unsubSchedules = subscribeToSchedules(setSchedules);
      const unsubGrades = subscribeToGrades(setGrades);
      const unsubAttendance = subscribeToAttendance(setAttendance);
      const unsubQuestions = subscribeToIctQuestions(setQuestions);

      return () => {
        unsubStudents();
        unsubSchedules();
        unsubGrades();
        unsubAttendance();
        unsubQuestions();
      };
    }
  }, [isAdminLoggedIn]);

  // Trigger toast notifications in real-time when new pending students arrive
  useEffect(() => {
    if (!isAdminLoggedIn) return;
    const pendingStudents = students.filter(s => s.admissionStatus === "Pending");
    const pendingIds = pendingStudents.map(s => s.id);

    // Find newly added pending student IDs
    const newPendingStudents = pendingStudents.filter(
      s => !prevPendingIdsRef.current.includes(s.id)
    );

    if (newPendingStudents.length > 0) {
      // Only show slide-in toast alerts if this is NOT the initial load
      if (prevPendingIdsRef.current.length > 0) {
        newPendingStudents.forEach(student => {
          const isPayment = !!student.paymentTxnId;
          const toastType = isPayment ? "payment" : "admission";
          const title = isPayment ? "Pending Payment Verification" : "New Admission Request";
          const courseTitle = COURSES.find(c => c.id === student.enrolledCourseId)?.title || student.enrolledCourseId;
          const description = isPayment 
            ? `${student.name} submitted Txn ID ${student.paymentTxnId} for ${courseTitle}`
            : `${student.name} requested admission for ${courseTitle}`;

          const toastId = `${student.id}-${Date.now()}`;
          setToasts(prev => [...prev, { id: toastId, title, description, type: toastType, studentId: student.id }]);
          
          // Append live alert to simulation console log
          setTerminalLogs(prev => [
            ...prev,
            `[${new Date().toLocaleTimeString()}] ALERT: ${title} detected for ${student.name} (${courseTitle})`
          ]);

          // Auto-dismiss after 8 seconds
          setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== toastId));
          }, 8000);
        });
      }
      // Update ref
      prevPendingIdsRef.current = pendingIds;
    } else if (pendingIds.length < prevPendingIdsRef.current.length) {
      // Sync ref if some students were approved/deleted
      prevPendingIdsRef.current = pendingIds;
    }
  }, [students, isAdminLoggedIn]);

  // Append new logs to the simulation terminal
  useEffect(() => {
    if (!isAdminLoggedIn || activeSubTab !== "database") return;
    const interval = setInterval(() => {
      const dbActions = [
        "DB read operation from client-ip: 104.28.32.105 on 'students' collection",
        "Updated student record cache for roll: 102",
        "Firestore document read stream established for active student session",
        "Server Health Check OK - CPU: 24.5%, MEM: 30%",
        "Executed query optimization for grades sheet index",
        "Keep-alive socket heartbeat acknowledged from user session",
        "Resolved routing request for student class log tracker"
      ];
      const randomAction = dbActions[Math.floor(Math.random() * dbActions.length)];
      const newLog = `[${new Date().toLocaleTimeString()}] INF: ${randomAction}`;
      setTerminalLogs(prev => [...prev.slice(-12), newLog]);
    }, 4500);
    return () => clearInterval(interval);
  }, [isAdminLoggedIn, activeSubTab]);

  const handleAdminSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "@sazzadictlearning_3639_") {
      onAdminLogin();
      setLoginError("");
      setPin("");
    } else {
      setLoginError("Invalid Admin Password. Access restricted to CEO Md Sazzad Hossain.");
    }
  };

  const handleApproveStudent = async (studentId: string) => {
    try {
      await updateStudentStatus(studentId, "Active");
      alert("Student admission approved and status is set to Active.");
    } catch (e) {
      console.error(e);
    }
  };

  // State for Bulk Student Upload
  const [importStatus, setImportStatus] = useState<{ type: "success" | "error" | null; message: string }>({ type: null, message: "" });
  const [isImporting, setIsImporting] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);

  const handleBulkUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportStatus({ type: null, message: "" });

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        let studentsList: any[] = [];

        if (file.name.endsWith(".json")) {
          studentsList = JSON.parse(text);
          if (!Array.isArray(studentsList)) {
            throw new Error("JSON file must contain an array of student objects.");
          }
        } else if (file.name.endsWith(".csv")) {
          const lines = text.split("\n").map(line => line.trim()).filter(line => line.length > 0);
          if (lines.length <= 1) {
            throw new Error("CSV file is empty or missing headers.");
          }

          const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
          
          for (let i = 1; i < lines.length; i++) {
            // Simple split. Matches common csv layout.
            const cols = lines[i].split(",").map(c => c.trim());
            if (cols.length === 0 || (cols.length === 1 && cols[0] === "")) continue;
            
            const studentObj: any = {};
            headers.forEach((header, index) => {
              studentObj[header] = cols[index] || "";
            });
            studentsList.push(studentObj);
          }
        } else {
          throw new Error("Unsupported file format. Please upload a .csv or .json file.");
        }

        let importedCount = 0;
        for (const item of studentsList) {
          if (!item.name || !item.phone) {
            console.warn("Skipping invalid student record: Name and Phone are required", item);
            continue;
          }

          const normalizedCourseId = item.enrolledcourseid || item.courseid || item.course || "hsc-ict";
          const studentData = {
            name: String(item.name),
            email: String(item.email || `${item.name.toLowerCase().replace(/[^a-z0-9]/g, "")}@example.com`),
            phone: String(item.phone),
            rollNo: String(item.rollno || item.roll || `HSC-${Date.now().toString().slice(-4)}`),
            admissionStatus: (item.admissionstatus === "Active" || item.admissionstatus === "active") ? "Active" as const : "Pending" as const,
            enrolledCourseId: String(normalizedCourseId),
            batch: item.batch ? String(item.batch) : undefined,
            paymentMethod: item.paymentmethod || undefined,
            paymentTxnId: item.paymenttxnid || undefined,
            paidAmount: item.paidamount ? Number(item.paidamount) : undefined,
            paymentDate: item.paymentdate || undefined,
          };

          await addStudent(studentData);
          importedCount++;
        }

        setImportStatus({
          type: "success",
          message: `Successfully imported ${importedCount} students into the database!`
        });
      } catch (err: any) {
        setImportStatus({
          type: "error",
          message: err.message || "Failed to parse the file. Ensure headers or structure are correct."
        });
      } finally {
        setIsImporting(false);
        // Reset file input
        event.target.value = "";
      }
    };

    reader.readAsText(file);
  };

  const generateIDCardPDF = async (student: Student) => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [55, 85]
    });

    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, 55, 85, 'F');
    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, 55, 15, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text("STUDENT ID CARD", 27.5, 9, { align: 'center' });
    
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(8);
    doc.text(`Name: ${student.name}`, 5, 25);
    doc.text(`Roll: ${student.rollNo}`, 5, 30);
    doc.text(`Batch: ${student.batch || 'N/A'}`, 5, 35);
    doc.text(`Course: ${student.enrolledCourseId}`, 5, 40);
    
    const qrData = await QRCode.toDataURL(student.id);
    doc.addImage(qrData, 'PNG', 12.5, 50, 30, 30);
    
    doc.save(`${student.name}_ID_Card.pdf`);
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic || !newDate || !newTime) {
      alert("Please fill in Topic, Date, and Time.");
      return;
    }

    try {
      await addClassSchedule({
        courseId: newCourseId,
        topic: newTopic,
        date: newDate,
        time: newTime,
        status: "Upcoming",
        meetingLink: newLink
      });
      alert("Class scheduled successfully!");
      setNewTopic("");
      setNewDate("");
      setNewTime("");
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeStudentId || !gradeChapterTitle || !gradeRemarks) {
      alert("Please fill in Chapter, Student Name, Remarks, and Score.");
      return;
    }

    try {
      await addStudentGrade({
        studentId: gradeStudentId,
        courseId: gradeCourseId,
        chapterNo: Number(gradeChapterNo),
        chapterTitle: gradeChapterTitle,
        score: Number(gradeScore),
        remarks: gradeRemarks,
        gradedBy: "Md Sazzad Hossain"
      });
      alert("Student logic sheet graded and saved to database!");
      setGradeChapterTitle("");
      setGradeRemarks("");
      setGradeScore(85);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleAttPresent = (studentId: string) => {
    setAttPresents((prev) => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId) 
        : [...prev, studentId]
    );
  };

  const handleSaveAttendance = async () => {
    try {
      await recordAttendance(attCourseId, attDate, attPresents);
      alert(`Attendance recorded for ${attCourseId} on ${attDate}.`);
    } catch (e) {
      console.error(e);
    }
  };

  // Sync attendance checkbox state when course or date changes
  useEffect(() => {
    const existing = attendance.find(a => a.courseId === attCourseId && a.date === attDate);
    if (existing) {
      setAttPresents(existing.presentStudents);
    } else {
      setAttPresents([]);
    }
  }, [attCourseId, attDate, attendance]);

  // Set default grading student id when students list loads
  useEffect(() => {
    if (students.length > 0 && !gradeStudentId) {
      setGradeStudentId(students[0].id);
    }
  }, [students]);

  // Manual Backup trigger
  const handleTriggerBackup = () => {
    setIsBackingUp(true);
    setBackupSuccessMessage("");
    setTimeout(() => {
      const newBackup = {
        id: `BAK-MANUAL-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        size: "148.9 MB",
        type: "Manual Backup Snapshot",
        status: "Success",
        region: "asia-east1"
      };
      setBackupLogs(prev => [newBackup, ...prev]);
      setIsBackingUp(false);
      setBackupSuccessMessage("System snapshot completed successfully! Archive encrypted and persisted.");
      setTimeout(() => setBackupSuccessMessage(""), 5000);
      setTerminalLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] SUCCESS: Manual backup executed. Captured ID: ${newBackup.id}`]);
    }, 1800);
  };

  // Optimize DB indices trigger
  const handleOptimizeDB = () => {
    setIsOptimizing(true);
    setOptimizeMessage("");
    setTimeout(() => {
      setIsOptimizing(false);
      setOptimizeMessage("Database indexes synced, stale query plans purged, and memory caches flushed.");
      setTimeout(() => setOptimizeMessage(""), 5000);
      setTerminalLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] SUCCESS: Firestore index alignment complete. Cleaned up 4 stale connection pools.`]);
    }, 1200);
  };

  // Filter backup snapshots
  const filteredBackups = backupLogs.filter(log => {
    const query = logSearchQuery.toLowerCase();
    return (
      log.id.toLowerCase().includes(query) ||
      log.type.toLowerCase().includes(query) ||
      log.status.toLowerCase().includes(query) ||
      log.timestamp.toLowerCase().includes(query)
    );
  });

  // Calculate some numbers from actual firestore loaded states
  const totalStudents = students.length;
  const activeStudentsCount = students.filter(s => s.admissionStatus === "Active").length;
  const pendingAdmissionsCount = students.filter(s => s.admissionStatus === "Pending").length;

  // Calculate heatmap data for the current month
  const heatmapData = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Aggregate attendance per day
    const attendanceByDay: Record<number, number> = {};
    attendance.forEach(record => {
      const date = new Date(record.date);
      if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
        const day = date.getDate();
        attendanceByDay[day] = (attendanceByDay[day] || 0) + record.presentStudents.length;
      }
    });

    return Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      count: attendanceByDay[i + 1] || 0
    }));
  }, [attendance]);

  const weeklyAttendanceChartData = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())); // Sunday
    
    const weekData = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(date.getDate() + i);
      const dateString = date.toISOString().split('T')[0];
      
      const record = attendance.find(a => a.date === dateString);
      const presentCount = record ? record.presentStudents.length : 0;
      const totalStudentsCount = students.length;
      const absentCount = totalStudentsCount - presentCount;
      
      weekData.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        Present: presentCount,
        Absent: absentCount
      });
    }
    return weekData;
  }, [attendance, students]);

  // Color helper based on intensity
  const getAttendanceColor = (count: number) => {
    if (count === 0) return "bg-slate-800";
    if (count < 10) return "bg-emerald-900";
    if (count < 20) return "bg-emerald-700";
    return "bg-emerald-500";
  };

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 flex flex-col justify-center">
      
      {!isAdminLoggedIn ? (
        /* ==================== LOGIN / CREDENTIALS VIEW ==================== */
        <div className="py-12 px-4 max-w-md mx-auto w-full">
          <div className="bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 overflow-hidden">
            <div className="p-6 sm:p-8 text-center bg-gradient-to-r from-cyan-950 via-slate-900 to-purple-950 text-white relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent opacity-50" />
              <div className="relative h-16 w-16 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-500/20 overflow-hidden flex items-center justify-center mb-3 shadow-lg">
                <img
                  src="/assets/aistudio/logo_9a2cc00c.jpg"
                  alt="Sazzad ICT Learning HUB Logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="text-xl font-bold tracking-tight">Md Sazzad Hossain (CEO)</h3>
              <p className="text-slate-400 text-xs mt-1 font-medium">Sazzad ICT Learning HUB Founder Credentials Access</p>
            </div>

            <div className="p-6 sm:p-8 space-y-6 relative z-10 bg-slate-900">
              <form onSubmit={handleAdminSignIn} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Admin Security Password *</label>
                  <input
                    id="admin-pin-input"
                    type="password"
                    required
                    placeholder="Enter Admin Password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full text-center tracking-wider px-4 py-3 border border-slate-800 bg-slate-950 focus:bg-black text-cyan-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm font-bold"
                  />
                </div>

                {loginError && (
                  <p className="text-rose-400 text-xs font-semibold bg-rose-950/20 p-3 rounded-lg border border-rose-900/30">
                    {loginError}
                  </p>
                )}

                <button
                  id="admin-login-btn"
                  type="submit"
                  className="w-full py-3.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition shadow-lg shadow-cyan-600/15 cursor-pointer"
                >
                  Secure Admin Login
                </button>
              </form>

              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-400 space-y-1 font-mono">
                <p className="font-bold text-slate-300 uppercase tracking-wider mb-1">Security Notice:</p>
                <p>• Restricted to CEO Md Sazzad Hossain</p>
                <p>• Password: <strong className="text-cyan-400">@sazzadictlearning_3639_</strong></p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== HIGH-FIDELITY SIDEBAR SPLIT PLATFORM ==================== */
        <div className="min-h-screen w-full flex flex-col md:flex-row bg-slate-950 text-slate-100 overflow-hidden font-sans">
          
          {/* LEFT SIDEBAR NAVIGATION */}
          <aside className="w-full md:w-72 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
            
            {/* Glowing Tech Logo in Upper Left */}
            <div className="p-6 border-b border-slate-800 flex items-center gap-3 bg-slate-950/40">
              <div className="relative h-10 w-10 rounded-xl overflow-hidden border border-cyan-500/40 shadow-lg shadow-cyan-500/20">
                <div className="absolute inset-0 bg-cyan-500/10 animate-pulse rounded-xl" />
                <img
                  src="/assets/aistudio/logo_9a2cc00c.jpg"
                  alt="Sazzad ICT HUB Logo"
                  className="h-full w-full object-cover relative z-10"
                />
              </div>
              <div>
                <span className="font-black text-white text-sm tracking-wide uppercase bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent block">
                  SAZZAD ICT
                </span>
                <span className="text-[9px] text-cyan-400 font-mono tracking-widest block uppercase font-bold animate-pulse">
                  DB MAINTENANCE
                </span>
              </div>
            </div>

            {/* Sidebar nav items list */}
            <div className="flex-grow p-4 space-y-1 overflow-y-auto">
              <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-3 mb-2">Systems Monitor</p>
              
              <button
                id="subtab-database"
                onClick={() => setActiveSubTab("database")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeSubTab === "database"
                    ? "bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-400 border border-cyan-500/20 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Server className={`h-4 w-4 ${activeSubTab === "database" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>DB Health & Caching</span>
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
              </button>

              <button
                id="subtab-stores"
                onClick={() => setActiveSubTab("stores")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeSubTab === "stores"
                    ? "bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-400 border border-cyan-500/20 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Upload className={`h-4 w-4 ${activeSubTab === "stores" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>Play Store & App Store</span>
                <span className="ml-auto px-1.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded text-[9px] font-extrabold uppercase">Live</span>
              </button>

              <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-3 pt-4 mb-2">Academic Core</p>

              <button
                id="subtab-students"
                onClick={() => setActiveSubTab("students")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeSubTab === "students"
                    ? "bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-400 border border-cyan-500/20 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Users className={`h-4 w-4 ${activeSubTab === "students" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>Students Registry</span>
                {pendingAdmissionsCount > 0 && (
                  <span className="ml-auto bg-rose-600/20 text-rose-400 border border-rose-900/40 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    {pendingAdmissionsCount}
                  </span>
                )}
              </button>

              <button
                id="subtab-attendance"
                onClick={() => setActiveSubTab("attendance")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeSubTab === "attendance"
                    ? "bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-400 border border-cyan-500/20 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <ClipboardCheck className={`h-4 w-4 ${activeSubTab === "attendance" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>Real-time Attendance</span>
              </button>

              <button
                id="subtab-grades"
                onClick={() => setActiveSubTab("grades")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeSubTab === "grades"
                    ? "bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-400 border border-cyan-500/20 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Award className={`h-4 w-4 ${activeSubTab === "grades" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>Grades Sheet Input</span>
              </button>

              <button
                id="subtab-schedules"
                onClick={() => setActiveSubTab("schedules")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeSubTab === "schedules"
                    ? "bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-400 border border-cyan-500/20 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Calendar className={`h-4 w-4 ${activeSubTab === "schedules" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>Schedules Planner</span>
              </button>

              <button
                id="subtab-questions"
                onClick={() => setActiveSubTab("questions")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeSubTab === "questions"
                    ? "bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-400 border border-cyan-500/20 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <BookOpen className={`h-4 w-4 ${activeSubTab === "questions" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>HSC ICT Q&A Database</span>
              </button>

              <button
                id="subtab-books-vault"
                onClick={() => setActiveSubTab("books_vault")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeSubTab === "books_vault"
                    ? "bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-400 border border-cyan-500/20 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Download className={`h-4 w-4 ${activeSubTab === "books_vault" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>NCTB Books & Writers Archive</span>
                <span className="ml-auto px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[9px] font-extrabold uppercase">NCTB</span>
              </button>
            </div>

            {/* Profile footer and Sign Out at sidebar bottom */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-md text-white font-black text-xs">
                  MS
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">Sazzad Hossain</p>
                  <p className="text-[10px] text-slate-400 truncate">Founder & CEO</p>
                </div>
              </div>
              <button
                id="admin-logout-btn"
                onClick={onAdminLogout}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg transition shrink-0 cursor-pointer"
                title="Sign Out CEO Panel"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>

          </aside>

          {/* MAIN CONTENT WORKSPACE AREA */}
          <main className="flex-grow overflow-y-auto p-4 sm:p-8 space-y-6">

            {/* ==================== SUBTAB: PLAY STORE & APP STORE HUB ==================== */}
            {activeSubTab === "stores" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                      <Upload className="h-6 w-6 text-cyan-400" />
                      Google Play Store & Apple App Store Publishing Hub
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">Manage PWA packaging, store metadata, ASO search keys ("Sazzad ICT"), and native app bundles.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-full text-xs font-black uppercase">
                      Search Key: "Sazzad ICT"
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Google Play Store Card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                          <Play className="h-6 w-6 fill-current" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-white">Google Play Store (Android)</h3>
                          <p className="text-xs text-slate-400">Package: com.sazzadict.learninghub</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-emerald-950/60 text-emerald-400 border border-emerald-900/50 text-[10px] font-black uppercase rounded-full">
                        Ready for AAB (.aab)
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      Your PWA is fully configured with `manifest.json`, high-res icons (192x192 & 512x512), and offline service worker. You can instantly wrap this web app into a trusted Android App Bundle using Bubblewrap.
                    </p>

                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 space-y-2 font-mono text-[11px]">
                      <p className="text-cyan-400 font-bold"># Bubblewrap Build Command</p>
                      <p className="text-slate-300">bubblewrap init --manifest=https://ais-pre-r7yko5hp6757kfxkrmj2w4-689215918714.asia-east1.run.app/manifest.json</p>
                      <p className="text-slate-300">bubblewrap build</p>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <a
                        href="https://play.google.com/console"
                        target="_blank"
                        rel="noreferrer"
                        className="flex-grow py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs text-center transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
                      >
                        <Upload className="h-4 w-4" />
                        Open Google Play Console
                      </a>
                    </div>
                  </div>

                  {/* Apple App Store Card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                          <Award className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-white">Apple App Store (iOS / iPadOS)</h3>
                          <p className="text-xs text-slate-400">Bundle ID: com.sazzadict.learninghub</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-cyan-950/60 text-cyan-400 border border-cyan-900/50 text-[10px] font-black uppercase rounded-full">
                        Ready for Xcode / IPA
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      The app features Apple touch icons, full mobile viewport configuration, and native standalone display support. Wrap using Capacitor to generate your iOS Xcode project for App Store Connect submission.
                    </p>

                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 space-y-2 font-mono text-[11px]">
                      <p className="text-cyan-400 font-bold"># Capacitor iOS Build Command</p>
                      <p className="text-slate-300">npx cap init "Sazzad ICT" com.sazzadict.learninghub</p>
                      <p className="text-slate-300">npx cap add ios && npx cap open ios</p>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <a
                        href="https://appstoreconnect.apple.com"
                        target="_blank"
                        rel="noreferrer"
                        className="flex-grow py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs text-center transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20"
                      >
                        <Upload className="h-4 w-4" />
                        Open App Store Connect
                      </a>
                    </div>
                  </div>
                </div>

                {/* ASO Optimization Checklist */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                    App Store Optimization (ASO) & Search Keyword Status
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <p className="text-slate-400 font-medium">Target Search Keyword</p>
                      <p className="text-cyan-400 font-black text-sm mt-1">"Sazzad ICT"</p>
                      <p className="text-[10px] text-emerald-400 mt-2">✓ Configured in metadata & manifest</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <p className="text-slate-400 font-medium">App Display Title</p>
                      <p className="text-white font-bold text-sm mt-1">Sazzad ICT Learning HUB</p>
                      <p className="text-[10px] text-emerald-400 mt-2">✓ Optimized for exact matching</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <p className="text-slate-400 font-medium">PWA Offline & Manifest</p>
                      <p className="text-emerald-400 font-bold text-sm mt-1">Fully Active</p>
                      <p className="text-[10px] text-emerald-400 mt-2">✓ Installable on Android & iOS</p>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* ==================== SUBTAB: DATABASE MAINTENANCE MOCKUP ==================== */}
            {activeSubTab === "database" && (
              <div className="space-y-6">
                
                {/* Header overview line with status lights */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                      <Database className="h-6 w-6 text-cyan-400" />
                      Educational DB Cluster Platform
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">Mockup administration log, cluster caching, and live telemetry</p>
                  </div>
                  
                  {/* Status Badges */}
                  <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                    <div className="px-2.5 py-1 bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 rounded-full flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      CLUSTER STATE: ACTIVE
                    </div>
                    <div className="px-2.5 py-1 bg-purple-950/40 text-purple-400 border border-purple-900/30 rounded-full flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
                      FIRESTORE SECURE RULE: ENABLED
                    </div>
                  </div>
                </div>

                {/* SERVER REAL-TIME HEALTH METRICS CARDS */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* CPU Card */}
                  <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-cyan-500/20 transition-all">
                    <div className="absolute top-2 right-2 p-1.5 bg-cyan-950/40 text-cyan-400 rounded-lg">
                      <Cpu className="h-4 w-4" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Server CPU Load</span>
                      <span className="text-2xl font-black text-white block">24.5%</span>
                    </div>
                    <div className="mt-3">
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-cyan-400 h-full rounded-full" style={{ width: "24.5%" }} />
                      </div>
                      <span className="text-[9px] text-slate-500 block mt-1">Multi-core cloud thread</span>
                    </div>
                  </div>

                  {/* Memory Card */}
                  <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-purple-500/20 transition-all">
                    <div className="absolute top-2 right-2 p-1.5 bg-purple-950/40 text-purple-400 rounded-lg">
                      <HardDrive className="h-4 w-4" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Memory Usage</span>
                      <span className="text-2xl font-black text-white block">1.22 GB <span className="text-xs text-slate-500 font-normal">/ 4GB</span></span>
                    </div>
                    <div className="mt-3">
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-purple-500 h-full rounded-full" style={{ width: "30.5%" }} />
                      </div>
                      <span className="text-[9px] text-slate-500 block mt-1">Allocation load: 30.5%</span>
                    </div>
                  </div>

                  {/* Network Ping latency */}
                  <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-cyan-500/20 transition-all">
                    <div className="absolute top-2 right-2 p-1.5 bg-cyan-950/40 text-cyan-400 rounded-lg">
                      <Wifi className="h-4 w-4" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Read Ping Latency</span>
                      <span className="text-2xl font-black text-emerald-400 block">12 ms</span>
                    </div>
                    <div className="mt-3">
                      <div className="flex items-center gap-1 text-[9px] text-emerald-400 font-bold uppercase">
                        <Check className="h-3 w-3" />
                        Exceedingly Healthy Connection
                      </div>
                      <span className="text-[9px] text-slate-500 block mt-1">Cloud Firestore ping average</span>
                    </div>
                  </div>

                  {/* Active Streams Card */}
                  <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-purple-500/20 transition-all">
                    <div className="absolute top-2 right-2 p-1.5 bg-purple-950/40 text-purple-400 rounded-lg">
                      <Activity className="h-4 w-4" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Firestore Pool</span>
                      <span className="text-2xl font-black text-white block">18 Streams</span>
                    </div>
                    <div className="mt-3">
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full" style={{ width: "90%" }} />
                      </div>
                      <span className="text-[9px] text-slate-500 block mt-1">90% available capacity</span>
                    </div>
                  </div>
                </div>

                {/* CHARTS ROW (NEON BLUE & PURPLE CHARTS) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Neon Area Chart: Server load & DB volume */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h4 className="text-sm font-bold text-slate-200">Database Read & Write Throughput</h4>
                        <p className="text-xs text-slate-400">Activity volume & CPU load spikes last 12 hrs</p>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] font-mono">
                        <div className="flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                          <span className="text-cyan-400 font-bold">CPU Usage</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                          <span className="text-purple-400 font-bold font-semibold">Queries/s</span>
                        </div>
                      </div>
                    </div>

                    {/* SVG Chart Container */}
                    <div className="h-64 w-full relative">
                      <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
                          </linearGradient>
                          <linearGradient id="dbGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>

                        {/* Chart Grid Lines */}
                        <line x1="0" y1="40" x2="500" y2="40" stroke="#1e293b" strokeWidth="1" strokeDasharray="3" />
                        <line x1="0" y1="80" x2="500" y2="80" stroke="#1e293b" strokeWidth="1" strokeDasharray="3" />
                        <line x1="0" y1="120" x2="500" y2="120" stroke="#1e293b" strokeWidth="1" strokeDasharray="3" />
                        <line x1="0" y1="160" x2="500" y2="160" stroke="#1e293b" strokeWidth="1" strokeDasharray="3" />

                        {/* CPU Line Area */}
                        <path
                          d="M 0 160 Q 50 145 100 115 T 200 95 T 300 135 T 400 75 T 500 85 L 500 200 L 0 200 Z"
                          fill="url(#cpuGrad)"
                        />
                        {/* CPU Line */}
                        <path
                          d="M 0 160 Q 50 145 100 115 T 200 95 T 300 135 T 400 75 T 500 85"
                          fill="none"
                          stroke="#22d3ee"
                          strokeWidth="2.5"
                          style={{ filter: "drop-shadow(0 0 5px rgba(34, 211, 238, 0.4))" }}
                        />

                        {/* DB Volume Area */}
                        <path
                          d="M 0 180 Q 50 165 100 155 T 200 125 T 300 145 T 400 115 T 500 100 L 500 200 L 0 200 Z"
                          fill="url(#dbGrad)"
                        />
                        {/* DB Volume Line */}
                        <path
                          d="M 0 180 Q 50 165 100 155 T 200 125 T 300 145 T 400 115 T 500 100"
                          fill="none"
                          stroke="#a855f7"
                          strokeWidth="2.5"
                          style={{ filter: "drop-shadow(0 0 5px rgba(168, 85, 247, 0.4))" }}
                        />

                        {/* Target Circle Focus indicators */}
                        <circle cx="400" cy="75" r="5" fill="#22d3ee" stroke="#020617" strokeWidth="2" className="animate-ping" />
                        <circle cx="400" cy="75" r="3.5" fill="#22d3ee" stroke="#020617" strokeWidth="1" />

                        <circle cx="400" cy="115" r="5" fill="#a855f7" stroke="#020617" strokeWidth="2" className="animate-ping" />
                        <circle cx="400" cy="115" r="3.5" fill="#a855f7" stroke="#020617" strokeWidth="1" />
                      </svg>

                      {/* Floating tooltip popover matching coordinate */}
                      <div className="absolute top-6 left-[72%] bg-slate-950/95 border border-slate-800 p-2.5 rounded-xl text-[9px] font-mono space-y-1 shadow-2xl z-10 pointer-events-none">
                        <p className="text-slate-400 font-bold border-b border-slate-800 pb-1 mb-1 font-sans">Active Node T-60m</p>
                        <p className="text-cyan-400 flex items-center justify-between gap-3">CPU Usage: <span className="font-extrabold">24.5%</span></p>
                        <p className="text-purple-400 flex items-center justify-between gap-3 font-semibold">DB Reads: <span className="font-extrabold">124 r/s</span></p>
                        <p className="text-emerald-400 flex items-center justify-between gap-3 font-medium">Pool Health: <span className="font-extrabold text-emerald-400">NOMINAL</span></p>
                      </div>
                    </div>
                  </div>

                  {/* Neon Bar Chart: Active Student Sessions count (7 Days) */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h4 className="text-sm font-bold text-slate-200">Active Student Sessions</h4>
                        <p className="text-xs text-slate-400">Peak online students & concurrent logic laboratory runners</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-mono font-bold text-purple-400 bg-purple-950/40 border border-purple-900/30 px-2.5 py-1 rounded-full">
                          MAX PEAK: 28 ONLINE
                        </span>
                      </div>
                    </div>

                    {/* Custom responsive bars */}
                    <div className="h-64 flex items-end justify-between gap-3 pt-6">
                      {[
                        { day: "Mon", count: 12, height: "40%" },
                        { day: "Tue", count: 18, height: "60%" },
                        { day: "Wed", count: 24, height: "80%" },
                        { day: "Thu", count: 15, height: "50%" },
                        { day: "Fri", count: 28, height: "95%" },
                        { day: "Sat", count: 20, height: "70%" },
                        { day: "Sun", count: 14, height: "45%" }
                      ].map((d, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                          <div className="w-full relative rounded-t-lg overflow-hidden bg-slate-800/60 hover:bg-slate-800 transition-all duration-300 flex items-end h-44">
                            <div 
                              className="w-full bg-gradient-to-t from-purple-600 to-cyan-400 rounded-t-lg relative transition-all duration-500 group-hover:scale-y-105 origin-bottom shadow-[0_0_12px_rgba(168,85,247,0.25)]"
                              style={{ height: d.height }}
                            >
                              {/* Hover Value Popover */}
                              <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-950 text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl z-20">
                                {d.count} Online
                              </div>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">{d.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Attendance Heatmap */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-sm font-bold text-slate-200">Daily Attendance Heatmap (Current Month)</h4>
                    <button
                      onClick={() => {
                        const csvContent = [
                          ["Day", "Present Students"],
                          ...heatmapData.map(d => [d.day, d.count])
                        ].map(e => e.join(",")).join("\n");
                        
                        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement("a");
                        link.href = url;
                        link.setAttribute("download", `attendance_heatmap_${new Date().getMonth() + 1}_${new Date().getFullYear()}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      Export CSV
                    </button>
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                    {heatmapData.map((d) => (
                      <div 
                        key={d.day} 
                        className={`aspect-square rounded-md flex items-center justify-center text-[10px] font-mono ${getAttendanceColor(d.count)}`}
                        title={`Day ${d.day}: ${d.count} students`}
                      >
                        {d.day}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Weekly Attendance Summary Chart */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
                  <h4 className="text-sm font-bold text-slate-200 mb-6">Weekly Attendance Distribution</h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyAttendanceChartData}>
                        <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} />
                        <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc" }} />
                        <Legend />
                        <Bar dataKey="Present" fill="#10b981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Absent" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* TWO COLUMN ROW: INTERACTIVE SYSTEM LOGS AND INTERACTIVE TOGGLES */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left (8 Cols): System Backup Snapshot Logs */}
                  <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-sm font-bold text-slate-200">System Backup & Snapshot History</h4>
                        <p className="text-xs text-slate-400">Verified backup shards stored in isolated storage regions</p>
                      </div>
                      
                      {/* Search Bar */}
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                        <input
                          type="text"
                          placeholder="Filter snapshot log..."
                          value={logSearchQuery}
                          onChange={(e) => setLogSearchQuery(e.target.value)}
                          className="pl-9 pr-4 py-1.5 w-full sm:w-48 bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs text-white rounded-lg focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Success Message Banner */}
                    {backupSuccessMessage && (
                      <div className="p-3 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 animate-bounce" />
                        {backupSuccessMessage}
                      </div>
                    )}

                    {/* High-Fidelity Snapshot logs Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-[9px] pb-2">
                            <th className="py-2.5 px-2">Snapshot ID</th>
                            <th className="py-2.5 px-2">Timestamp</th>
                            <th className="py-2.5 px-2">Size</th>
                            <th className="py-2.5 px-2">Backup Type</th>
                            <th className="py-2.5 px-2">Location</th>
                            <th className="py-2.5 px-2 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/40">
                          {filteredBackups.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-slate-500 italic">No snapshots match search query.</td>
                            </tr>
                          ) : (
                            filteredBackups.map((log) => (
                              <tr key={log.id} className="hover:bg-slate-950/20">
                                <td className="py-2.5 px-2 font-mono font-bold text-cyan-400">{log.id}</td>
                                <td className="py-2.5 px-2 text-slate-300 font-mono text-[11px]">{log.timestamp}</td>
                                <td className="py-2.5 px-2 text-slate-300 font-mono">{log.size}</td>
                                <td className="py-2.5 px-2 text-slate-400 font-semibold">{log.type}</td>
                                <td className="py-2.5 px-2 text-slate-500 font-mono">{log.region}</td>
                                <td className="py-2.5 px-2 text-right">
                                  <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-400 bg-emerald-950/30 border border-emerald-900/40 px-2 py-0.5 rounded-md">
                                    <span className="h-1 w-1 rounded-full bg-emerald-400 animate-pulse" />
                                    {log.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Right (4 Cols): Controls, Toggles & Core Utilities */}
                  <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
                    <h4 className="text-sm font-bold text-slate-200">Interactive Controls</h4>
                    
                    {/* Toggle Switches */}
                    <div className="space-y-3.5">
                      {/* Auto Backup Toggle */}
                      <div className="flex items-center justify-between p-3 bg-slate-950/30 border border-slate-800/80 rounded-xl hover:border-cyan-500/20 transition-all">
                        <div className="space-y-0.5 pr-2">
                          <p className="text-xs font-bold text-slate-200">6hr Auto Snapshot</p>
                          <p className="text-[9px] text-slate-500 font-medium">Automatic cloud storage persistence.</p>
                        </div>
                        <button
                          onClick={() => setAutoBackup(!autoBackup)}
                          className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-300 focus:outline-none shrink-0 ${
                            autoBackup ? "bg-cyan-500" : "bg-slate-800"
                          }`}
                        >
                          <div
                            className={`bg-slate-900 w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-300 ${
                              autoBackup ? "translate-x-4.5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Query Cache Toggle */}
                      <div className="flex items-center justify-between p-3 bg-slate-950/30 border border-slate-800/80 rounded-xl hover:border-cyan-500/20 transition-all">
                        <div className="space-y-0.5 pr-2">
                          <p className="text-xs font-bold text-slate-200">Query Plan Caching</p>
                          <p className="text-[9px] text-slate-500 font-medium">Caches indices for faster read pools.</p>
                        </div>
                        <button
                          onClick={() => setQueryCaching(!queryCaching)}
                          className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-300 focus:outline-none shrink-0 ${
                            queryCaching ? "bg-cyan-500" : "bg-slate-800"
                          }`}
                        >
                          <div
                            className={`bg-slate-900 w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-300 ${
                              queryCaching ? "translate-x-4.5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Telemetry Toggle */}
                      <div className="flex items-center justify-between p-3 bg-slate-950/30 border border-slate-800/80 rounded-xl hover:border-purple-500/20 transition-all">
                        <div className="space-y-0.5 pr-2">
                          <p className="text-xs font-bold text-slate-200">Enhanced Telemetry</p>
                          <p className="text-[9px] text-slate-500 font-medium">Streams performance events to log console.</p>
                        </div>
                        <button
                          onClick={() => setTelemetryMode(!telemetryMode)}
                          className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-300 focus:outline-none shrink-0 ${
                            telemetryMode ? "bg-purple-500" : "bg-slate-800"
                          }`}
                        >
                          <div
                            className={`bg-slate-900 w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-300 ${
                              telemetryMode ? "translate-x-4.5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Maintenance mode (simulates locked banner on toggle) */}
                      <div className="flex items-center justify-between p-3 bg-slate-950/30 border border-slate-800/80 rounded-xl hover:border-rose-500/20 transition-all">
                        <div className="space-y-0.5 pr-2">
                          <p className="text-xs font-bold text-slate-200">Maintenance Mode</p>
                          <p className="text-[9px] text-slate-500 font-medium">Simulates maintenance lockout screen.</p>
                        </div>
                        <button
                          onClick={() => setMaintenanceMode(!maintenanceMode)}
                          className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-300 focus:outline-none shrink-0 ${
                            maintenanceMode ? "bg-rose-600" : "bg-slate-800"
                          }`}
                        >
                          <div
                            className={`bg-slate-900 w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-300 ${
                              maintenanceMode ? "translate-x-4.5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Trigger actions buttons with states */}
                    <div className="space-y-3 pt-2">
                      <button
                        onClick={handleTriggerBackup}
                        disabled={isBackingUp}
                        className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/10 cursor-pointer transition-all"
                      >
                        <RefreshCw className={`h-4.5 w-4.5 ${isBackingUp ? "animate-spin" : ""}`} />
                        {isBackingUp ? "Archiving Firestore Snap..." : "Trigger Live Backup Archive"}
                      </button>

                      <button
                        onClick={handleOptimizeDB}
                        disabled={isOptimizing}
                        className="w-full py-2.5 bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
                      >
                        <Sliders className={`h-4.5 w-4.5 text-cyan-400 ${isOptimizing ? "animate-pulse" : ""}`} />
                        {isOptimizing ? "Re-indexing Fields..." : "Optimize Indices & Flush Caches"}
                      </button>
                    </div>

                    {/* Optimize Success Alert */}
                    {optimizeMessage && (
                      <div className="p-3 bg-cyan-950/30 border border-cyan-800/30 text-cyan-400 rounded-xl text-[10px] font-semibold font-mono flex items-center gap-1.5 animate-pulse">
                        <Info className="h-4 w-4 text-cyan-400 shrink-0" />
                        {optimizeMessage}
                      </div>
                    )}

                  </div>
                </div>

                {/* RUNNING LIVE TERMINAL & CONSOLE MONITOR */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <Terminal className="h-4 w-4 text-purple-400 animate-pulse" />
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">System Console Log Monitor</h4>
                    </div>
                    <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-2 py-0.5 rounded">
                      STATUS: STREAMING LIVE
                    </span>
                  </div>

                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl font-mono text-[10px] space-y-1.5 overflow-y-auto max-h-48 text-slate-400 border-l-4 border-l-purple-500">
                    {terminalLogs.map((log, index) => {
                      let colorClass = "text-slate-400";
                      if (log.includes("SUCCESS")) colorClass = "text-emerald-400 font-bold";
                      if (log.includes("read") || log.includes("subscribed")) colorClass = "text-cyan-400";
                      return (
                        <p key={index} className={`leading-relaxed truncate ${colorClass}`}>
                          {log}
                        </p>
                      );
                    })}
                    <div className="flex items-center gap-1 text-[9px] text-purple-400 font-bold animate-pulse pt-1">
                      <span>_</span>
                      <span>system daemon listening...</span>
                    </div>
                  </div>
                </div>

                {/* Active Simulated Online Session States */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-slate-200">Active Student Sessions Network</h4>
                    <span className="text-xs font-mono text-cyan-400">3 online users registered</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-slate-300">Sajid Hasan</p>
                        <p className="text-[10px] text-slate-500">Roll 101 | C Programming Lab</p>
                      </div>
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    </div>

                    <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-slate-300">Tisha Chowdhury</p>
                        <p className="text-[10px] text-slate-500">Roll 103 | Downloading Chapter PDF</p>
                      </div>
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    </div>

                    <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-slate-300">Nazmul Islam</p>
                        <p className="text-[10px] text-slate-500">Roll 105 | Browsing Class Schedule</p>
                      </div>
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* ==================== SUBTAB: STUDENTS LIST (ORIGINAL) ==================== */}
            {activeSubTab === "students" && (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">Registered Admissions Database</h3>
                    <p className="text-xs text-slate-400 mt-0.5">List of students registered from the frontend enrollments portal</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setShowBulkUpload(!showBulkUpload)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Bulk Import
                    </button>
                    <button
                      onClick={() => setShowSMSModal(true)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                    >
                      Broadcast SMS
                    </button>
                    <span className="text-xs font-mono text-cyan-400 bg-cyan-950/30 border border-cyan-900/40 px-2.5 py-1 rounded-full">
                      {totalStudents} Registrants Loaded
                    </span>
                  </div>
                </div>

                {/* Bulk Import Options Section */}
                {showBulkUpload && (
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4 animate-fadeIn">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-cyan-400" />
                          Bulk Student Details Import
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Import student databases seamlessly via CSV spreadsheet tables or JSON array objects</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href="data:text/csv;charset=utf-8,name,email,phone,rollNo,admissionStatus,enrolledCourseId,batch%0AMd%20Sazzad,sazzad@example.com,01700000000,HSC-101,Active,hsc-ict,HSC%2026"
                          download="student_template.csv"
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-semibold text-slate-300 rounded flex items-center gap-1 transition"
                        >
                          <Download className="h-3 w-3" />
                          CSV Template
                        </a>
                        <a
                          href='data:application/json;charset=utf-8,[{"name":"MD Sazzad","email":"sazzad@example.com","phone":"01700000000","rollNo":"HSC-101","admissionStatus":"Active","enrolledCourseId":"hsc-ict","batch":"HSC 26"}]'
                          download="student_template.json"
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-semibold text-slate-300 rounded flex items-center gap-1 transition"
                        >
                          <Download className="h-3 w-3" />
                          JSON Template
                        </a>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                      <div className="md:col-span-7 flex flex-col justify-center">
                        <label className="border-2 border-dashed border-slate-800 hover:border-cyan-500/40 bg-slate-900/40 rounded-xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3">
                          <input
                            type="file"
                            accept=".csv,.json"
                            onChange={handleBulkUpload}
                            className="hidden"
                            disabled={isImporting}
                          />
                          <Upload className={`h-8 w-8 text-slate-500 ${isImporting ? 'animate-bounce text-cyan-400' : ''}`} />
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-slate-300">Click to upload spreadsheet files (.csv or .json)</p>
                            <p className="text-[10px] text-slate-500">Drag-and-drop or select file from your system</p>
                          </div>
                        </label>
                      </div>

                      <div className="md:col-span-5 bg-slate-900/40 border border-slate-800 p-4 rounded-xl flex flex-col justify-between text-xs space-y-3">
                        <div className="space-y-2">
                          <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Required Schema / Headers</span>
                          <ul className="space-y-1.5 text-slate-300 font-mono text-[10px]">
                            <li>• <strong className="text-cyan-400">name</strong> (Full Name, e.g. "Sohana Binte")</li>
                            <li>• <strong className="text-cyan-400">phone</strong> (Contact no., e.g. "01637029151")</li>
                            <li>• <strong>email</strong> (Optional, generated from name if missing)</li>
                            <li>• <strong>rollNo</strong> (Optional, auto-generated if missing)</li>
                            <li>• <strong>admissionStatus</strong> ("Pending" or "Active")</li>
                          </ul>
                        </div>

                        {importStatus.type && (
                          <div className={`p-2.5 rounded-lg border text-[11px] font-semibold leading-relaxed ${
                            importStatus.type === "success" 
                              ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/40" 
                              : "bg-rose-950/40 text-rose-400 border-rose-900/40"
                          }`}>
                            {importStatus.message}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-2">Student Name</th>
                        <th className="py-3 px-2">Contact Details</th>
                        <th className="py-3 px-2">Enrolled Course</th>
                        <th className="py-3 px-2">Admission Status</th>
                        <th className="py-3 px-2">Payment Txn</th>
                        <th className="py-3 px-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {students.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500 italic">No registrations registered in database yet.</td>
                        </tr>
                      ) : (
                        students.map((student) => (
                          <tr key={student.id} id={`student-row-${student.id}`} className="hover:bg-slate-900/30">
                            <td className="py-3 px-2 font-bold text-slate-200">
                              {student.name}
                              <span className="block font-mono text-[10px] text-slate-500 mt-0.5">
                                Roll: {student.rollNo} {student.batch && `| ${student.batch}`}
                              </span>
                            </td>
                            <td className="py-3 px-2 space-y-1 text-xs">
                              <p className="flex items-center gap-1"><Mail className="h-3 w-3 text-cyan-500" /> {student.email}</p>
                              <p className="flex items-center gap-1"><Phone className="h-3 w-3 text-cyan-500" /> {student.phone}</p>
                            </td>
                            <td className="py-3 px-2 text-slate-300 font-medium">
                              {COURSES.find(c => c.id === student.enrolledCourseId)?.title || student.enrolledCourseId}
                            </td>
                            <td className="py-3 px-2">
                              <span className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-extrabold ${
                                student.admissionStatus === "Active"
                                  ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30"
                                  : "bg-yellow-950/40 text-yellow-400 border border-yellow-900/30 animate-pulse"
                              }`}>
                                {student.admissionStatus}
                              </span>
                            </td>
                            <td className="py-3 px-2 font-mono text-xs text-indigo-400">
                              {student.paymentTxnId ? (
                                <div className="space-y-0.5">
                                  <p className="font-bold text-slate-200">{student.paymentTxnId}</p>
                                  <p className="text-[10px] text-slate-500">Paid: {student.paidAmount} BDT ({student.paymentMethod})</p>
                                </div>
                              ) : (
                                <span className="text-slate-500">Unpaid</span>
                              )}
                            </td>
                            <td className="py-3 px-2 text-right flex gap-2 justify-end">
                              <button
                                onClick={() => generateIDCardPDF(student)}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-md transition shadow shadow-indigo-600/10 cursor-pointer"
                              >
                                ID Card
                              </button>
                              <button
                                onClick={() => setSelectedStudentForNotes(student)}
                                className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs rounded-md transition shadow shadow-slate-600/10 cursor-pointer"
                              >
                                Notes
                              </button>
                              {student.admissionStatus === "Pending" ? (
                                <button
                                  id={`approve-btn-${student.id}`}
                                  onClick={() => handleApproveStudent(student.id)}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-md transition shadow shadow-emerald-600/10 cursor-pointer"
                                >
                                  Approve
                                </button>
                              ) : (
                                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider bg-slate-950/40 px-2 py-1 border border-slate-800 rounded">Approved</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ==================== SUBTAB: TAKE ATTENDANCE (ORIGINAL) ==================== */}
            {activeSubTab === "attendance" && (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                <div className="border-b border-slate-800 pb-4">
                  <h3 className="text-lg font-bold text-white">Record Daily Attendance</h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-normal">Check off present students and commit daily record logs securely</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-950/40 p-4 rounded-2xl border border-slate-800">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2">Select Course</label>
                    <select
                      id="att-course-select"
                      value={attCourseId}
                      onChange={(e) => setAttCourseId(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-cyan-500 text-sm font-bold"
                    >
                      {COURSES.map(c => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2">Date (YYYY-MM-DD)</label>
                    <input
                      id="att-date-input"
                      type="date"
                      value={attDate}
                      onChange={(e) => setAttDate(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-800 text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-cyan-500 text-sm font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Course Students Check-list</h4>
                  
                  {students.filter(s => s.enrolledCourseId === attCourseId).length === 0 ? (
                    <p className="text-slate-500 italic text-sm">No active students registered in this course yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {students
                        .filter(s => s.enrolledCourseId === attCourseId)
                        .map((student) => {
                          const isPresent = attPresents.includes(student.id);
                          return (
                            <div
                              key={student.id}
                              onClick={() => toggleAttPresent(student.id)}
                              className={`p-4 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                                isPresent
                                  ? "border-emerald-500 bg-emerald-950/20"
                                  : "border-slate-800 bg-slate-950/40 hover:border-slate-700"
                              }`}
                            >
                              <div>
                                <h5 className="font-bold text-slate-200 text-sm">{student.name}</h5>
                                <p className="text-slate-500 text-xs font-mono mt-0.5">Roll: {student.rollNo}</p>
                              </div>
                              <input
                                id={`att-check-${student.id}`}
                                type="checkbox"
                                checked={isPresent}
                                onChange={() => {}} // handled by parent div click
                                className="h-5 w-5 rounded border-slate-800 bg-slate-900 text-cyan-500 focus:ring-0 cursor-pointer"
                              />
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-800 flex justify-end">
                  <button
                    id="save-attendance-btn"
                    onClick={handleSaveAttendance}
                    className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Save Attendance Record
                  </button>
                </div>
              </div>
            )}

            {/* ==================== SUBTAB: GRADES INPUT (ORIGINAL) ==================== */}
            {activeSubTab === "grades" && (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                <div className="border-b border-slate-800 pb-4">
                  <h3 className="text-lg font-bold text-white">Input Logical Progress Grades</h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-normal">Score code loop execution, logic structures, and assignments</p>
                </div>

                {students.length === 0 ? (
                  <p className="text-slate-500 italic text-sm">No registered students found to grade.</p>
                ) : (
                  <form onSubmit={handleAddGradeSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Input controls */}
                    <div className="lg:col-span-8 space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-2">Select Student</label>
                          <select
                            id="grade-student-select"
                            value={gradeStudentId}
                            onChange={(e) => setGradeStudentId(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 text-white rounded-lg text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                          >
                            {students.map(s => (
                              <option key={s.id} value={s.id}>{s.name} (Roll: {s.rollNo})</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-2">Subject Course</label>
                          <select
                            id="grade-course-select"
                            value={gradeCourseId}
                            onChange={(e) => setGradeCourseId(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 text-white rounded-lg text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                          >
                            {COURSES.map(c => (
                              <option key={c.id} value={c.id}>{c.title}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-2">Chapter No</label>
                          <input
                            id="grade-chapter-no"
                            type="number"
                            min={1}
                            max={6}
                            value={gradeChapterNo}
                            onChange={(e) => setGradeChapterNo(Number(e.target.value))}
                            className="w-full px-4 py-2 bg-slate-950 border border-slate-800 text-white rounded-lg text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none font-mono font-bold"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-400 mb-2">Chapter Title</label>
                          <input
                            id="grade-chapter-title"
                            type="text"
                            required
                            placeholder="e.g. C Programming - Logic Loops"
                            value={gradeChapterTitle}
                            onChange={(e) => setGradeChapterTitle(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-950 border border-slate-800 text-white rounded-lg text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2">Performance Feedback / Remarks</label>
                        <textarea
                          id="grade-remarks"
                          required
                          rows={3}
                          placeholder="Write constructive, logical critique to help this student progress..."
                          value={gradeRemarks}
                          onChange={(e) => setGradeRemarks(e.target.value)}
                          className="w-full p-4 bg-slate-950 border border-slate-800 text-white rounded-lg text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Score display slider card */}
                    <div className="lg:col-span-4 flex flex-col justify-between bg-slate-950 border border-slate-800 rounded-2xl p-6">
                      <div className="text-center space-y-3">
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Set Code logic Score</span>
                        <span className="text-6xl font-black text-cyan-400 block tracking-tight">{gradeScore}</span>
                        <input
                          id="grade-score-slider"
                          type="range"
                          min={0}
                          max={100}
                          value={gradeScore}
                          onChange={(e) => setGradeScore(Number(e.target.value))}
                          className="w-full accent-cyan-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                        />
                        <span className="text-[10px] text-slate-500 font-mono block">Graded by Instructor Md Sazzad Hossain</span>
                      </div>

                      <button
                        id="submit-grade-btn"
                        type="submit"
                        className="w-full mt-6 py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition shadow-lg shadow-cyan-600/10 cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Award className="h-5 w-5" />
                        Save Grade Report
                      </button>
                    </div>

                  </form>
                )}
              </div>
            )}

            {/* ==================== SUBTAB: SCHEDULES PLANNER (ORIGINAL) ==================== */}
            {activeSubTab === "schedules" && (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                <div className="border-b border-slate-800 pb-4">
                  <h3 className="text-lg font-bold text-white">Create Next Live Session</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Broadcast custom topics and calendar meetings directly to the Student Portal</p>
                </div>

                <form onSubmit={handleAddSchedule} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2">Subject Course</label>
                      <select
                        id="sched-course-select"
                        value={newCourseId}
                        onChange={(e) => setNewCourseId(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 text-white rounded-lg text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                      >
                        {COURSES.map(c => (
                          <option key={c.id} value={c.id}>{c.title}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2">Live Meeting Link (Google Meet)</label>
                      <input
                        id="sched-link-input"
                        type="text"
                        required
                        value={newLink}
                        onChange={(e) => setNewLink(e.target.value)}
                        className="w-full px-4 py-2 bg-slate-950 border border-slate-800 text-white rounded-lg text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-400 mb-2">Class Topic / Key concepts</label>
                      <input
                        id="sched-topic-input"
                        type="text"
                        required
                        placeholder="e.g. C loop structure syntax and summation exercises"
                        value={newTopic}
                        onChange={(e) => setNewTopic(e.target.value)}
                        className="w-full px-4 py-2 bg-slate-950 border border-slate-800 text-white rounded-lg text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2">Date</label>
                        <input
                          id="sched-date-input"
                          type="date"
                          required
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          className="w-full px-2 py-2 bg-slate-950 border border-slate-800 text-white rounded-lg text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2">Time</label>
                        <input
                          id="sched-time-input"
                          type="time"
                          required
                          value={newTime}
                          onChange={(e) => setNewTime(e.target.value)}
                          className="w-full px-2 py-2 bg-slate-950 border border-slate-800 text-white rounded-lg text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                         const today = new Date().toISOString().split('T')[0];
                         const attendanceToday = attendance.find(a => a.date === today);
                         if (!attendanceToday) {
                           alert("No attendance record for today.");
                           return;
                         }

                         const absentees = students.filter(s => !attendanceToday.presentStudents.includes(s.id));
                         
                         for (const student of absentees) {
                           if (student.guardianPhone) {
                             await fetch("/api/send-sms", {
                               method: "POST",
                               headers: { "Content-Type": "application/json" },
                               body: JSON.stringify({ 
                                 to: student.guardianPhone, 
                                 message: `Dear Guardian, your ward ${student.name} is absent today.` 
                               })
                             });
                           }
                         }
                         alert(`SMS alerts sent to ${absentees.length} absentees!`);
                      }}
                      className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-600/10"
                    >
                      Send Absent Alerts
                    </button>
                    <button
                      id="save-schedule-btn"
                      type="submit"
                      className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition flex items-center gap-2 cursor-pointer shadow-lg shadow-cyan-600/10"
                    >
                      <Plus className="h-4.5 w-4.5" />
                      Add Live Class Schedule
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ==================== SUBTAB: HSC ICT QUESTIONS DATABASE ==================== */}
            {activeSubTab === "questions" && (
              <div className="space-y-6">
                
                {/* Seed Data and Overview Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 border border-slate-800 rounded-2xl p-6 gap-4 shadow-xl">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-cyan-400" />
                      HSC ICT Chapter-wise Questions
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Configure questions that students can select and get AI-powered analytical answers with real-time thinking process</p>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button
                      id="seed-questions-btn"
                      onClick={async () => {
                        if (window.confirm("Are you sure you want to pre-populate 12 standard board-exam questions across Chapters 1-6? This will save you typing them manually!")) {
                          const sampleQuestions: Omit<IctQuestion, "id" | "createdAt">[] = [
                            { chapterNo: 1, type: "Knowledge", questionText: "বায়োমেট্রিক্স (Biometrics) কী?", marks: 1 },
                            { chapterNo: 1, type: "Understanding", questionText: "কৃত্রিম বুদ্ধিমত্তা (Artificial Intelligence) বলতে কী বোঝায়?", marks: 2 },
                            { chapterNo: 2, type: "MCQ", questionText: "অপটিক্যাল ফাইবারে সিগন্যাল স্থানান্তরের ক্ষেত্রে আলোর কোন ঘটনাটি ঘটে?", marks: 1, options: ["প্রতিসরণ", "পূর্ণ অভ্যন্তরীণ প্রতিফলন", "ব্যতিচার", "অপবর্তন"], correctOptionIndex: 1 },
                            { chapterNo: 2, type: "Application", questionText: "একটি ৫ তলা ভবনের প্রতিটি তলার কম্পিউটারকে যুক্ত করতে কোন টপোলজি সবচেয়ে সাশ্রয়ী হবে এবং কেন?", marks: 4 },
                            { chapterNo: 3, type: "Knowledge", questionText: "ইউনিকোড (Unicode) কী এবং এর প্রয়োজনীয়তা আলোচনা করো।", marks: 1 },
                            { chapterNo: 3, type: "Understanding", questionText: "১+১=১০ কেন এবং কীভাবে যুক্তিসহ ব্যাখ্যা করো।", marks: 2 },
                            { chapterNo: 4, type: "MCQ", questionText: "HTML-এ নতুন টেবিল রো তৈরি করার জন্য কোন ট্যাগ ব্যবহার করা হয়?", marks: 1, options: ["<td>", "<th>", "<tr>", "<table>"], correctOptionIndex: 2 },
                            { chapterNo: 4, type: "Understanding", questionText: "আইপি অ্যাড্রেস (IP Address) এবং ডোমেইন নেইম (Domain Name) এর মধ্যে প্রধান পার্থক্যসমূহ কী কী?", marks: 2 },
                            { chapterNo: 5, type: "Knowledge", questionText: "কম্পাইলার (Compiler) এবং ইন্টারপ্রেটার (Interpreter) এর মধ্যে পার্থক্য কী?", marks: 1 },
                            { chapterNo: 5, type: "Application", questionText: "C প্রোগ্রামিং ভাষায় ৩টি সংখ্যার মধ্যে সবচেয়ে বড় সংখ্যাটি বের করার ফ্লোচার্ট ও কোড লেখো।", marks: 4 },
                            { chapterNo: 6, type: "Knowledge", questionText: "ডাটাবেজ ম্যানেজমেন্ট সিস্টেমে ইনডেক্সিং (Indexing) এর কাজ কী?", marks: 1 },
                            { chapterNo: 6, type: "Understanding", questionText: "প্রাইমারি কি (Primary Key) এবং ফরেন কি (Foreign Key) এর মধ্যে সম্পর্ক ও পার্থক্য ব্যাখ্যা করো।", marks: 2 }
                          ];
                          try {
                            for (const q of sampleQuestions) {
                              await addIctQuestion(q);
                            }
                            alert("Board standard core curriculum questions seeded successfully!");
                          } catch (e) {
                            console.error(e);
                            alert("Failed to seed questions.");
                          }
                        }
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition shadow shadow-cyan-600/10 cursor-pointer w-full sm:w-auto"
                    >
                      Seed Board Core Questions
                    </button>
                    <span className="text-xs font-mono text-cyan-400 bg-cyan-950/30 border border-cyan-900/40 px-3 py-1.5 rounded-xl shrink-0">
                      {questions.length} Active Questions
                    </span>
                  </div>
                </div>

                {/* Grid Split: Left = Add Question form, Right = Filter and Table List */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* LEFT: Add Question Form */}
                  <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                    <div className="border-b border-slate-800 pb-3">
                      <h4 className="text-sm font-bold text-slate-200">Add New Board Question</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Input a new standard or creative board question</p>
                    </div>

                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!newQText.trim()) {
                          alert("Please enter question text");
                          return;
                        }
                        try {
                          const payload: Omit<IctQuestion, "id" | "createdAt"> = {
                            chapterNo: Number(newQChapter),
                            type: newQType,
                            questionText: newQText,
                            marks: Number(newQMarks)
                          };

                          if (newQType === "MCQ") {
                            payload.options = newQOptions.filter(o => o.trim() !== "");
                            payload.correctOptionIndex = Number(newQCorrectIndex);
                          }

                          await addIctQuestion(payload);
                          alert("Question successfully saved in Firestore database!");
                          setNewQText("");
                          setNewQOptions(["", "", "", ""]);
                        } catch (err) {
                          console.error(err);
                          alert("Failed to save question.");
                        }
                      }}
                      className="space-y-4 text-xs"
                    >
                      <div>
                        <label className="block font-semibold text-slate-400 mb-1.5 uppercase tracking-wider text-[9px]">Select Chapter *</label>
                        <select
                          value={newQChapter}
                          onChange={(e) => setNewQChapter(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                        >
                          <option value={1}>Chapter 1: World & Bangladesh</option>
                          <option value={2}>Chapter 2: Communication & Networking</option>
                          <option value={3}>Chapter 3: Number Systems & Digital Device</option>
                          <option value={4}>Chapter 4: Web Design & HTML</option>
                          <option value={5}>Chapter 5: Programming Language</option>
                          <option value={6}>Chapter 6: Database Management System</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-400 mb-1.5 uppercase tracking-wider text-[9px]">Question Category *</label>
                        <select
                          value={newQType}
                          onChange={(e) => setNewQType(e.target.value as any)}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                        >
                          <option value="Knowledge">Knowledge-based (ক - জ্ঞানমূলক)</option>
                          <option value="Understanding">Understanding-based (খ - অনুধাবনমূলক)</option>
                          <option value="Application">Application/Creative (গ/ঘ - উচ্চতর দক্ষতা)</option>
                          <option value="MCQ">Multiple Choice (বহুনির্বাচনি - MCQ)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-400 mb-1.5 uppercase tracking-wider text-[9px]">Marks Weightage</label>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={newQMarks}
                          onChange={(e) => setNewQMarks(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-400 mb-1.5 uppercase tracking-wider text-[9px]">Question Text (Bangla / English) *</label>
                        <textarea
                          rows={3}
                          required
                          value={newQText}
                          onChange={(e) => setNewQText(e.target.value)}
                          placeholder="e.g. সি প্রোগ্রামিং ভাষায় 'লুপ' কী? উদাহরণসহ ব্যাখ্যা করো।"
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none font-medium leading-relaxed"
                        />
                      </div>

                      {newQType === "MCQ" && (
                        <div className="space-y-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                          <p className="font-extrabold text-[9px] uppercase text-cyan-400 tracking-wider">Configure MCQ Choices</p>
                          {newQOptions.map((opt, idx) => (
                            <div key={idx}>
                              <label className="block text-[9px] text-slate-500 font-bold mb-1">Option {idx + 1}</label>
                              <input
                                type="text"
                                required
                                value={opt}
                                onChange={(e) => {
                                  const updated = [...newQOptions];
                                  updated[idx] = e.target.value;
                                  setNewQOptions(updated);
                                }}
                                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-md text-slate-200"
                                placeholder={`Option ${idx + 1}`}
                              />
                            </div>
                          ))}
                          <div>
                            <label className="block text-[9px] text-slate-500 font-bold mb-1">Identify Correct Choice</label>
                            <select
                              value={newQCorrectIndex}
                              onChange={(e) => setNewQCorrectIndex(Number(e.target.value))}
                              className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-slate-200"
                            >
                              <option value={0}>Option 1</option>
                              <option value={1}>Option 2</option>
                              <option value={2}>Option 3</option>
                              <option value={3}>Option 4</option>
                            </select>
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow shadow-cyan-600/10"
                      >
                        <Plus className="h-4.5 w-4.5" />
                        Save Question to DB
                      </button>
                    </form>
                  </div>

                  {/* RIGHT: Table List of Existing Questions */}
                  <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col space-y-4">
                    
                    {/* Header and Filter */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-800">
                      <div className="space-y-0.5">
                        <h4 className="text-sm font-bold text-slate-200">Configured Questions Library</h4>
                        <p className="text-[10px] text-slate-500">List of active board exam curriculum items stored in Cloud Firestore</p>
                      </div>
                    </div>

                    {/* Table View */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[9px] bg-slate-950/40">
                            <th className="py-2.5 px-2">Chapter</th>
                            <th className="py-2.5 px-2">Category</th>
                            <th className="py-2.5 px-2 w-[55%]">Question Text</th>
                            <th className="py-2.5 px-2">Weight</th>
                            <th className="py-2.5 px-2 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                          {questions.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="py-8 text-center text-slate-500 italic">No custom questions in database. Click "Seed Board Core Questions" to generate standard ones!</td>
                            </tr>
                          ) : (
                            questions.map((q) => (
                              <tr key={q.id} className="hover:bg-slate-800/20">
                                <td className="py-3 px-2 font-mono text-cyan-400 font-bold">Ch {q.chapterNo}</td>
                                <td className="py-3 px-2">
                                  <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-extrabold ${
                                    q.type === "MCQ" ? "bg-amber-950/40 text-amber-400 border border-amber-900/40" :
                                    q.type === "Knowledge" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-900/40" :
                                    q.type === "Understanding" ? "bg-purple-950/40 text-purple-400 border border-purple-900/40" :
                                    "bg-emerald-950/40 text-emerald-400 border border-emerald-900/40"
                                  }`}>
                                    {q.type}
                                  </span>
                                </td>
                                <td className="py-3 px-2">
                                  <p className="font-medium text-slate-200 line-clamp-2 leading-relaxed">{q.questionText}</p>
                                  {q.options && (
                                    <div className="mt-1 text-[10px] text-slate-500 flex flex-wrap gap-2">
                                      {q.options.map((opt, i) => (
                                        <span key={i} className={`px-1.5 py-0.5 rounded ${i === q.correctOptionIndex ? "bg-emerald-950 text-emerald-400 font-bold" : "bg-slate-950"}`}>
                                          {i + 1}. {opt}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3 px-2 font-semibold text-slate-400">{q.marks || 1} M</td>
                                <td className="py-3 px-2 text-right">
                                  <button
                                    onClick={async () => {
                                      if (window.confirm("Are you sure you want to delete this question?")) {
                                        try {
                                          await deleteIctQuestion(q.id);
                                          alert("Question deleted successfully!");
                                        } catch (e) {
                                          console.error(e);
                                          alert("Failed to delete question.");
                                        }
                                      }
                                    }}
                                    className="px-2 py-1 bg-rose-950/30 hover:bg-rose-900/40 text-rose-400 border border-rose-900/40 rounded transition text-[10px] font-bold cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                  </div>
                </div>

              </div>
            )}

            {/* SUBTAB: NCTB Books & Authors Archive Manager */}
            {activeSubTab === "books_vault" && (
              <div className="space-y-6">
                
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="space-y-2 max-w-2xl relative z-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 rounded-full text-xs font-black uppercase tracking-wider text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      NCTB Certified Authors & Publications Archive
                    </div>
                    <h3 className="text-2xl font-black text-white tracking-tight">
                      এনসিটিবি অনুমোদিত বই ও লেখক রেফারেন্স ডাউনলোড ম্যানেজার
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                      প্রকৌশলী মুজিবুর রহমান স্যার, মাহবুবুর রহমান স্যার, লেকচার ও অক্ষরপত্র প্রকাশনী সহ বাংলাদেশের শীর্ষ অনুমোদিত বইয়ের মাস্টার গাইড ও অধ্যায়ভিত্তিক পিডিএফ ফাইল ডাউনলোড করুন এবং শিক্ষার্থীদের অ্যাক্সেস নিয়ন্ত্রণ করুন।
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 relative z-10">
                    <a
                      href="https://nctb.gov.bd"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <ExternalLink className="h-4 w-4 text-emerald-400" />
                      এনসিটিবি অফিসিয়াল সাইট
                    </a>
                  </div>
                </div>

                {/* Metrics Highlights */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">অনুমোদিত লেখক ও প্রকাশনী</p>
                    <p className="text-2xl font-black text-white">{bookVaultList.length} টি</p>
                    <p className="text-[10px] text-emerald-400 font-semibold">১০০% এনসিটিবি সার্টিফাইড</p>
                  </div>

                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">সর্বমোট অধ্যায় গাইড</p>
                    <p className="text-2xl font-black text-cyan-400">৪২ টি</p>
                    <p className="text-[10px] text-slate-400">অধ্যায় ১ থেকে ৬ বিস্তৃত</p>
                  </div>

                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">সর্বমোট শিক্ষার্থী ডাউনলোড</p>
                    <p className="text-2xl font-black text-indigo-400">৩১,৫৭০+</p>
                    <p className="text-[10px] text-indigo-400 font-semibold">সক্রিয় রিডিং ট্র্যাক</p>
                  </div>

                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">সিলেবাস সংস্করণ</p>
                    <p className="text-2xl font-black text-emerald-400">২০২৬-২০২৮</p>
                    <p className="text-[10px] text-slate-400">সর্বশেষ সংশোধিত কারিকুলাম</p>
                  </div>
                </div>

                {/* Search & Author Filter Row */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4">
                  <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-96">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="বইয়ের শিরোনাম, লেখক বা প্রকাশনীর নাম খুঁজুন..."
                        value={bookSearchQuery}
                        onChange={(e) => setBookSearchQuery(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                      {["All", "Mujibur", "Mahbubur", "Lecture", "Akshara", "NCTB", "Panjeree"].map((filterKey) => {
                        const isSelected = selectedWriterFilter === filterKey;
                        const label = 
                          filterKey === "All" ? "সকল বই" :
                          filterKey === "Mujibur" ? "প্রকৌশলী মুজিবুর রহমান" :
                          filterKey === "Mahbubur" ? "প্রকৌশলী মাহবুবুর রহমান" :
                          filterKey === "Lecture" ? "লেকচার পাবলিকেশন্স" :
                          filterKey === "Akshara" ? "অক্ষরপত্র প্রকাশনী" :
                          filterKey === "NCTB" ? "এনসিটিবি মূল বই" : "পাঞ্জেরী";
                        return (
                          <button
                            key={filterKey}
                            onClick={() => setSelectedWriterFilter(filterKey)}
                            className={`px-3 py-1.5 rounded-lg font-bold shrink-0 transition ${
                              isSelected
                                ? "bg-cyan-500 text-slate-950 shadow-md"
                                : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Books Directory Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {bookVaultList
                    .filter((b) => {
                      const matchesSearch = 
                        b.title.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                        b.writer.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                        (b.publication && b.publication.toLowerCase().includes(bookSearchQuery.toLowerCase()));
                      
                      const matchesFilter = 
                        selectedWriterFilter === "All" ||
                        (selectedWriterFilter === "Mujibur" && b.id.includes("mujibur")) ||
                        (selectedWriterFilter === "Mahbubur" && b.id.includes("mahbubur")) ||
                        (selectedWriterFilter === "Lecture" && b.id.includes("lecture")) ||
                        (selectedWriterFilter === "Akshara" && b.id.includes("akshara")) ||
                        (selectedWriterFilter === "NCTB" && b.id.includes("nctb")) ||
                        (selectedWriterFilter === "Panjeree" && b.id.includes("panjeree"));

                      return matchesSearch && matchesFilter;
                    })
                    .map((book) => {
                      const handleDownloadMasterPdf = (targetBook: typeof book) => {
                        const doc = new jsPDF();
                        doc.setFillColor(15, 23, 42);
                        doc.rect(0, 0, 210, 40, "F");

                        doc.setTextColor(255, 255, 255);
                        doc.setFont("helvetica", "bold");
                        doc.setFontSize(16);
                        doc.text("SAZZAD ICT HUB - NCTB MASTER STUDY GUIDE", 15, 20);

                        doc.setFontSize(10);
                        doc.setTextColor(56, 189, 248);
                        doc.text(`Official Author/Publisher Archive: ${targetBook.writer}`, 15, 29);

                        doc.setTextColor(15, 23, 42);
                        doc.setFontSize(14);
                        doc.text(targetBook.title, 15, 52);

                        doc.setFontSize(10);
                        doc.setTextColor(71, 85, 105);
                        doc.text(`Publication: ${targetBook.publication || "NCTB Certified"} | Edition: ${targetBook.editionYear || "2026-2028"}`, 15, 60);

                        let y = 75;
                        targetBook.chapters.forEach((ch) => {
                          if (y > 260) {
                            doc.addPage();
                            y = 20;
                          }
                          doc.setFillColor(241, 245, 249);
                          doc.roundedRect(15, y, 180, 26, 2, 2, "F");
                          doc.setTextColor(15, 23, 42);
                          doc.setFont("helvetica", "bold");
                          doc.setFontSize(11);
                          doc.text(`Chapter ${ch.chapterNo}: ${ch.title}`, 20, y + 8);

                          doc.setFont("helvetica", "normal");
                          doc.setFontSize(8.5);
                          doc.setTextColor(71, 85, 105);
                          const topicsStr = ch.topics.slice(0, 4).join(" • ");
                          doc.text(`Core Topics: ${topicsStr}`, 20, y + 18);
                          y += 32;
                        });

                        doc.setFontSize(8);
                        doc.setTextColor(148, 163, 184);
                        doc.text("Sazzad ICT Care • Joypurhat | CEO: Md. Sazzad Hossain | Contact: 01637029151", 15, 285);

                        doc.save(`SazzadICT_${targetBook.id}_Master_Archive.pdf`);
                      };

                      return (
                        <div
                          key={book.id}
                          className="p-6 bg-slate-900 border border-slate-800 rounded-3xl hover:border-slate-700 transition flex flex-col justify-between space-y-6 shadow-xl"
                        >
                          <div className="space-y-4">
                            <div className="flex items-start gap-4">
                              <div className="w-16 h-22 bg-slate-800 rounded-xl overflow-hidden shrink-0 shadow border border-slate-700">
                                {book.coverImage ? (
                                  <img
                                    src={book.coverImage}
                                    alt={book.title}
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="h-full flex items-center justify-center text-slate-500">
                                    <BookOpen className="h-6 w-6" />
                                  </div>
                                )}
                              </div>

                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 uppercase">
                                    NCTB Approved
                                  </span>
                                  {book.editionYear && (
                                    <span className="px-2 py-0.5 rounded text-[9px] font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-900/30">
                                      {book.editionYear}
                                    </span>
                                  )}
                                </div>
                                <h4 className="text-base font-bold text-white leading-snug line-clamp-2">
                                  {book.title}
                                </h4>
                                <p className="text-xs font-semibold text-slate-300">
                                  লেখক: <span className="text-cyan-400">{book.writer}</span>
                                </p>
                                {book.publication && (
                                  <p className="text-[11px] text-slate-400">
                                    {book.publication}
                                  </p>
                                )}
                              </div>
                            </div>

                            {book.description && (
                              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                                {book.description}
                              </p>
                            )}

                            {/* Chapter Previews and Counts */}
                            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-slate-300">অধ্যায়সমূহ ({book.chapters.length} টি)</span>
                                <span className="text-[11px] text-slate-500">ডাউনলোড: {book.downloadCount || 3400}+ বার</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {book.chapters.map((ch) => (
                                  <span
                                    key={ch.chapterNo}
                                    className="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px] text-slate-300 font-mono"
                                  >
                                    অধ্যায় {ch.chapterNo}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row gap-2">
                            <button
                              onClick={() => handleDownloadMasterPdf(book)}
                              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg transition cursor-pointer"
                            >
                              <Download className="h-4 w-4" />
                              <span>মাস্টার গাইড ডাউনলোড (PDF)</span>
                            </button>

                            {book.downloadUrl && (
                              <a
                                href={book.downloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                                title="অফিসিয়াল পাবলিকেশন লিংক"
                              >
                                <ExternalLink className="h-3.5 w-3.5 text-cyan-400" />
                                <span>অনলাইন লিংক</span>
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>

              </div>
            )}

          </main>
          {selectedStudentForNotes && (
            <InternalNotesModal
              student={selectedStudentForNotes}
              onClose={() => setSelectedStudentForNotes(null)}
              onUpdate={() => setSelectedStudentForNotes(null)}
            />
          )}
          
          {showSMSModal && (
            <SMSModal 
              students={students}
              onClose={() => setShowSMSModal(false)}
            />
          )}

        </div>
      )}

    </div>
  );
}
