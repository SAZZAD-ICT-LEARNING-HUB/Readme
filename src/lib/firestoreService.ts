import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  query, 
  orderBy, 
  getDocs,
  getDoc,
  writeBatch
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { Student, ClassSchedule, GradeRecord, AttendanceRecord, FarewellMessage, BoardAchiever, Course, IctQuestion, QnaFeedback, VideoAnalysis, LeaderboardEntry, StudyStreakData } from "../types";
import { INITIAL_SCHEDULES, COURSES } from "../data/coursesAndBooks";
import { notifyStudentGradeUpdate, notifyCourseSchedulePublished } from "./emailNotificationService";

// Collection References
const STUDENTS_COLL = "students";
const SCHEDULES_COLL = "schedules";
const GRADES_COLL = "grades";
const ATTENDANCE_COLL = "attendance";
const FAREWELL_COLL = "farewell_messages";
const BOARD_ACHIEVERS_COLL = "board_achievers";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorCode = (error as any)?.code;

  const errInfo: FirestoreErrorInfo = {
    error: errorMessage,
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };

  console.error('Firestore Error: ', JSON.stringify(errInfo));

  // If the error is network/offline unavailable, avoid crashing realtime listeners so local cache persists
  if (errorCode === 'unavailable' || errorMessage.includes('unavailable') || errorMessage.includes('offline')) {
    console.warn(`Firestore backend is operating in offline mode for ${path || operationType}.`);
    return;
  }

  throw new Error(JSON.stringify(errInfo));
}

/**
 * Initialize collection templates in Firestore if they are empty.
 */
export async function seedInitialDataIfNecessary() {
  try {
    const schedulesSnap = await getDocs(collection(db, SCHEDULES_COLL));
    if (schedulesSnap.empty) {
      console.log("Seeding initial class schedules to Firestore...");
      const batch = writeBatch(db);
      INITIAL_SCHEDULES.forEach((sched) => {
        const docRef = doc(collection(db, SCHEDULES_COLL), sched.id);
        batch.set(docRef, sched);
      });
      // Real Enrolled Students for HSC '27 Database from Official Admission Records
      const sampleStudents: Student[] = [
        {
          id: "std-hsc27-1",
          name: "MORAD",
          email: "morad@sazzadict.com",
          phone: "01831714310",
          rollNo: "HSC27-01",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-03",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-2",
          name: "MD. MILON BABU",
          email: "milon@sazzadict.com",
          phone: "01754967108",
          rollNo: "HSC27-02",
          admissionStatus: "Pending",
          enrolledCourseId: "hsc-ict",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-3",
          name: "Tasnia Amin",
          email: "tasnia.amin@sazzadict.com",
          phone: "01401954133",
          rollNo: "HSC27-03",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-03",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-4",
          name: "Sumaiya",
          email: "sumaiya@sazzadict.com",
          phone: "01851981839",
          rollNo: "HSC27-04",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-03",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-5",
          name: "Mst. Jannatul Ferdausi Trisha",
          email: "jannatul@sazzadict.com",
          phone: "01786063116",
          rollNo: "HSC27-05",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-03",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-6",
          name: "Urthita Shifat Bari Sneha",
          email: "urthita@sazzadict.com",
          phone: "01701095321",
          rollNo: "HSC27-06",
          admissionStatus: "Pending",
          enrolledCourseId: "hsc-ict",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-7",
          name: "Israt Jahan",
          email: "israt@sazzadict.com",
          phone: "01965120833",
          rollNo: "HSC27-07",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-03",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-8",
          name: "Tanisha Srity",
          email: "tanisha@sazzadict.com",
          phone: "01928557796",
          rollNo: "HSC27-08",
          admissionStatus: "Pending",
          enrolledCourseId: "hsc-ict",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-9",
          name: "Md. Muhim Montasir Siyam",
          email: "muhim@sazzadict.com",
          phone: "01730623836",
          rollNo: "HSC27-09",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-03",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-10",
          name: "MD Taimul Islam",
          email: "taimul@sazzadict.com",
          phone: "01834795153",
          rollNo: "HSC27-10",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-03",
          createdAt: "2026-06-03"
        },
        {
          id: "std-hsc27-11",
          name: "Farhana Akther Sathi",
          email: "farhana@sazzadict.com",
          phone: "01824922041",
          rollNo: "HSC27-11",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-04",
          createdAt: "2026-06-04"
        },
        {
          id: "std-hsc27-12",
          name: "Any",
          email: "any@sazzadict.com",
          phone: "01960097916",
          rollNo: "HSC27-12",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-05",
          createdAt: "2026-06-05"
        },
        {
          id: "std-hsc27-13",
          name: "MST TIHIM AKTAR",
          email: "tihim@sazzadict.com",
          phone: "01343188191",
          rollNo: "HSC27-13",
          admissionStatus: "Pending",
          enrolledCourseId: "hsc-ict",
          createdAt: "2026-06-05"
        },
        {
          id: "std-hsc27-14",
          name: "Tanha",
          email: "tanha@sazzadict.com",
          phone: "01849961570",
          rollNo: "HSC27-14",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-05",
          createdAt: "2026-06-05"
        },
        {
          id: "std-hsc27-15",
          name: "Mst Shajeda Akter Sifa",
          email: "shajeda@sazzadict.com",
          phone: "01784530943",
          rollNo: "HSC27-15",
          admissionStatus: "Pending",
          enrolledCourseId: "hsc-ict",
          createdAt: "2026-06-05"
        },
        {
          id: "std-hsc27-16",
          name: "Md Tasrif Kahar",
          email: "tasrif@sazzadict.com",
          phone: "01330113778",
          rollNo: "HSC27-16",
          admissionStatus: "Pending",
          enrolledCourseId: "hsc-ict",
          createdAt: "2026-06-05"
        },
        {
          id: "std-hsc27-17",
          name: "Sazzad",
          email: "sazzadict.top@gmail.com",
          phone: "01725920977",
          rollNo: "HSC27-17",
          admissionStatus: "Pending",
          enrolledCourseId: "hsc-ict",
          createdAt: "2026-06-07"
        },
        {
          id: "std-hsc27-18",
          name: "MD. Ismail Hossen",
          email: "ismail@sazzadict.com",
          phone: "01908772563",
          rollNo: "HSC27-18",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-07",
          createdAt: "2026-06-07"
        },
        {
          id: "std-hsc27-19",
          name: "SIYAM",
          email: "siyam@sazzadict.com",
          phone: "01307233609",
          rollNo: "HSC27-19",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-07",
          createdAt: "2026-06-07"
        },
        {
          id: "std-hsc27-20",
          name: "Shahadat Hossen Sheesh",
          email: "shahadat@sazzadict.com",
          phone: "01881067749",
          rollNo: "HSC27-20",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-07",
          createdAt: "2026-06-07"
        },
        {
          id: "std-hsc27-21",
          name: "MD ABDUR RAHMAN",
          email: "abdur.rahman@sazzadict.com",
          phone: "01757772324",
          rollNo: "HSC27-21",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-07",
          createdAt: "2026-06-07"
        },
        {
          id: "std-hsc27-22",
          name: "Maisha",
          email: "maisha@sazzadict.com",
          phone: "01306505796",
          rollNo: "HSC27-22",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-07",
          createdAt: "2026-06-07"
        },
        {
          id: "std-hsc27-23",
          name: "Sithy Rani",
          email: "sithy@sazzadict.com",
          phone: "01782489015",
          rollNo: "HSC27-23",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-07",
          createdAt: "2026-06-07"
        },
        {
          id: "std-hsc27-24",
          name: "JISAN",
          email: "jisan@sazzadict.com",
          phone: "01862722830",
          rollNo: "HSC27-24",
          admissionStatus: "Pending",
          enrolledCourseId: "hsc-ict",
          createdAt: "2026-06-07"
        },
        {
          id: "std-hsc27-25",
          name: "Mahmuda Akter",
          email: "mahmuda@sazzadict.com",
          phone: "01300514115",
          rollNo: "HSC27-25",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-08",
          createdAt: "2026-06-08"
        },
        {
          id: "std-hsc27-26",
          name: "Md. Bulbul Hossen",
          email: "bulbul@sazzadict.com",
          phone: "01798669331",
          rollNo: "HSC27-26",
          admissionStatus: "Pending",
          enrolledCourseId: "hsc-ict",
          createdAt: "2026-06-10"
        },
        {
          id: "std-hsc27-27",
          name: "Anondo Kumar",
          email: "anondo@sazzadict.com",
          phone: "01987588859",
          rollNo: "HSC27-27",
          admissionStatus: "Active",
          enrolledCourseId: "hsc-ict",
          paymentMethod: "bkash",
          paymentTxnId: "PAID-VERIFIED",
          paidAmount: 5000,
          paymentDate: "2026-06-14",
          createdAt: "2026-06-14"
        }
      ];

      sampleStudents.forEach((student) => {
        const docRef = doc(collection(db, STUDENTS_COLL), student.id);
        batch.set(docRef, student);
      });

      // Sample Grades
      const sampleGrades: GradeRecord[] = [
        {
          id: "grade-1",
          studentId: "std-sample-1",
          courseId: "hsc-ict",
          chapterNo: 3,
          chapterTitle: "Number Systems & Digital Device",
          score: 95,
          remarks: "Outstanding logical deduction on logic gate simplification!",
          gradedBy: "Md Sazzad Hossain",
          date: "2026-07-15"
        }
      ];

      sampleGrades.forEach((grade) => {
        const docRef = doc(collection(db, GRADES_COLL), grade.id);
        batch.set(docRef, grade);
      });

      // Sample Attendance
      const sampleAttendance: AttendanceRecord = {
        id: "hsc-ict_2026-07-16",
        courseId: "hsc-ict",
        date: "2026-07-16",
        presentStudents: ["std-sample-1"]
      };
      const attRef = doc(collection(db, ATTENDANCE_COLL), sampleAttendance.id);
      batch.set(attRef, sampleAttendance);

      await batch.commit();
      console.log("Firestore initialized successfully!");
    }

    // Seed initial board achievers if empty
    const achieversSnap = await getDocs(collection(db, BOARD_ACHIEVERS_COLL));
    if (achieversSnap.empty) {
      console.log("Seeding initial board achievers to Firestore...");
      const achBatch = writeBatch(db);
      const initialAchievers: BoardAchiever[] = [
        // HSC 2026 Batch (100% Pass, GPA-5 Achievers)
        {
          id: "ach-26-1",
          name: "Samiur Rahman",
          college: "Joypurhat Government College",
          passingYear: 2026,
          board: "Rajshahi Board",
          ictMarks: 98,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-26-2",
          name: "Touhid Elahi Zihan",
          college: "Rajshahi College",
          passingYear: 2026,
          board: "Rajshahi Board",
          ictMarks: 96,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-26-3",
          name: "Nusrat Jahan",
          college: "Joypurhat Girls Government College",
          passingYear: 2026,
          board: "Rajshahi Board",
          ictMarks: 95,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-26-4",
          name: "Mahir Faysal",
          college: "Bogura Cantonment Public School & College",
          passingYear: 2026,
          board: "Rajshahi Board",
          ictMarks: 94,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-26-5",
          name: "Sadia Afrin",
          college: "Joypurhat Govt. College",
          passingYear: 2026,
          board: "Rajshahi Board",
          ictMarks: 92,
          createdAt: new Date().toISOString()
        },
        // HSC 2025 Batch (100% Pass, GPA-5 Achievers)
        {
          id: "ach-25-1",
          name: "Ayman Sadiq",
          college: "Rajshahi Cadet College",
          passingYear: 2025,
          board: "Rajshahi Board",
          ictMarks: 97,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-25-2",
          name: "Farhan Labib",
          college: "Joypurhat Government College",
          passingYear: 2025,
          board: "Rajshahi Board",
          ictMarks: 95,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-25-3",
          name: "Mst. Jannatul Ferdausi",
          college: "Joypurhat Girls Government College",
          passingYear: 2025,
          board: "Rajshahi Board",
          ictMarks: 93,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-25-4",
          name: "Nafis Imtiaz",
          college: "Rajshahi College",
          passingYear: 2025,
          board: "Rajshahi Board",
          ictMarks: 96,
          createdAt: new Date().toISOString()
        },
        // HSC 2024 Batch (100% Pass, GPA-5 Achievers)
        {
          id: "ach-24-1",
          name: "Shafiul Alam",
          college: "Joypurhat Government College",
          passingYear: 2024,
          board: "Rajshahi Board",
          ictMarks: 96,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-24-2",
          name: "Fariha Tabassum",
          college: "Joypurhat Girls Government College",
          passingYear: 2024,
          board: "Rajshahi Board",
          ictMarks: 94,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-24-3",
          name: "Khalid Mahmud",
          college: "Rajshahi College",
          passingYear: 2024,
          board: "Rajshahi Board",
          ictMarks: 95,
          createdAt: new Date().toISOString()
        },
        {
          id: "ach-24-4",
          name: "Anika Bushra",
          college: "Joypurhat Women's College",
          passingYear: 2024,
          board: "Rajshahi Board",
          ictMarks: 89,
          createdAt: new Date().toISOString()
        }
      ];
      initialAchievers.forEach((ach) => {
        const docRef = doc(collection(db, BOARD_ACHIEVERS_COLL), ach.id);
        achBatch.set(docRef, ach);
      });
      await achBatch.commit();
      console.log("Board achievers seeded successfully!");
    }

    // Seed initial board questions if empty
    const questionsSnap = await getDocs(collection(db, "ict_questions"));
    if (questionsSnap.empty) {
      console.log("Seeding initial board questions to Firestore...");
      const qBatch = writeBatch(db);
      const initialQuestions: IctQuestion[] = [
        // Chapter 1
        { id: "qst-c1-1", chapterNo: 1, type: "Knowledge", questionText: "বায়োমেট্রিক্স (Biometrics) কী?", marks: 1, createdAt: new Date().toISOString() },
        { id: "qst-c1-2", chapterNo: 1, type: "Understanding", questionText: "কৃত্রিম বুদ্ধিমত্তা (Artificial Intelligence) বলতে কী বোঝায়?", marks: 2, createdAt: new Date().toISOString() },
        { id: "qst-c1-3", chapterNo: 1, type: "Understanding", questionText: "ভার্চুয়াল রিয়েলিটি (Virtual Reality) এর নেতিবাচক প্রভাবগুলো কী কী?", marks: 2, createdAt: new Date().toISOString() },
        // Chapter 2
        { id: "qst-c2-1", chapterNo: 2, type: "MCQ", questionText: "অপটিক্যাল ফাইবারে সিগন্যাল স্থানান্তরের ক্ষেত্রে আলোর কোন ঘটনাটি ঘটে?", marks: 1, options: ["প্রতিসরণ", "পূর্ণ অভ্যন্তরীণ প্রতিফলন", "ব্যতিচার", "অপবর্তন"], correctOptionIndex: 1, createdAt: new Date().toISOString() },
        { id: "qst-c2-2", chapterNo: 2, type: "Application", questionText: "একটি ৫ তলা ভবনের প্রতিটি তলার কম্পিউটারকে যুক্ত করতে কোন টপোলজি সবচেয়ে সাশ্রয়ী হবে এবং কেন?", marks: 4, createdAt: new Date().toISOString() },
        { id: "qst-c2-3", chapterNo: 2, type: "Understanding", questionText: "মোবাইল যোগাযোগের ক্ষেত্রে ৫জি (5G) এবং ৪জি (4G) প্রযুক্তির মধ্যে পার্থক্য ব্যাখ্যা করো।", marks: 2, createdAt: new Date().toISOString() },
        // Chapter 3
        { id: "qst-c3-1", chapterNo: 3, type: "Knowledge", questionText: "ইউনিকোড (Unicode) কী এবং এর প্রয়োজনীয়তা আলোচনা করো।", marks: 1, createdAt: new Date().toISOString() },
        { id: "qst-c3-2", chapterNo: 3, type: "Understanding", questionText: "১+১=১০ কেন এবং কীভাবে যুক্তিসহ ব্যাখ্যা করো।", marks: 2, createdAt: new Date().toISOString() },
        { id: "qst-c3-3", chapterNo: 3, type: "Understanding", questionText: "NAND গেটকে সর্বজনীন গেট বলা হয় কেন?", marks: 2, createdAt: new Date().toISOString() },
        // Chapter 4
        { id: "qst-c4-1", chapterNo: 4, type: "MCQ", questionText: "HTML-এ নতুন টেবিল রো তৈরি করার জন্য কোন ট্যাগ ব্যবহার করা হয়?", marks: 1, options: ["<td>", "<th>", "<tr>", "<table>"], correctOptionIndex: 2, createdAt: new Date().toISOString() },
        { id: "qst-c4-2", chapterNo: 4, type: "Understanding", questionText: "আইপি অ্যাড্রেস (IP Address) এবং ডোমেইন নেইম (Domain Name) এর মধ্যে প্রধান পার্থক্যসমূহ কী কী?", marks: 2, createdAt: new Date().toISOString() },
        { id: "qst-c4-3", chapterNo: 4, type: "MCQ", questionText: "এইচটিএমএল (HTML) এ হাইপারলিংক তৈরি করার জন্য কোন অ্যাট্রিবিউট ব্যবহার করা হয়?", marks: 1, options: ["href", "src", "link", "target"], correctOptionIndex: 0, createdAt: new Date().toISOString() },
        // Chapter 5
        { id: "qst-c5-1", chapterNo: 5, type: "Knowledge", questionText: "কম্পাইলার (Compiler) এবং ইন্টারপ্রেটার (Interpreter) এর মধ্যে পার্থক্য কী?", marks: 1, createdAt: new Date().toISOString() },
        { id: "qst-c5-2", chapterNo: 5, type: "Application", questionText: "C প্রোগ্রামিং ভাষায় ৩টি সংখ্যার মধ্যে সবচেয়ে বড় সংখ্যাটি বের করার ফ্লোচার্ট ও কোড লেখো।", marks: 4, createdAt: new Date().toISOString() },
        { id: "qst-c5-3", chapterNo: 5, type: "Understanding", questionText: "সি (C) প্রোগ্রামিং ভাষায় 'লুপ' (Loop) বলতে কী বোঝায়? উদাহরণ দাও।", marks: 2, createdAt: new Date().toISOString() },
        // Chapter 6
        { id: "qst-c6-1", chapterNo: 6, type: "Knowledge", questionText: "ডাটাবেজ ম্যানেজমেন্ট সিস্টেমে ইনডেক্সিং (Indexing) এর কাজ কী?", marks: 1, createdAt: new Date().toISOString() },
        { id: "qst-c6-2", chapterNo: 6, type: "Understanding", questionText: "প্রাইমারি কি (Primary Key) এবং ফরেন কি (Foreign Key) এর মধ্যে সম্পর্ক ও পার্থক্য ব্যাখ্যা করো।", marks: 2, createdAt: new Date().toISOString() },
        { id: "qst-c6-3", chapterNo: 6, type: "Application", questionText: "ডাটাবেজ রিলেশন (Database Relation) কত প্রকার এবং কী কী? চিত্রসহ আলোচনা করো।", marks: 4, createdAt: new Date().toISOString() }
      ];
      initialQuestions.forEach((q) => {
        const docRef = doc(collection(db, "ict_questions"), q.id);
        qBatch.set(docRef, q);
      });
      await qBatch.commit();
      console.log("ICT questions seeded successfully!");
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "seed_initial_data");
  }
}

// REAL-TIME LISTENERS

export function subscribeToStudents(callback: (students: Student[]) => void) {
  const q = query(collection(db, STUDENTS_COLL), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const students: Student[] = [];
    snapshot.forEach((doc) => {
      students.push({ id: doc.id, ...doc.data() } as Student);
    });
    callback(students);
  }, (err) => {
    handleFirestoreError(err, OperationType.GET, STUDENTS_COLL);
  });
}

export function subscribeToSchedules(callback: (schedules: ClassSchedule[]) => void) {
  const q = query(collection(db, SCHEDULES_COLL), orderBy("date", "asc"));
  return onSnapshot(q, (snapshot) => {
    const schedules: ClassSchedule[] = [];
    snapshot.forEach((doc) => {
      schedules.push({ id: doc.id, ...doc.data() } as ClassSchedule);
    });
    callback(schedules);
  }, (err) => {
    handleFirestoreError(err, OperationType.GET, SCHEDULES_COLL);
  });
}

export function subscribeToGrades(callback: (grades: GradeRecord[]) => void) {
  const q = query(collection(db, GRADES_COLL), orderBy("date", "desc"));
  return onSnapshot(q, (snapshot) => {
    const grades: GradeRecord[] = [];
    snapshot.forEach((doc) => {
      grades.push({ id: doc.id, ...doc.data() } as GradeRecord);
    });
    callback(grades);
  }, (err) => {
    handleFirestoreError(err, OperationType.GET, GRADES_COLL);
  });
}

export function subscribeToAttendance(callback: (attendance: AttendanceRecord[]) => void) {
  return onSnapshot(collection(db, ATTENDANCE_COLL), (snapshot) => {
    const attendance: AttendanceRecord[] = [];
    snapshot.forEach((doc) => {
      attendance.push({ id: doc.id, ...doc.data() } as AttendanceRecord);
    });
    callback(attendance);
  }, (err) => {
    handleFirestoreError(err, OperationType.GET, ATTENDANCE_COLL);
  });
}

// WRITE ACTIONS

export async function addStudent(student: Omit<Student, "id" | "createdAt">) {
  const studentId = `std-${Date.now()}`;
  const newStudent: Student = {
    ...student,
    id: studentId,
    createdAt: new Date().toISOString().split("T")[0]
  };
  try {
    await setDoc(doc(db, STUDENTS_COLL, studentId), newStudent);
    return newStudent;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${STUDENTS_COLL}/${studentId}`);
    throw error;
  }
}

export async function updateStudentStatus(studentId: string, status: "Pending" | "Active") {
  try {
    await updateDoc(doc(db, STUDENTS_COLL, studentId), { admissionStatus: status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${STUDENTS_COLL}/${studentId}`);
    throw error;
  }
}

export async function updateStudentPassword(studentId: string, password: string) {
  try {
    await updateDoc(doc(db, STUDENTS_COLL, studentId), { password });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${STUDENTS_COLL}/${studentId}`);
    throw error;
  }
}

export async function updateStudentBatchTime(studentId: string, batchTime: string) {
  try {
    await updateDoc(doc(db, STUDENTS_COLL, studentId), { batchTime });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${STUDENTS_COLL}/${studentId}`);
    throw error;
  }
}

export async function updateStudentAssignments(
  studentId: string,
  completedAssignments: string[],
  submission?: {
    assignmentId: string;
    title: string;
    submittedAt: string;
    status: "Completed" | "Submitted" | "Pending";
    score?: number;
    totalMarks: number;
    feedback?: string;
  }
) {
  try {
    const studentRef = doc(db, STUDENTS_COLL, studentId);
    const updates: Record<string, any> = { completedAssignments };
    if (submission) {
      const studentSnap = await getDoc(studentRef);
      if (studentSnap.exists()) {
        const student = studentSnap.data() as Student;
        const submissions = student.assignmentSubmissions || [];
        const filtered = submissions.filter((s) => s.assignmentId !== submission.assignmentId);
        updates.assignmentSubmissions = [...filtered, submission];
      }
    }
    await updateDoc(studentRef, updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${STUDENTS_COLL}/${studentId}`);
    throw error;
  }
}

export function calculateStreak(
  currentData: StudyStreakData | undefined,
  activityType: "login" | "qna_interaction" | "quiz" | "manual_checkin" = "login"
): StudyStreakData {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  if (!currentData || !currentData.lastActiveDate) {
    return {
      count: 1,
      lastActiveDate: today,
      longestStreak: 1,
      streakHistory: [today],
      lastActivityType: activityType,
      lastActivityTimestamp: now.toISOString()
    };
  }

  const { lastActiveDate, count = 0, longestStreak = 0, streakHistory = [] } = currentData;

  if (lastActiveDate === today) {
    return {
      ...currentData,
      count: Math.max(1, count),
      longestStreak: Math.max(longestStreak, Math.max(1, count)),
      streakHistory: streakHistory.includes(today) ? streakHistory : [...streakHistory, today],
      lastActivityType: activityType,
      lastActivityTimestamp: now.toISOString()
    };
  }

  const lastD = new Date(lastActiveDate + "T00:00:00");
  const todayD = new Date(today + "T00:00:00");
  const diffDays = Math.round((todayD.getTime() - lastD.getTime()) / (1000 * 60 * 60 * 24));

  let newCount = 1;
  if (diffDays === 1) {
    newCount = count + 1;
  } else {
    newCount = 1;
  }

  const newLongest = Math.max(longestStreak, newCount);
  const updatedHistory = Array.from(new Set([...streakHistory, today])).slice(-30);

  return {
    count: newCount,
    lastActiveDate: today,
    longestStreak: newLongest,
    streakHistory: updatedHistory,
    lastActivityType: activityType,
    lastActivityTimestamp: now.toISOString()
  };
}

export async function recordStudentStudyStreak(
  studentId: string,
  activityType: "login" | "qna_interaction" | "quiz" | "manual_checkin" = "login",
  currentStreakData?: StudyStreakData
): Promise<StudyStreakData> {
  const localKey = `study_streak_${studentId}`;
  let baseData = currentStreakData;

  if (!baseData) {
    try {
      const stored = localStorage.getItem(localKey);
      if (stored) {
        baseData = JSON.parse(stored);
      }
    } catch {
      // ignore
    }
  }

  const updatedStreak = calculateStreak(baseData, activityType);

  try {
    localStorage.setItem(localKey, JSON.stringify(updatedStreak));
  } catch {
    // ignore
  }

  try {
    window.dispatchEvent(
      new CustomEvent("student_study_streak_updated", {
        detail: { studentId, streak: updatedStreak }
      })
    );
  } catch {
    // ignore
  }

  try {
    const studentRef = doc(db, STUDENTS_COLL, studentId);
    await updateDoc(studentRef, { studyStreak: updatedStreak });
  } catch (error) {
    console.warn("Could not sync study streak to Firestore, local state preserved:", error);
  }

  return updatedStreak;
}

export async function addInternalNote(studentId: string, note: string) {
  try {
    const studentRef = doc(db, STUDENTS_COLL, studentId);
    const studentSnap = await getDoc(studentRef);
    if (!studentSnap.exists()) throw new Error("Student not found");
    const student = studentSnap.data() as Student;
    const notes = student.internalNotes || [];
    await updateDoc(studentRef, {
      internalNotes: [...notes, { date: new Date().toISOString().split("T")[0], note }]
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${STUDENTS_COLL}/${studentId}`);
    throw error;
  }
}

export async function checkStudentPaymentOverdue(studentId: string): Promise<boolean> {
  try {
    const studentSnap = await getDoc(doc(db, STUDENTS_COLL, studentId));
    if (!studentSnap.exists()) return false;
    const student = studentSnap.data() as Student;
    const course = COURSES.find(c => c.id === student.enrolledCourseId);
    if (!course) return false;
    return (student.paidAmount || 0) < course.fee;
  } catch(error) {
    handleFirestoreError(error, OperationType.GET, STUDENTS_COLL);
    return false;
  }
}

export async function completeStudentPayment(
  studentId: string, 
  method: string, 
  txnId: string, 
  amount: number,
  notes?: string,
  receiptNo?: string,
  receivedBy?: string,
  status?: string
) {
  try {
    const studentRef = doc(db, STUDENTS_COLL, studentId);
    const studentSnap = await getDoc(studentRef);
    let paymentsList: any[] = [];
    let currentPaid = 0;
    let internalNotesList: { date: string; note: string }[] = [];
    if (studentSnap.exists()) {
      const studentData = studentSnap.data() as Student;
      paymentsList = studentData.payments || [];
      currentPaid = studentData.paidAmount || 0;
      internalNotesList = studentData.internalNotes || [];
    }
    const paymentStatus = status || (method.toLowerCase().includes("cash") ? "Cash Verified" : "SUCCESS");
    const newPayment = {
      txnId,
      method,
      amount,
      date: new Date().toISOString().split("T")[0],
      status: paymentStatus,
      receiptNo: receiptNo || `RCP-${Date.now().toString().slice(-6)}`,
      notes: notes || (method.toLowerCase().includes("cash") ? "Paid in cash at campus desk" : "Online Gateway Payment"),
      receivedBy: receivedBy || (method.toLowerCase().includes("cash") ? "Joypurhat Campus Cash Counter" : "Online Gateway")
    };
    
    // Total updated paid amount
    const updatedTotalPaid = currentPaid > 0 && currentPaid < amount ? amount : currentPaid + amount;

    const newNote = method.toLowerCase().includes("cash")
      ? { date: new Date().toISOString().split("T")[0], note: `Received cash payment of ${amount} BDT (Receipt: ${newPayment.receiptNo}, Txn: ${txnId}) by ${newPayment.receivedBy}` }
      : { date: new Date().toISOString().split("T")[0], note: `Received ${method.toUpperCase()} online payment of ${amount} BDT (Txn: ${txnId})` };

    await updateDoc(studentRef, {
      admissionStatus: "Active",
      paymentMethod: method,
      paymentTxnId: txnId,
      paidAmount: updatedTotalPaid,
      paymentDate: new Date().toISOString().split("T")[0],
      payments: [...paymentsList, newPayment],
      internalNotes: [...internalNotesList, newNote]
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${STUDENTS_COLL}/${studentId}`);
    throw error;
  }
}

export async function addQuizScore(studentId: string, quizId: string, score: number, total: number) {
  try {
    const studentRef = doc(db, STUDENTS_COLL, studentId);
    const studentSnap = await getDoc(studentRef);
    if (!studentSnap.exists()) throw new Error("Student not found");
    const student = studentSnap.data() as Student;
    const scores = student.quizScores || [];
    await updateDoc(studentRef, {
      quizScores: [...scores, { quizId, score, total, date: new Date().toISOString() }]
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${STUDENTS_COLL}/${studentId}`);
    throw error;
  }
}

export async function addClassSchedule(schedule: Omit<ClassSchedule, "id">) {
  const id = `sched-${Date.now()}`;
  try {
    await setDoc(doc(db, SCHEDULES_COLL, id), { ...schedule, id });
    notifyCourseSchedulePublished(schedule.courseId, schedule.topic, schedule.date, schedule.time, schedule.meetingLink).catch(err => console.error(err));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${SCHEDULES_COLL}/${id}`);
    throw error;
  }
}

export async function updateClassScheduleStatus(scheduleId: string, status: "Upcoming" | "Live" | "Completed") {
  try {
    await updateDoc(doc(db, SCHEDULES_COLL, scheduleId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${SCHEDULES_COLL}/${scheduleId}`);
    throw error;
  }
}

export async function recordAttendance(courseId: string, date: string, presentStudents: string[]) {
  const id = `${courseId}_${date}`;
  const record: AttendanceRecord = {
    id,
    courseId,
    date,
    presentStudents
  };
  try {
    await setDoc(doc(db, ATTENDANCE_COLL, id), record);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${ATTENDANCE_COLL}/${id}`);
    throw error;
  }
}

export async function addStudentGrade(grade: Omit<GradeRecord, "id" | "date">) {
  const id = `grade-${Date.now()}`;
  const newGrade: GradeRecord = {
    ...grade,
    id,
    date: new Date().toISOString().split("T")[0]
  };
  try {
    await setDoc(doc(db, GRADES_COLL, id), newGrade);
    notifyStudentGradeUpdate(grade.studentId, grade.chapterTitle, grade.score, grade.remarks).catch(err => console.error(err));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${GRADES_COLL}/${id}`);
    throw error;
  }
}

// FAREWELL MEMORIES SERVICES
export function subscribeToFarewellMessages(callback: (messages: FarewellMessage[]) => void) {
  const q = query(collection(db, FAREWELL_COLL), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const messages: FarewellMessage[] = [];
    snapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() } as FarewellMessage);
    });
    callback(messages);
  }, (err) => {
    handleFirestoreError(err, OperationType.GET, FAREWELL_COLL);
  });
}

export async function addFarewellMessage(message: Omit<FarewellMessage, "id" | "createdAt">) {
  const id = `msg-${Date.now()}`;
  const newMessage: FarewellMessage = {
    ...message,
    id,
    createdAt: new Date().toISOString()
  };
  try {
    await setDoc(doc(db, FAREWELL_COLL, id), newMessage);
    return newMessage;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${FAREWELL_COLL}/${id}`);
    throw error;
  }
}

// BOARD ACHIEVERS SERVICES
export function subscribeToBoardAchievers(callback: (achievers: BoardAchiever[]) => void) {
  const q = query(collection(db, BOARD_ACHIEVERS_COLL), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const achievers: BoardAchiever[] = [];
    snapshot.forEach((doc) => {
      achievers.push({ id: doc.id, ...doc.data() } as BoardAchiever);
    });
    callback(achievers);
  }, (err) => {
    handleFirestoreError(err, OperationType.GET, BOARD_ACHIEVERS_COLL);
  });
}

export async function addBoardAchiever(achiever: Omit<BoardAchiever, "id" | "createdAt">) {
  const id = `ach-${Date.now()}`;
  const newAchiever: BoardAchiever = {
    ...achiever,
    id,
    createdAt: new Date().toISOString()
  };
  try {
    await setDoc(doc(db, BOARD_ACHIEVERS_COLL, id), newAchiever);
    return newAchiever;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${BOARD_ACHIEVERS_COLL}/${id}`);
    throw error;
  }
}

// HSC ICT CHAPTER QUESTIONS CORE SERVICES
export function subscribeToIctQuestions(callback: (questions: IctQuestion[]) => void) {
  const q = query(collection(db, "ict_questions"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const questions: IctQuestion[] = [];
    snapshot.forEach((doc) => {
      questions.push({ id: doc.id, ...doc.data() } as IctQuestion);
    });
    callback(questions);
  }, (err) => {
    handleFirestoreError(err, OperationType.GET, "ict_questions");
  });
}

export async function addIctQuestion(question: Omit<IctQuestion, "id" | "createdAt">) {
  const id = `qst-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const newQuestion: IctQuestion = {
    ...question,
    id,
    createdAt: new Date().toISOString()
  };
  try {
    await setDoc(doc(db, "ict_questions", id), newQuestion);
    return newQuestion;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `ict_questions/${id}`);
    throw error;
  }
}

export async function deleteIctQuestion(questionId: string) {
  try {
    // In Web Firestore SDK, deleting a document can be done using deleteDoc
    // Wait, let's see if deleteDoc is imported. Let's make sure we import deleteDoc!
    // Wait, let's check imports at the top of firestoreService.ts to see what we need.
    const { deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(db, "ict_questions", questionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `ict_questions/${questionId}`);
    throw error;
  }
}

export async function addQnaFeedback(feedback: Omit<QnaFeedback, "id" | "createdAt">) {
  const id = `fdb-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const newFeedback: QnaFeedback = {
    ...feedback,
    id,
    createdAt: new Date().toISOString()
  };
  try {
    await setDoc(doc(db, "qna_feedback", id), newFeedback);
    return newFeedback;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `qna_feedback/${id}`);
    throw error;
  }
}

// VIDEO ANALYSIS SERVICES
export function subscribeToVideoAnalyses(callback: (analyses: VideoAnalysis[]) => void) {
  const q = query(collection(db, "video_analyses"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const analyses: VideoAnalysis[] = [];
    snapshot.forEach((doc) => {
      analyses.push({ id: doc.id, ...doc.data() } as VideoAnalysis);
    });
    callback(analyses);
  }, (err) => {
    handleFirestoreError(err, OperationType.GET, "video_analyses");
  });
}

export async function addVideoAnalysis(analysis: Omit<VideoAnalysis, "id" | "createdAt">) {
  const id = `vid-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const newAnalysis: VideoAnalysis = {
    ...analysis,
    id,
    createdAt: new Date().toISOString()
  };
  try {
    await setDoc(doc(db, "video_analyses", id), newAnalysis);
    return newAnalysis;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `video_analyses/${id}`);
    throw error;
  }
}

export async function deleteVideoAnalysis(analysisId: string) {
  try {
    const { deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(db, "video_analyses", analysisId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `video_analyses/${analysisId}`);
    throw error;
  }
}

// LEADERBOARD SERVICES
const LEADERBOARD_COLL = "leaderboard";

export function subscribeToLeaderboard(callback: (entries: LeaderboardEntry[]) => void) {
  const q = query(collection(db, LEADERBOARD_COLL), orderBy("questionsAnswered", "desc"));
  return onSnapshot(q, (snapshot) => {
    const entries: LeaderboardEntry[] = [];
    snapshot.forEach((doc) => {
      entries.push({ studentId: doc.id, ...doc.data() } as LeaderboardEntry);
    });
    callback(entries);
  }, (err) => {
    handleFirestoreError(err, OperationType.GET, LEADERBOARD_COLL);
  });
}

export async function upsertLeaderboardEntry(entry: Omit<LeaderboardEntry, "lastUpdated">) {
  const docRef = doc(db, LEADERBOARD_COLL, entry.studentId);
  const data: LeaderboardEntry = {
    ...entry,
    lastUpdated: new Date().toISOString()
  };
  try {
    await setDoc(docRef, data, { merge: true });
    return data;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${LEADERBOARD_COLL}/${entry.studentId}`);
    throw error;
  }
}



