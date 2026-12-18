import React, { useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Award,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  History,
  Info,
  Landmark,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";

interface BoardResultCheckAndEstimatorProps {
  language?: "en" | "bn";
}

interface EducationBoardOption {
  id: string;
  nameEn: string;
  nameBn: string;
  smsCode: string;
  officialUrl: string;
}

const BANGLADESH_BOARDS: EducationBoardOption[] = [
  { id: "dhaka", nameEn: "Dhaka Board", nameBn: "ঢাকা বোর্ড", smsCode: "DHA", officialUrl: "https://dhakaeducationboard.gov.bd" },
  { id: "rajshahi", nameEn: "Rajshahi Board", nameBn: "রাজশাহী বোর্ড", smsCode: "RAJ", officialUrl: "https://rajshahieducationboard.gov.bd" },
  { id: "cumilla", nameEn: "Cumilla Board", nameBn: "কুমিল্লা বোর্ড", smsCode: "COM", officialUrl: "https://comillaboard.portal.gov.bd" },
  { id: "jashore", nameEn: "Jashore Board", nameBn: "যশোর বোর্ড", smsCode: "JES", officialUrl: "https://www.jashoreboard.gov.bd" },
  { id: "chattogram", nameEn: "Chattogram Board", nameBn: "চট্টগ্রাম বোর্ড", smsCode: "CHI", officialUrl: "https://bise-ctg.gov.bd" },
  { id: "barishal", nameEn: "Barishal Board", nameBn: "বরিশাল বোর্ড", smsCode: "BAR", officialUrl: "https://barisalboard.portal.gov.bd" },
  { id: "sylhet", nameEn: "Sylhet Board", nameBn: "সিলেট বোর্ড", smsCode: "SYL", officialUrl: "https://sylhetboard.gov.bd" },
  { id: "dinajpur", nameEn: "Dinajpur Board", nameBn: "দিনাজপুর বোর্ড", smsCode: "DIN", officialUrl: "https://dinajpuroboard.portal.gov.bd" },
  { id: "mymensingh", nameEn: "Mymensingh Board", nameBn: "ময়মনসিংহ বোর্ড", smsCode: "MYM", officialUrl: "https://mymensingheducationboard.gov.bd" },
  { id: "madrasah", nameEn: "Madrasah Board (BMEB)", nameBn: "মাদ্রাসা বোর্ড", smsCode: "MAD", officialUrl: "https://bmeb.gov.bd" },
  { id: "technical", nameEn: "Technical Board (BTEB)", nameBn: "কারিগরি বোর্ড", smsCode: "TEC", officialUrl: "https://bteb.gov.bd" },
];

const EXAM_OPTIONS = [
  { id: "hsc", labelEn: "HSC / Alim / Equivalent", labelBn: "এইচএসসি / আলিম / সমমান", smsPrefix: "HSC" },
  { id: "ssc", labelEn: "SSC / Dakhil / Equivalent", labelBn: "এসএসসি / দাখিল / সমমান", smsPrefix: "SSC" },
  { id: "hsc_voc", labelEn: "HSC (BM / Vocational)", labelBn: "এইচএসসি (বিএম / ভোকেশনাল)", smsPrefix: "HSC" },
  { id: "ssc_voc", labelEn: "SSC (Vocational)", labelBn: "এসএসসি (ভোকেশনাল)", smsPrefix: "SSC" },
  { id: "diploma", labelEn: "Diploma in Engineering (BTEB)", labelBn: "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং", smsPrefix: "TEC" },
];

const PASSING_YEARS = ["2027", "2026", "2025", "2024", "2023", "2022", "2021", "2020"];

interface SavedCheckIn {
  id: string;
  studentName: string;
  examLabel: string;
  year: string;
  boardId: string;
  boardName: string;
  smsCode: string;
  rollNo: string;
  regNo: string;
  smsCommand: string;
  checkedAt: string;
}

type HscGroup = "science" | "business" | "humanities";
type EntryMode = "out-of-100" | "two-papers";

interface HscSubjectRow {
  id: string;
  name: string;
  code: string;
  hasTwoPapers: boolean;
  isOptional: boolean;
  marks100: number;
  paper1: number;
  paper2: number;
}

const GROUP_DEFAULT_SUBJECTS: Record<HscGroup, HscSubjectRow[]> = {
  science: [
    { id: "bangla", name: "Bangla", code: "101-102", hasTwoPapers: true, isOptional: false, marks100: 82, paper1: 80, paper2: 84 },
    { id: "english", name: "English", code: "107-108", hasTwoPapers: true, isOptional: false, marks100: 80, paper1: 79, paper2: 81 },
    { id: "ict", name: "ICT (Information & Comm. Tech)", code: "275", hasTwoPapers: false, isOptional: false, marks100: 92, paper1: 92, paper2: 0 },
    { id: "grp1", name: "Physics", code: "174-175", hasTwoPapers: true, isOptional: false, marks100: 84, paper1: 83, paper2: 85 },
    { id: "grp2", name: "Chemistry", code: "176-177", hasTwoPapers: true, isOptional: false, marks100: 81, paper1: 80, paper2: 82 },
    { id: "grp3", name: "Higher Mathematics", code: "265-266", hasTwoPapers: true, isOptional: false, marks100: 86, paper1: 85, paper2: 87 },
    { id: "opt4", name: "Biology (4th Subject)", code: "178-179", hasTwoPapers: true, isOptional: true, marks100: 85, paper1: 84, paper2: 86 },
  ],
  business: [
    { id: "bangla", name: "Bangla", code: "101-102", hasTwoPapers: true, isOptional: false, marks100: 78, paper1: 76, paper2: 80 },
    { id: "english", name: "English", code: "107-108", hasTwoPapers: true, isOptional: false, marks100: 76, paper1: 75, paper2: 77 },
    { id: "ict", name: "ICT (Information & Comm. Tech)", code: "275", hasTwoPapers: false, isOptional: false, marks100: 90, paper1: 90, paper2: 0 },
    { id: "grp1", name: "Accounting", code: "253-254", hasTwoPapers: true, isOptional: false, marks100: 84, paper1: 82, paper2: 86 },
    { id: "grp2", name: "Business Org. & Management", code: "277-278", hasTwoPapers: true, isOptional: false, marks100: 81, paper1: 80, paper2: 82 },
    { id: "grp3", name: "Finance, Banking & Insurance", code: "292-293", hasTwoPapers: true, isOptional: false, marks100: 79, paper1: 78, paper2: 80 },
    { id: "opt4", name: "Production Mgmt & Marketing (4th)", code: "286-287", hasTwoPapers: true, isOptional: true, marks100: 83, paper1: 82, paper2: 84 },
  ],
  humanities: [
    { id: "bangla", name: "Bangla", code: "101-102", hasTwoPapers: true, isOptional: false, marks100: 76, paper1: 75, paper2: 77 },
    { id: "english", name: "English", code: "107-108", hasTwoPapers: true, isOptional: false, marks100: 72, paper1: 70, paper2: 74 },
    { id: "ict", name: "ICT (Information & Comm. Tech)", code: "275", hasTwoPapers: false, isOptional: false, marks100: 88, paper1: 88, paper2: 0 },
    { id: "grp1", name: "Economics", code: "109-110", hasTwoPapers: true, isOptional: false, marks100: 79, paper1: 78, paper2: 80 },
    { id: "grp2", name: "Civics & Good Governance", code: "269-270", hasTwoPapers: true, isOptional: false, marks100: 81, paper1: 80, paper2: 82 },
    { id: "grp3", name: "Islamic History & Culture", code: "267-268", hasTwoPapers: true, isOptional: false, marks100: 77, paper1: 76, paper2: 78 },
    { id: "opt4", name: "Geography / Social Work (4th)", code: "125-126", hasTwoPapers: true, isOptional: true, marks100: 84, paper1: 83, paper2: 85 },
  ],
};

function getNctbGradeInfo(mark: number): { letter: string; gp: number } {
  const m = Math.round(mark);
  if (m >= 80) return { letter: "A+", gp: 5.0 };
  if (m >= 70) return { letter: "A", gp: 4.0 };
  if (m >= 60) return { letter: "A-", gp: 3.5 };
  if (m >= 50) return { letter: "B", gp: 3.0 };
  if (m >= 40) return { letter: "C", gp: 2.0 };
  if (m >= 33) return { letter: "D", gp: 1.0 };
  return { letter: "F", gp: 0.0 };
}

function getLetterFromGpa(gpa: number, passed: boolean): string {
  if (!passed || gpa < 1.0) return "F";
  if (gpa >= 5.0) return "A+";
  if (gpa >= 4.0) return "A";
  if (gpa >= 3.5) return "A-";
  if (gpa >= 3.0) return "B";
  if (gpa >= 2.0) return "C";
  return "D";
}

const CHECKIN_STORAGE_KEY = "sazzad_ict_board_checkins_v1";

export default function BoardResultCheckAndEstimator({
  language = "en",
}: BoardResultCheckAndEstimatorProps) {
  const [subTab, setSubTab] = useState<"board-checkin" | "probable-gpa">("board-checkin");

  // ================= TAB 1: SSC & HSC BOARD FINAL RESULT CHECK-IN =================
  const [examId, setExamId] = useState<string>("hsc");
  const [year, setYear] = useState<string>("2026");
  const [boardId, setBoardId] = useState<string>("rajshahi");
  const [rollNo, setRollNo] = useState<string>("");
  const [regNo, setRegNo] = useState<string>("");
  const [studentName, setStudentName] = useState<string>("");
  const [checkInError, setCheckInError] = useState<string>("");
  const [copiedSms, setCopiedSms] = useState<boolean>(false);
  const [activeSlip, setActiveSlip] = useState<SavedCheckIn | null>(null);
  const [savedCheckIns, setSavedCheckIns] = useState<SavedCheckIn[]>(() => {
    try {
      const raw = localStorage.getItem(CHECKIN_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedCheckIn[]) : [];
    } catch {
      return [];
    }
  });

  const selectedBoard = useMemo(
    () => BANGLADESH_BOARDS.find((b) => b.id === boardId) || BANGLADESH_BOARDS[1],
    [boardId]
  );

  const selectedExam = useMemo(
    () => EXAM_OPTIONS.find((e) => e.id === examId) || EXAM_OPTIONS[0],
    [examId]
  );

  const liveSmsCommand = useMemo(() => {
    const cleanRoll = rollNo.trim() || "<ROLL_NO>";
    const smsPrefix = examId === "diploma" ? "TEC" : selectedExam.smsPrefix;
    const smsBoard = examId === "hsc_voc" || examId === "ssc_voc" || examId === "diploma" ? "TEC" : selectedBoard.smsCode;
    return `${smsPrefix} ${smsBoard} ${cleanRoll} ${year}`;
  }, [examId, selectedExam, selectedBoard, rollNo, year]);

  const handleCopySms = async () => {
    try {
      await navigator.clipboard.writeText(liveSmsCommand);
      setCopiedSms(true);
      setTimeout(() => setCopiedSms(false), 2000);
    } catch {
      setCopiedSms(false);
    }
  };

  const handleCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedRoll = rollNo.trim();
    if (!cleanedRoll || !/^\d{5,10}$/.test(cleanedRoll)) {
      setCheckInError(
        language === "bn"
          ? "সঠিক বোর্ড রোল নম্বর লিখুন (৫ থেকে ১০ অঙ্কের সংখ্যা)।"
          : "Please enter a valid Board Roll Number (5 to 10 digits)."
      );
      return;
    }

    setCheckInError("");
    const slip: SavedCheckIn = {
      id: `${Date.now()}`,
      studentName: studentName.trim() || "Board Examinee",
      examLabel: language === "bn" ? selectedExam.labelBn : selectedExam.labelEn,
      year,
      boardId: selectedBoard.id,
      boardName: language === "bn" ? selectedBoard.nameBn : selectedBoard.nameEn,
      smsCode: selectedBoard.smsCode,
      rollNo: cleanedRoll,
      regNo: regNo.trim() || "Optional / Not Provided",
      smsCommand: liveSmsCommand,
      checkedAt: new Date().toLocaleString(),
    };

    setActiveSlip(slip);
    const updated = [slip, ...savedCheckIns.filter((c) => !(c.rollNo === slip.rollNo && c.year === slip.year && c.boardId === slip.boardId))].slice(0, 6);
    setSavedCheckIns(updated);
    try {
      localStorage.setItem(CHECKIN_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleDeleteCheckIn = (id: string) => {
    const updated = savedCheckIns.filter((item) => item.id !== id);
    setSavedCheckIns(updated);
    if (activeSlip?.id === id) setActiveSlip(null);
    try {
      localStorage.setItem(CHECKIN_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleDownloadCheckInPdf = (slip: SavedCheckIn) => {
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 34, "F");
    doc.setTextColor(34, 211, 238);
    doc.setFontSize(17);
    doc.text("Sazzad ICT Learning HUB", 14, 15);
    doc.setTextColor(226, 232, 240);
    doc.setFontSize(10);
    doc.text("SSC / HSC Official Board Result Check-In Slip", 14, 24);

    autoTable(doc, {
      startY: 42,
      head: [["Check-In Field", "Verified Entry"]],
      body: [
        ["Candidate Name", slip.studentName],
        ["Examination", slip.examLabel],
        ["Passing Year", slip.year],
        ["Education Board", `${slip.boardName} (${slip.smsCode})`],
        ["Roll Number", slip.rollNo],
        ["Registration Number", slip.regNo],
        ["16222 SMS Format", slip.smsCommand],
        ["Official Result Portal 1", "https://www.educationboardresults.gov.bd"],
        ["Official Result Portal 2", "https://eboardresults.com/v2/home"],
        ["Check-In Logged At", slip.checkedAt],
      ],
      styles: { fontSize: 10, cellPadding: 4 },
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
    });

    const finalY =
      (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 150;
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    doc.text(
      "Note: Send the SMS text above to 16222 via Teletalk or open either official portal URL to verify board marks.",
      14,
      finalY + 12
    );
    doc.save(`Board_Result_CheckIn_${slip.rollNo}_${slip.year}.pdf`);
  };

  // ================= TAB 2: HSC PROBABLE RESULT & GPA CALCULATOR =================
  const [hscStudentName, setHscStudentName] = useState<string>("");
  const [hscRollOrBatch, setHscRollOrBatch] = useState<string>("");
  const [hscGroup, setHscGroup] = useState<HscGroup>("science");
  const [entryMode, setEntryMode] = useState<EntryMode>("out-of-100");
  const [subjects, setSubjects] = useState<HscSubjectRow[]>(() =>
    GROUP_DEFAULT_SUBJECTS.science.map((s) => ({ ...s }))
  );

  const handleGroupChange = (group: HscGroup) => {
    setHscGroup(group);
    setSubjects(GROUP_DEFAULT_SUBJECTS[group].map((s) => ({ ...s })));
  };

  const clampMark = (val: string, max: number = 100): number => {
    const parsed = Number(val);
    if (Number.isNaN(parsed)) return 0;
    return Math.max(0, Math.min(max, Math.round(parsed)));
  };

  const handleSubjectMarkChange = (
    id: string,
    field: "marks100" | "paper1" | "paper2" | "name",
    value: string
  ) => {
    setSubjects((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        if (field === "name") {
          return { ...row, name: value };
        }
        const num = clampMark(value, 100);
        if (field === "marks100") {
          return {
            ...row,
            marks100: num,
            paper1: num,
            paper2: row.hasTwoPapers ? num : 0,
          };
        }
        const nextP1 = field === "paper1" ? num : row.paper1;
        const nextP2 = field === "paper2" ? num : row.paper2;
        const avg100 = row.hasTwoPapers ? Math.round((nextP1 + nextP2) / 2) : nextP1;
        return {
          ...row,
          paper1: nextP1,
          paper2: nextP2,
          marks100: avg100,
        };
      })
    );
  };

  const applyPreset = (preset: "golden" | "bonus-five" | "reset") => {
    setSubjects((prev) =>
      prev.map((row) => {
        if (preset === "reset") {
          return { ...row, marks100: 0, paper1: 0, paper2: 0 };
        }
        if (preset === "golden") {
          const m = row.id === "ict" ? 94 : 85;
          return { ...row, marks100: m, paper1: m, paper2: row.hasTwoPapers ? m : 0 };
        }
        // "bonus-five": 5 A+ (5.0) + 1 A (4.0) boosted to 5.00 using 4th subject A+ (5.0 -> +3 bonus -> 32/6 capped 5.00)
        if (row.isOptional) {
          return { ...row, marks100: 86, paper1: 86, paper2: row.hasTwoPapers ? 86 : 0 };
        }
        const m = row.id === "english" ? 74 : row.id === "ict" ? 91 : 82;
        return { ...row, marks100: m, paper1: m, paper2: row.hasTwoPapers ? m : 0 };
      })
    );
  };

  const evaluation = useMemo(() => {
    const rows = subjects.map((sub) => {
      const effectiveMark =
        entryMode === "two-papers" && sub.hasTwoPapers
          ? Math.round((sub.paper1 + sub.paper2) / 2)
          : entryMode === "two-papers" && !sub.hasTwoPapers
          ? sub.paper1
          : sub.marks100;

      const totalPaperMarks =
        entryMode === "two-papers"
          ? sub.hasTwoPapers
            ? sub.paper1 + sub.paper2
            : sub.paper1
          : sub.hasTwoPapers
          ? sub.marks100 * 2
          : sub.marks100;

      const maxPaperMarks = sub.hasTwoPapers ? 200 : 100;
      const gradeInfo = getNctbGradeInfo(effectiveMark);
      return {
        ...sub,
        effectiveMark,
        totalPaperMarks,
        maxPaperMarks,
        letter: gradeInfo.letter,
        gp: gradeInfo.gp,
      };
    });

    const compulsoryRows = rows.filter((r) => !r.isOptional);
    const optionalRow = rows.find((r) => r.isOptional);

    const failedCompulsory = compulsoryRows.filter((r) => r.gp === 0);
    const passedAllCompulsory = failedCompulsory.length === 0;

    const sumCompulsoryGp = compulsoryRows.reduce((acc, r) => acc + r.gp, 0);
    const optionalBonus = optionalRow ? Math.max(0, optionalRow.gp - 2.0) : 0;

    const gpaWithoutFourth = passedAllCompulsory
      ? Number((sumCompulsoryGp / 6).toFixed(2))
      : 0.0;

    const probableGpa = passedAllCompulsory
      ? Number(Math.min(5.0, (sumCompulsoryGp + optionalBonus) / 6).toFixed(2))
      : 0.0;

    const overallLetter = getLetterFromGpa(probableGpa, passedAllCompulsory);
    const isGoldenAPlus =
      passedAllCompulsory &&
      compulsoryRows.every((r) => r.effectiveMark >= 80) &&
      (!optionalRow || optionalRow.effectiveMark >= 80);

    const totalAchievedMarks = rows.reduce((acc, r) => acc + r.totalPaperMarks, 0);
    const totalPossibleMarks = rows.reduce((acc, r) => acc + r.maxPaperMarks, 0);
    const totalAverageSum700 = rows.reduce((acc, r) => acc + r.effectiveMark, 0);

    return {
      rows,
      failedCompulsory,
      passedAllCompulsory,
      optionalBonus,
      gpaWithoutFourth,
      probableGpa,
      overallLetter,
      isGoldenAPlus,
      totalAchievedMarks,
      totalPossibleMarks,
      totalAverageSum700,
    };
  }, [subjects, entryMode]);

  const handleDownloadProbableMarksheetPdf = () => {
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 36, "F");
    doc.setTextColor(34, 211, 238);
    doc.setFontSize(17);
    doc.text("Sazzad ICT Learning HUB", 14, 15);
    doc.setTextColor(226, 232, 240);
    doc.setFontSize(10);
    doc.text("HSC Probable Result & NCTB GPA Estimation Marksheet", 14, 24);
    doc.text(
      `Student: ${hscStudentName.trim() || "HSC Examinee"}   |   Roll/Batch: ${hscRollOrBatch.trim() || "N/A"}   |   Group: ${hscGroup.toUpperCase()}`,
      14,
      31
    );

    autoTable(doc, {
      startY: 42,
      head: [["Code", "Subject Name", "Marks (%)", "Total Marks", "Grade", "Grade Point"]],
      body: evaluation.rows.map((r) => [
        r.code,
        r.name,
        `${r.effectiveMark} / 100`,
        `${r.totalPaperMarks} / ${r.maxPaperMarks}`,
        r.letter,
        r.gp.toFixed(2),
      ]),
      styles: { fontSize: 9.5, cellPadding: 3.5 },
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
    });

    const finalY =
      (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 130;

    autoTable(doc, {
      startY: finalY + 8,
      head: [["Summary Metric", "Calculated Result"]],
      body: [
        [
          "Overall Status",
          evaluation.passedAllCompulsory
            ? evaluation.isGoldenAPlus
              ? "PASSED — GOLDEN A+"
              : "PASSED"
            : `FAILED (${evaluation.failedCompulsory.map((f) => f.name).join(", ")})`,
        ],
        ["Probable HSC GPA (With 4th Subject Bonus)", `${evaluation.probableGpa.toFixed(2)} / 5.00 (${evaluation.overallLetter})`],
        ["GPA Without 4th Subject", `${evaluation.gpaWithoutFourth.toFixed(2)} / 5.00`],
        ["4th Subject Bonus Points Applied", `+${evaluation.optionalBonus.toFixed(2)}`],
        ["Total Estimated Marks (1300 Scale)", `${evaluation.totalAchievedMarks} / ${evaluation.totalPossibleMarks}`],
      ],
      styles: { fontSize: 10, cellPadding: 3.5 },
      headStyles: { fillColor: [16, 185, 129], textColor: [15, 23, 42] },
    });

    doc.save(`HSC_Probable_Result_${(hscStudentName.trim() || "Student").replace(/\s+/g, "_")}.pdf`);
  };

  return (
    <section
      id="board-result-checkin-estimator"
      className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
    >
      {/* Section Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-cyan-400">
              <Landmark className="h-4 w-4 text-cyan-400" />
              {language === "bn"
                ? "এসএসসি ও এইচএসসি বোর্ড ফলাফল চেক-ইন এবং জিপিএ ক্যালকুলেটর"
                : "SSC & HSC Board Final Result Check-In & Probable GPA Estimator"}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              {language === "bn" ? (
                <>
                  বোর্ড ফলাফল চেক-ইন ও{" "}
                  <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                    এইচএসসি সম্ভাব্য রেজাল্ট ক্যালকুলেটর
                  </span>
                </>
              ) : (
                <>
                  Official Board Result Check-In &amp;{" "}
                  <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                    HSC Probable GPA Calculator
                  </span>
                </>
              )}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {language === "bn"
                ? "সবগুলো বাংলাদেশ শিক্ষা বোর্ডের এসএসসি ও এইচএসসি ফাইনাল রেজাল্টের ১৬২২২ এসএমএস এবং অফিসিয়াল ওয়েবসাইট চেক-ইন করুন অথবা প্রতিটি বিষয়ের নম্বর বসিয়ে এনসিটিবি নিয়ম অনুযায়ী আপনার সম্ভাব্য জিপিএ হিসেব করুন।"
                : "Verify SSC & HSC final board results via official 16222 SMS and government portals across all 11 Bangladesh boards, or calculate an HSC student's probable GPA from subject marks with authentic 4th-subject bonus rules."}
            </p>
          </div>

          {/* Segmented Tab Switcher */}
          <div className="flex flex-col sm:flex-row gap-2 bg-slate-950/90 p-1.5 rounded-2xl border border-slate-800 shrink-0 self-start lg:self-center">
            <button
              type="button"
              id="tab-board-checkin"
              onClick={() => setSubTab("board-checkin")}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                subTab === "board-checkin"
                  ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20"
                  : "text-slate-300 hover:text-white hover:bg-slate-900"
              }`}
            >
              <Search className="h-4 w-4 shrink-0" />
              {language === "bn" ? "বোর্ড রেজাল্ট চেক-ইন" : "Board Result Check-In"}
            </button>
            <button
              type="button"
              id="tab-probable-gpa"
              onClick={() => setSubTab("probable-gpa")}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                subTab === "probable-gpa"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                  : "text-slate-300 hover:text-white hover:bg-slate-900"
              }`}
            >
              <Calculator className="h-4 w-4 shrink-0" />
              {language === "bn" ? "HSC সম্ভাব্য জিপিএ ক্যালকুলেটর" : "HSC Probable GPA Estimator"}
            </button>
          </div>
        </div>
      </div>

      {/* PANEL 1: SSC & HSC BOARD FINAL RESULT CHECK-IN */}
      {subTab === "board-checkin" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form */}
          <form
            onSubmit={handleCheckInSubmit}
            className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  {language === "bn"
                    ? "SSC / HSC বোর্ড রেজাল্ট চেক-ইন ফর্ম"
                    : "SSC / HSC Board Result Lookup"}
                </h2>
                <p className="text-xs text-slate-400">
                  {language === "bn"
                    ? "পরীক্ষা, বছর, শিক্ষা বোর্ড ও রোল নম্বর দিয়ে অফিসিয়াল চেক-ইন স্লিপ তৈরি করুন"
                    : "Select exam, year, board & enter your roll number to generate instant check-in access."}
                </p>
              </div>
              <GraduationCap className="h-6 w-6 text-cyan-400 shrink-0" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  {language === "bn" ? "পরীক্ষার নাম" : "Examination"}
                </label>
                <select
                  value={examId}
                  onChange={(e) => setExamId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  {EXAM_OPTIONS.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {language === "bn" ? ex.labelBn : ex.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  {language === "bn" ? "পাসের বছর" : "Passing Year"}
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  {PASSING_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                {language === "bn" ? "শিক্ষা বোর্ড" : "Education Board"}
              </label>
              <select
                value={boardId}
                onChange={(e) => setBoardId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                {BANGLADESH_BOARDS.map((board) => (
                  <option key={board.id} value={board.id}>
                    {language === "bn" ? board.nameBn : board.nameEn} ({board.smsCode})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  {language === "bn" ? "বোর্ড রোল নম্বর *" : "Board Roll Number *"}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 124578"
                  value={rollNo}
                  onChange={(e) => {
                    setRollNo(e.target.value.replace(/[^\d]/g, ""));
                    if (checkInError) setCheckInError("");
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  {language === "bn" ? "রেজিস্ট্রেশন নম্বর (ঐচ্ছিক)" : "Registration No. (Optional)"}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 1910234567"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value.replace(/[^\d]/g, ""))}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                {language === "bn" ? "শিক্ষার্থীর নাম (ঐচ্ছিক)" : "Student Name (Optional for Slip/PDF)"}
              </label>
              <input
                type="text"
                placeholder="e.g. Samiur Rahman"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {checkInError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 font-semibold flex items-center gap-2">
                <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                {checkInError}
              </div>
            )}

            {/* Live 16222 SMS Preview */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  {language === "bn" ? "১৬২২২ এসএমএস ফরম্যাট" : "Official 16222 SMS Format"}
                </div>
                <div className="font-mono text-base font-black text-white mt-0.5 tracking-wide">
                  {liveSmsCommand}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopySms}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                {copiedSms ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Copy SMS</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="submit"
              id="submit-board-checkin-btn"
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileCheck2 className="h-4 w-4" />
              {language === "bn"
                ? "বোর্ড রেজাল্ট চেক-ইন তৈরি করুন"
                : "Generate Official Result Check-In"}
            </button>
          </form>

          {/* Right Official Portals & Active Check-In Slip */}
          <div className="lg:col-span-6 space-y-6">
            {/* Active Check-In Verification Slip */}
            {activeSlip ? (
              <div className="bg-slate-900/95 border border-emerald-500/40 rounded-3xl p-6 space-y-5 shadow-2xl">
                <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Check-In Ready &amp; Logged
                    </div>
                    <h3 className="text-xl font-black text-white">
                      {activeSlip.studentName}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {activeSlip.examLabel} · {activeSlip.year} · {activeSlip.boardName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadCheckInPdf(activeSlip)}
                    className="px-3.5 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Slip PDF
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block">Roll Number</span>
                    <span className="text-base font-mono font-black text-cyan-400">
                      {activeSlip.rollNo}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block">Registration No.</span>
                    <span className="text-sm font-mono font-bold text-white">
                      {activeSlip.regNo}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Open Official Result Servers Directly
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href="http://www.educationboardresults.gov.bd"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-between transition"
                    >
                      <span>educationboardresults.gov.bd</span>
                      <ExternalLink className="h-4 w-4 shrink-0" />
                    </a>
                    <a
                      href="https://eboardresults.com/v2/home"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl text-xs font-black flex items-center justify-between transition"
                    >
                      <span>eboardresults (Full Marksheet)</span>
                      <ExternalLink className="h-4 w-4 shrink-0" />
                    </a>
                  </div>
                  <a
                    href={selectedBoard.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full p-3 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-between transition"
                  >
                    <span>
                      Visit {selectedBoard.nameEn} Official Website ({selectedBoard.smsCode})
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  </a>
                </div>

                <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    Want to calculate probable HSC GPA before/after checking marks?
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubTab("probable-gpa")}
                    className="text-xs font-extrabold text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
                  >
                    Open Probable GPA Calculator &rarr;
                  </button>
                </div>
              </div>
            ) : (
              /* Default Quick Official Links Card */
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-5">
                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold text-white">
                    {language === "bn"
                      ? "অফিসিয়াল বোর্ড ফলাফল পোর্টালসমূহ"
                      : "Direct Official Bangladesh Result Servers"}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {language === "bn"
                      ? "রোল নম্বর সাবমিট করে আপনার কাস্টম চেক-ইন স্লিপ তৈরি করুন অথবা নিচের অফিসিয়াল সরকারি সার্ভার থেকে সরাসরি ফলাফল দেখুন।"
                      : "Submit your Roll Number on the left to log your check-in slip, or open the official Bangladesh Education Board result portals below."}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <a
                    href="http://www.educationboardresults.gov.bd"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 rounded-2xl flex items-center justify-between transition group"
                  >
                    <div>
                      <div className="text-sm font-bold text-white group-hover:text-cyan-400 transition">
                        Ministry Web Result Portal (educationboardresults.gov.bd)
                      </div>
                      <div className="text-xs text-slate-400">
                        All General, Madrasah &amp; Technical SSC/HSC Results
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-cyan-400 shrink-0" />
                  </a>

                  <a
                    href="https://eboardresults.com/v2/home"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 rounded-2xl flex items-center justify-between transition group"
                  >
                    <div>
                      <div className="text-sm font-bold text-white group-hover:text-indigo-400 transition">
                        eboardresults.com (Detailed Marksheet Server)
                      </div>
                      <div className="text-xs text-slate-400">
                        Individual subject-wise marksheet &amp; institution-wise result archive
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-indigo-400 shrink-0" />
                  </a>

                  <a
                    href={selectedBoard.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 rounded-2xl flex items-center justify-between transition group"
                  >
                    <div>
                      <div className="text-sm font-bold text-white group-hover:text-emerald-400 transition">
                        {selectedBoard.nameEn} ({selectedBoard.nameBn})
                      </div>
                      <div className="text-xs text-slate-400">
                        Board SMS Code: {selectedBoard.smsCode} · Direct Board Portal
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-emerald-400 shrink-0" />
                  </a>
                </div>
              </div>
            )}

            {/* Recent Local Check-In History */}
            {savedCheckIns.length > 0 && (
              <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-300">
                    <History className="h-4 w-4 text-cyan-400" />
                    Recent Result Check-Ins
                  </div>
                  <span className="text-[11px] text-slate-500">Saved on this device</span>
                </div>
                <div className="space-y-2">
                  {savedCheckIns.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveSlip(item)}
                        className="text-left flex-1 cursor-pointer"
                      >
                        <div className="text-xs font-bold text-white">
                          {item.studentName} · Roll <span className="font-mono text-cyan-400">{item.rollNo}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.boardName} · {item.year} · {item.smsCommand}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCheckIn(item.id)}
                        aria-label="Remove check-in"
                        className="p-1.5 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PANEL 2: HSC STUDENT PROBABLE RESULT & GPA ESTIMATOR */}
      {subTab === "probable-gpa" && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-white">
                  {language === "bn"
                    ? "বিষয়ভিত্তিক নম্বর দিয়ে এইচএসসি সম্ভাব্য রেজাল্ট ও জিপিএ নির্ণয়"
                    : "HSC Subject-by-Subject Probable GPA Estimator (NCTB Scale)"}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {language === "bn"
                    ? "বাংলা, ইংরেজি, আইসিটি, গ্রুপ বিষয় ও ৪র্থ বিষয়ের নম্বর ইনপুট দিন — তাৎক্ষণিক সম্ভাব্য GPA ও গ্রেড দেখুন।"
                    : "Enter expected marks (0–100 or Paper 1 + Paper 2) for each subject. Automatically applies compulsory pass & 4th-subject bonus rules."}
                </p>
              </div>

              {/* Group Selector */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "science", labelEn: "Science", labelBn: "বিজ্ঞান" },
                    { id: "business", labelEn: "Business Studies", labelBn: "ব্যবসায় শিক্ষা" },
                    { id: "humanities", labelEn: "Humanities", labelBn: "মানবিক" },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleGroupChange(g.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      hscGroup === g.id
                        ? "bg-cyan-500 text-slate-950 shadow-md"
                        : "bg-slate-950 text-slate-300 border border-slate-700 hover:text-white"
                    }`}
                  >
                    {language === "bn" ? g.labelBn : g.labelEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Student Metadata & Entry Mode + Presets */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-3 space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Student Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Nusrat Jahan"
                  value={hscStudentName}
                  onChange={(e) => setHscStudentName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div className="md:col-span-3 space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Roll / HSC Batch
                </label>
                <input
                  type="text"
                  placeholder="e.g. Roll 140522 / HSC 26"
                  value={hscRollOrBatch}
                  onChange={(e) => setHscRollOrBatch(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div className="md:col-span-3 space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Mark Input Mode
                </label>
                <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-700">
                  <button
                    type="button"
                    onClick={() => setEntryMode("out-of-100")}
                    className={`py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      entryMode === "out-of-100"
                        ? "bg-indigo-600 text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Out of 100
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryMode("two-papers")}
                    className={`py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      entryMode === "two-papers"
                        ? "bg-indigo-600 text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    1st + 2nd Paper
                  </button>
                </div>
              </div>
              <div className="md:col-span-3 flex flex-wrap gap-1.5 justify-start md:justify-end">
                <button
                  type="button"
                  onClick={() => applyPreset("golden")}
                  className="px-2.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded-xl text-[11px] font-bold cursor-pointer transition"
                >
                  Golden A+ Demo
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("bonus-five")}
                  className="px-2.5 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 rounded-xl text-[11px] font-bold cursor-pointer transition"
                >
                  4th Bonus 5.00
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("reset")}
                  className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear
                </button>
              </div>
            </div>
          </div>

          {/* Live Probable Result Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              className={`p-5 rounded-3xl border shadow-xl ${
                evaluation.passedAllCompulsory
                  ? evaluation.isGoldenAPlus
                    ? "bg-gradient-to-br from-amber-500/20 via-slate-900 to-slate-900 border-amber-500/40"
                    : "bg-gradient-to-br from-emerald-500/15 via-slate-900 to-slate-900 border-emerald-500/40"
                  : "bg-gradient-to-br from-rose-500/15 via-slate-900 to-slate-900 border-rose-500/40"
              }`}
            >
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Probable HSC GPA
              </div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-4xl font-black text-white font-mono">
                  {evaluation.probableGpa.toFixed(2)}
                </span>
                <span className="text-sm font-bold text-slate-400">/ 5.00</span>
              </div>
              <div className="mt-2 text-xs font-bold flex items-center gap-1.5">
                {evaluation.passedAllCompulsory ? (
                  evaluation.isGoldenAPlus ? (
                    <span className="text-amber-300 flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" /> Golden A+ Eligibility (All A+)
                    </span>
                  ) : (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <Award className="h-3.5 w-3.5" /> Passed · Grade {evaluation.overallLetter}
                    </span>
                  )
                ) : (
                  <span className="text-rose-400 flex items-center gap-1">
                    <XCircle className="h-3.5 w-3.5" /> Fail in {evaluation.failedCompulsory.length} compulsory subject(s)
                  </span>
                )}
              </div>
            </div>

            <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-3xl">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Without 4th Subject GPA
              </div>
              <div className="mt-1 text-3xl font-black text-cyan-400 font-mono">
                {evaluation.gpaWithoutFourth.toFixed(2)}
              </div>
              <div className="mt-2 text-xs text-slate-400">
                4th Subject Bonus:{" "}
                <span className="font-bold text-emerald-400">
                  +{evaluation.optionalBonus.toFixed(2)} GP
                </span>
              </div>
            </div>

            <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-3xl">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Estimated Total Marks
              </div>
              <div className="mt-1 text-3xl font-black text-indigo-300 font-mono">
                {evaluation.totalAchievedMarks}
                <span className="text-sm font-bold text-slate-500">
                  {" "}
                  / {evaluation.totalPossibleMarks}
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-400">
                Avg Sum (700 scale):{" "}
                <span className="font-bold text-white">{evaluation.totalAverageSum700} / 700</span>
              </div>
            </div>

            <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-3xl flex flex-col justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Export Marksheet
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Save your probable HSC marks &amp; GPA report as an instant PDF.
                </p>
              </div>
              <button
                type="button"
                id="download-probable-marksheet-btn"
                onClick={handleDownloadProbableMarksheetPdf}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                <Download className="h-4 w-4" />
                Download Probable PDF
              </button>
            </div>
          </div>

          {/* Interactive Subject Marks Input Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-[11px] font-black uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4">Code</th>
                    <th className="py-3.5 px-4">Subject (Editable)</th>
                    <th className="py-3.5 px-4">Type</th>
                    {entryMode === "out-of-100" ? (
                      <th className="py-3.5 px-4">Marks (0–100)</th>
                    ) : (
                      <>
                        <th className="py-3.5 px-4">1st Paper (0–100)</th>
                        <th className="py-3.5 px-4">2nd Paper (0–100)</th>
                      </>
                    )}
                    <th className="py-3.5 px-4 text-center">Avg %</th>
                    <th className="py-3.5 px-4 text-center">Grade</th>
                    <th className="py-3.5 px-4 text-right">GP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-sm">
                  {evaluation.rows.map((row) => (
                    <tr
                      key={row.id}
                      className={`hover:bg-slate-800/30 transition ${
                        row.isOptional ? "bg-indigo-950/20" : ""
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                        {row.code}
                      </td>
                      <td className="py-3 px-4 min-w-[200px]">
                        <input
                          type="text"
                          value={row.name}
                          onChange={(e) =>
                            handleSubjectMarkChange(row.id, "name", e.target.value)
                          }
                          aria-label={`Subject name for ${row.code}`}
                          className="w-full px-2.5 py-1.5 bg-slate-950/70 border border-slate-800 focus:border-cyan-500 rounded-lg text-xs sm:text-sm font-bold text-white focus:outline-none"
                        />
                      </td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap">
                        {row.isOptional ? (
                          <span className="font-bold text-indigo-300">4th Optional</span>
                        ) : (
                          <span className="text-slate-400">Compulsory</span>
                        )}
                      </td>

                      {entryMode === "out-of-100" ? (
                        <td className="py-3 px-4 w-36">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={row.marks100}
                            onChange={(e) =>
                              handleSubjectMarkChange(row.id, "marks100", e.target.value)
                            }
                            aria-label={`${row.name} marks out of 100`}
                            className="w-24 px-3 py-1.5 bg-slate-950 border border-slate-700 focus:border-cyan-500 rounded-lg text-sm font-mono font-bold text-white focus:outline-none"
                          />
                        </td>
                      ) : (
                        <>
                          <td className="py-3 px-4 w-32">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={row.paper1}
                              onChange={(e) =>
                                handleSubjectMarkChange(row.id, "paper1", e.target.value)
                              }
                              aria-label={`${row.name} 1st paper marks`}
                              className="w-24 px-3 py-1.5 bg-slate-950 border border-slate-700 focus:border-cyan-500 rounded-lg text-sm font-mono font-bold text-white focus:outline-none"
                            />
                          </td>
                          <td className="py-3 px-4 w-32">
                            {row.hasTwoPapers ? (
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={row.paper2}
                                onChange={(e) =>
                                  handleSubjectMarkChange(row.id, "paper2", e.target.value)
                                }
                                aria-label={`${row.name} 2nd paper marks`}
                                className="w-24 px-3 py-1.5 bg-slate-950 border border-slate-700 focus:border-cyan-500 rounded-lg text-sm font-mono font-bold text-white focus:outline-none"
                              />
                            ) : (
                              <span className="text-xs text-slate-500 font-semibold">
                                Single Paper
                              </span>
                            )}
                          </td>
                        </>
                      )}

                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-200">
                        {row.effectiveMark}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`font-black font-mono ${
                            row.letter === "A+"
                              ? "text-emerald-400"
                              : row.letter === "F"
                              ? "text-rose-400"
                              : "text-cyan-300"
                          }`}
                        >
                          {row.letter}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-white">
                        {row.gp.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Grading Formula Info Footer */}
            <div className="p-4 sm:p-5 bg-slate-950/90 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
              <div className="flex items-start sm:items-center gap-2">
                <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  NCTB Formula: <strong className="text-slate-200">Probable GPA</strong> = (Sum of 6 Compulsory GP + max(0, 4th GP - 2.00)) / 6, capped at 5.00. Scale: 80+ A+ (5.0), 70+ A (4.0), 60+ A- (3.5), 50+ B (3.0), 40+ C (2.0), 33+ D (1.0).
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 text-emerald-400 font-semibold">
                <BookOpen className="h-4 w-4" />
                <span>ICT is mandatory &amp; single-paper (100 marks)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
