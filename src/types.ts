export interface PaymentRecord {
  txnId: string;
  method: string; // "bkash" | "nagad" | "rocket" | "card" | "cash"
  amount: number;
  date: string;
  status?: string; // "Paid" | "Cash Verified" | "SUCCESS"
  receiptNo?: string;
  notes?: string;
  receivedBy?: string;
}

export interface Student {
  id: string; // Firestore doc ID or generated UUID
  name: string;
  email: string;
  phone: string;
  rollNo: string;
  admissionStatus: "Pending" | "Active";
  enrolledCourseId: string; // "hsc-ict" or "web-ai";
  role?: "Student" | "Guardian";
  batch?: string; // Automatically selected batch for the student
  batchTime?: string; // Custom or selected batch time (1 Hour duration, e.g. 5:00 PM - 6:00 PM)
  paymentMethod?: string; // "bkash" | "nagad" | "rocket" | "card" | "cash"
  paymentTxnId?: string;
  paidAmount?: number;
  paymentDate?: string;
  createdAt: string;
  internalNotes?: { date: string; note: string }[];
  quizScores?: { quizId: string; score: number; total: number; date: string }[];
  payments?: PaymentRecord[];
  completedAssignments?: string[]; // IDs of completed assignments
  assignmentSubmissions?: {
    assignmentId: string;
    title: string;
    submittedAt: string;
    status: "Completed" | "Submitted" | "Pending";
    score?: number;
    totalMarks: number;
    feedback?: string;
  }[];
  studyStreak?: StudyStreakData;
}

export interface StudyStreakData {
  count: number;
  lastActiveDate: string; // YYYY-MM-DD
  longestStreak: number;
  streakHistory?: string[]; // Array of active YYYY-MM-DD dates
  lastActivityType?: "login" | "qna_interaction" | "quiz" | "manual_checkin";
  lastActivityTimestamp?: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  chapterNo?: number;
  title: string;
  topic: string;
  description: string;
  dueDate: string;
  totalMarks: number;
  passingMarks: number;
  weightagePercent?: number;
  skills: string[];
}

export interface CourseTopic {
  id: string;
  title: string;
  bnTitle?: string;
  subtopics: string[];
  conceptSummary?: string;
  interactiveConcept?: "twos-complement";
}

export interface CourseChapter {
  chapterNo: number;
  title: string;
  bnTitle?: string;
  summary: string;
  topics: CourseTopic[];
}

export interface Course {
  id: string;
  title: string;
  category: "Academic" | "Technical";
  syllabus: string;
  fee: number; // in BDT
  duration?: string;
  description: string;
  features: string[];
  hscYears?: string[];
  batches?: string[];
  outline?: { month: string; topic: string; details: string[] }[];
  chapters?: CourseChapter[];
  programNumber?: string; // "Program-1" | "Program-2"
  admissionStatus?: string; // "Admission On-going"
  badge?: string;
}

export interface Book {
  id: string;
  title: string;
  writer: string;
  publication?: string;
  editionYear?: string;
  isNctbApproved?: boolean;
  coverImage?: string;
  downloadUrl?: string;
  totalChapters?: number;
  syllabusCategory?: "Board Textbook" | "Author Reference Guide" | "Publication Test Paper" | "Specialized Practice";
  downloadCount?: number;
  description?: string;
  chapters: {
    chapterNo: number;
    title: string;
    pdfUrl: string;
    topics: string[];
    boardExamImportance?: "High" | "Very High" | "Critical";
  }[];
}

export interface GovInstitutionPortal {
  id: string;
  nameEn: string;
  nameBn: string;
  category: "General Board" | "Technical Board" | "Madrasah Board" | "Apex ICT Institution" | "Government Ministry & Directorate" | "Results & Admission";
  websiteUrl: string;
  noticeUrl?: string;
  syllabusUrl?: string;
  division?: string;
  established?: string;
  shortDescription: string;
  badge: string;
  iconType: "board" | "tech" | "madrasah" | "bcc" | "ministry" | "results";
}

export interface ComplementStep {
  stepNumber: number;
  title: string;
  description: string;
  binaryRepresentation?: string;
  registerVisual?: { bitIndex: number; value: string; isSignBit?: boolean; isCarry?: boolean }[];
  explanation: string;
}

export interface ComplementProblemState {
  numA: number;
  numB: number;
  operation: "A-B" | "B-A" | "A+B";
  registerBits: 8 | 16;
  calculated: boolean;
}

export interface ClassSchedule {
  id: string;
  courseId: string;
  topic: string;
  date: string;
  time: string;
  status: "Upcoming" | "Live" | "Completed";
  meetingLink: string;
}

export interface AttendanceRecord {
  id: string; // courseId_date
  courseId: string;
  date: string;
  presentStudents: string[]; // List of student IDs
}

export interface GradeRecord {
  id: string; // studentId_chapterNo
  studentId: string;
  courseId: string;
  chapterNo: number;
  chapterTitle: string;
  score: number; // Max 100
  remarks: string;
  gradedBy: string; // Md Sazzad Hossain
  date: string;
}

export interface FarewellMessage {
  id: string;
  name: string;
  batch: string; // e.g. "HSC 26"
  text: string;
  createdAt: string;
}

export interface BoardAchiever {
  id: string;
  name: string;
  college: string;
  passingYear: number;
  board: string;
  ictMarks: number; // e.g. 95
  createdAt: string;
}

export interface IctQuestion {
  id: string;
  chapterNo: number; // 1 to 6
  type: "MCQ" | "Knowledge" | "Understanding" | "Application";
  questionText: string;
  marks?: number;
  options?: string[]; // Optional for MCQ
  correctOptionIndex?: number; // Optional for MCQ
  createdAt: string;
}

export interface LeaderboardEntry {
  studentId: string;
  studentName: string;
  rollNo?: string;
  questionsAnswered: number;
  accuracy: number; // percentage 0-100
  lastUpdated: string;
}

export interface QnaFeedback {
  id: string;
  questionText: string;
  rating: "up" | "down";
  studentId: string;
  studentName: string;
  chapterNo: number;
  createdAt: string;
}

export interface KeyMoment {
  timestamp: string;
  seconds: number;
  title: string;
  summary: string;
}

export interface Flashcard {
  question: string;
  answer: string;
}

export interface MarketingHighlight {
  type: string;
  content: string;
  emoji: string;
}

export interface VideoAnalysis {
  id: string;
  videoUrl: string;
  videoTitle: string;
  chapterNo?: number;
  summary: string;
  keyMoments: KeyMoment[];
  flashcards: Flashcard[];
  marketingHighlights: MarketingHighlight[];
  createdAt: string;
  analyzedBy?: string;
}




