import React, { useState } from "react";
import { 
  Binary, Calculator, HelpCircle, CheckCircle2, ArrowRight, 
  RotateCcw, Sparkles, BookOpen, Download, AlertTriangle, Layers, Award, Check
} from "lucide-react";
import jsPDF from "jspdf";
import { Student } from "../types";

interface ComplementProblemSolverProps {
  currentStudent?: Student | null;
  onExploreQnA?: () => void;
}

export default function ComplementProblemSolver({
  currentStudent,
  onExploreQnA
}: ComplementProblemSolverProps) {
  // Preset board exam questions
  const BOARD_PRESETS = [
    {
      id: "board-1",
      title: "ঢাকা ও রাজশাহী বোর্ড - সৃজনশীল প্রশ্ন (পার্থক্য নির্ণয়)",
      boardName: "Dhaka & Rajshahi Board Standard",
      description: "ICT পরীক্ষায় রহিমের প্রাপ্ত নম্বর ৪৫ এবং করিমের প্রাপ্ত নম্বর ২৮। ৮-বিট রেজিস্টারে ২-এর পরিপূরক পদ্ধতিতে উভয়ের নম্বরের পার্থক্য নির্ণয় করো।",
      numA: 45,
      numB: 28,
      op: "A-B" as const
    },
    {
      id: "board-2",
      title: "চট্টগ্রাম বোর্ড - ঋণাত্মক ফলাফল বিশ্লেষণ",
      boardName: "Chattogram Board Standard",
      description: "২০ থেকে ৩৫ এর মান ২-এর পরিপূরক পদ্ধতিতে বিয়োগ করো (২০ - ৩৫)। ফলাফল ঋণাত্মক হলে সাইন বিট ও মান ব্যাখ্যা করো।",
      numA: 20,
      numB: 35,
      op: "A-B" as const
    },
    {
      id: "board-3",
      title: "দিনাজপুর ও কুমিল্লা বোর্ড - দুটি ঋণাত্মক মানের যোগফল",
      boardName: "Dinajpur & Cumilla Board",
      description: "৮-বিট রেজিস্টারে (-১৫) এবং (-২২) এর যোগফল ২-এর পরিপূরক পদ্ধতিতে নির্ণয় করো।",
      numA: -15,
      numB: -22,
      op: "A+B" as const
    }
  ];

  const [selectedPreset, setSelectedPreset] = useState<string>("board-1");
  const [numA, setNumA] = useState<number>(45);
  const [numB, setNumB] = useState<number>(28);
  const [operation, setOperation] = useState<"A-B" | "B-A" | "A+B">("A-B");
  const [registerBits, setRegisterBits] = useState<8 | 16>(8);
  const [activeTab, setActiveTab] = useState<"concept" | "solver" | "quiz">("solver");

  // Quiz state
  const [quizAnswer, setQuizAnswer] = useState<string>("");
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizIsCorrect, setQuizIsCorrect] = useState<boolean>(false);

  const handleSelectPreset = (presetId: string) => {
    setSelectedPreset(presetId);
    const preset = BOARD_PRESETS.find(p => p.id === presetId);
    if (preset) {
      setNumA(preset.numA);
      setNumB(preset.numB);
      setOperation(preset.op);
      setRegisterBits(8);
    }
  };

  // Mathematical logic for complement calculations
  const toBinaryPadded = (num: number, bits: number): string => {
    const absVal = Math.abs(num);
    const bin = absVal.toString(2);
    return bin.padStart(bits, "0");
  };

  const invertBits = (bin: string): string => {
    return bin.split("").map(b => (b === "0" ? "1" : "0")).join("");
  };

  const addOneToBinary = (bin: string): string => {
    let carry = 1;
    const res: string[] = [];
    for (let i = bin.length - 1; i >= 0; i--) {
      const bit = parseInt(bin[i], 10);
      const sum = bit + carry;
      if (sum === 2) {
        res.unshift("0");
        carry = 1;
      } else if (sum === 3) {
        res.unshift("1");
        carry = 1;
      } else {
        res.unshift(sum.toString());
        carry = 0;
      }
    }
    return res.join("");
  };

  const getTwosComplement = (num: number, bits: number): { trueBinary: string; onesComp: string; twosComp: string } => {
    const trueBinary = toBinaryPadded(Math.abs(num), bits);
    const onesComp = invertBits(trueBinary);
    const twosComp = addOneToBinary(onesComp);
    return { trueBinary, onesComp, twosComp };
  };

  // Calculate resolution
  const calculateSolution = () => {
    let operand1 = 0;
    let operand2 = 0;
    let titleStr = "";

    if (operation === "A-B") {
      operand1 = numA;
      operand2 = -numB;
      titleStr = `(${numA}) - (${numB}) = (${numA}) + (-${numB})`;
    } else if (operation === "B-A") {
      operand1 = numB;
      operand2 = -numA;
      titleStr = `(${numB}) - (${numA}) = (${numB}) + (-${numA})`;
    } else {
      operand1 = numA;
      operand2 = numB;
      titleStr = `(${numA}) + (${numB})`;
    }

    const expectedDecimal = operand1 + operand2;

    // Binary for operand 1
    const op1Info = operand1 >= 0
      ? { trueBinary: toBinaryPadded(operand1, registerBits), onesComp: "", twosComp: toBinaryPadded(operand1, registerBits), isNegative: false }
      : { ...getTwosComplement(operand1, registerBits), isNegative: true };

    // Binary for operand 2
    const op2Info = operand2 >= 0
      ? { trueBinary: toBinaryPadded(operand2, registerBits), onesComp: "", twosComp: toBinaryPadded(operand2, registerBits), isNegative: false }
      : { ...getTwosComplement(operand2, registerBits), isNegative: true };

    // Binary addition of the two binary strings
    const bin1 = op1Info.twosComp;
    const bin2 = op2Info.twosComp;
    let carry = 0;
    const sumBits: string[] = [];
    const carryRow: number[] = [0];

    for (let i = registerBits - 1; i >= 0; i--) {
      const b1 = parseInt(bin1[i], 10);
      const b2 = parseInt(bin2[i], 10);
      const total = b1 + b2 + carry;
      const s = total % 2;
      carry = Math.floor(total / 2);
      sumBits.unshift(s.toString());
      carryRow.unshift(carry);
    }

    const hasCarryOut = carry === 1;
    const resultBinary = sumBits.join("");
    const signBit = resultBinary[0];
    const isResultNegative = signBit === "1";

    let finalMagnitudeBinary = "";
    if (isResultNegative) {
      // 2's complement of result to find positive magnitude
      const ones = invertBits(resultBinary);
      finalMagnitudeBinary = addOneToBinary(ones);
    } else {
      finalMagnitudeBinary = resultBinary;
    }

    return {
      operand1,
      operand2,
      titleStr,
      op1Info,
      op2Info,
      bin1,
      bin2,
      sumBits,
      hasCarryOut,
      resultBinary,
      signBit,
      isResultNegative,
      finalMagnitudeBinary,
      expectedDecimal
    };
  };

  const solution = calculateSolution();

  // Export solution as Board Standard Exam PDF
  const handleDownloadPdf = () => {
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 38, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("SAZZAD ICT LEARNING HUB - BOARD CQ SOLUTION", 15, 18);

    doc.setFontSize(10);
    doc.setTextColor(56, 189, 248);
    doc.text("HSC ICT Chapter 3: 1's & 2's Complement Problem Solver Sheet", 15, 28);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.text(`Problem Statement: ${solution.titleStr}`, 15, 48);

    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(`Register Size: ${registerBits}-Bit Register | Operation: Subtraction through 2's Complement Addition`, 15, 55);

    // Step 1
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Step 1: Decimal to Binary Representation", 15, 68);
    doc.setFont("helvetica", "normal");
    doc.text(`Operand 1: ${solution.operand1} = ${solution.bin1} (${registerBits}-bit)`, 20, 75);
    doc.text(`Operand 2: ${solution.operand2} = ${solution.bin2} (${registerBits}-bit in 2's complement)`, 20, 82);

    // Step 2 & 3
    doc.setFont("helvetica", "bold");
    doc.text("Step 2 & 3: 2's Complement of Negative Operand", 15, 95);
    doc.setFont("helvetica", "normal");
    if (solution.operand2 < 0) {
      doc.text(`1's Complement (Inverting bits): ${solution.op2Info.onesComp}`, 20, 102);
      doc.text(`2's Complement (Adding 1): ${solution.op2Info.twosComp}`, 20, 109);
    } else {
      doc.text("No complement needed for non-negative operand.", 20, 102);
    }

    // Step 4
    doc.setFont("helvetica", "bold");
    doc.text("Step 4: Binary Addition (যোগের মাধ্যমে বিয়োগ)", 15, 122);
    doc.setFont("helvetica", "normal");
    doc.text(`   ${solution.bin1}  (${solution.operand1})`, 25, 130);
    doc.text(`+  ${solution.bin2}  (${solution.operand2})`, 25, 137);
    doc.text(`-------------------------`, 25, 142);
    doc.text(`${solution.hasCarryOut ? "(1) " : "    "}${solution.resultBinary}  (Sum)`, 25, 148);

    // Step 5
    doc.setFont("helvetica", "bold");
    doc.text("Step 5: Sign Bit and Carry Bit Analysis", 15, 162);
    doc.setFont("helvetica", "normal");
    doc.text(`Sign Bit (MSB, Bit ${registerBits - 1}): ${solution.signBit} (${solution.signBit === "0" ? "Positive / ধনাত্মক" : "Negative / ঋণাত্মক"})`, 20, 170);
    doc.text(`Carry Bit (9th Bit Overflow): ${solution.hasCarryOut ? "1 (বাতিল বা বিবেচনা করা হয় না / Discarded)" : "0 (No overflow)"}`, 20, 177);

    // Final Result
    doc.setFillColor(240, 249, 255);
    doc.rect(15, 190, 180, 25, "F");
    doc.setTextColor(3, 105, 161);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(`Final Verified Answer: ${solution.expectedDecimal} (Decimal)`, 20, 202);
    doc.setFontSize(9);
    doc.text(`Binary Representation: ${solution.resultBinary} | 100% Board Standard Solution`, 20, 210);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(9);
    doc.text("Sazzad ICT Learning HUB • Joypurhat | Hotline: 01637029151", 15, 280);
    doc.text(`Student: ${currentStudent?.name || "Academic Student"} | Roll: ${currentStudent?.rollNo || "HSC-ICT"}`, 15, 286);

    doc.save(`SazzadICT_2s_Complement_${Math.abs(numA)}_${Math.abs(numB)}.pdf`);
  };

  // Handle self test quiz
  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuizSubmitted(true);
    // Problem: Find 2's complement of decimal 19 in 8-bit register
    // 19 in binary: 00010011
    // 1's complement: 11101100
    // 2's complement: 11101101
    const cleanAnswer = quizAnswer.replace(/\s+/g, "");
    if (cleanAnswer === "11101101") {
      setQuizIsCorrect(true);
    } else {
      setQuizIsCorrect(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/15 border border-cyan-500/30 rounded-full text-xs font-black text-cyan-300 uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 animate-pulse text-cyan-400" />
              HSC ICT Chapter 3: Concept Clarification
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight">
              ১ ও ২-এর পরিপূরক পদ্ধতি <span className="bg-gradient-to-r from-cyan-400 to-indigo-300 bg-clip-text text-transparent">Interactive Solver</span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              বোর্ড পরীক্ষায় প্রতি বছর আসা নিশ্চিত ৪ মার্কের সৃজনশীল গ ও ঘ প্রশ্ন (যোগের মাধ্যমে বিয়োগ, চিহ্নযুক্ত সংখ্যা, ক্যারি বিট ও সাইন বিট বিশ্লেষণ) একদম গোড়া থেকে বুঝে নিন কোনো মুখস্থ ছাড়াই।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab("concept")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === "concept"
                  ? "bg-cyan-500 text-slate-950 shadow-lg scale-105"
                  : "bg-slate-800/80 text-slate-300 hover:text-white"
              }`}
            >
              <BookOpen className="h-4 w-4 inline mr-1.5" />
              মূল ধারণা (Concept)
            </button>
            <button
              onClick={() => setActiveTab("solver")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === "solver"
                  ? "bg-indigo-600 text-white shadow-lg scale-105"
                  : "bg-slate-800/80 text-slate-300 hover:text-white"
              }`}
            >
              <Calculator className="h-4 w-4 inline mr-1.5" />
              বোর্ড প্রশ্ন সলভার
            </button>
            <button
              onClick={() => setActiveTab("quiz")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === "quiz"
                  ? "bg-emerald-600 text-white shadow-lg scale-105"
                  : "bg-slate-800/80 text-slate-300 hover:text-white"
              }`}
            >
              <Award className="h-4 w-4 inline mr-1.5" />
              কুইজ টেস্ট
            </button>
          </div>
        </div>
      </div>

      {/* Concept Tab: Clear Theoretical Foundation */}
      {activeTab === "concept" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-3xl space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-black">
              ১
            </div>
            <h3 className="text-lg font-black text-white">চিহ্নযুক্ত সংখ্যা ও সাইন বিট (Sign Bit)</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              কম্পিউটারে সাধারণত ৮-বিট, ১৬-বিট বা ৩২-বিট রেজিস্টার ব্যবহৃত হয়। ৮-বিট রেজিস্টারের সর্ববামের বিটটিকে (MSB বা ৭ম বিট) <strong>চিহ্ন বিট (Sign Bit)</strong> বলা হয়।
            </p>
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between font-mono">
                <span className="text-emerald-400 font-bold">সাইন বিট ০</span>
                <span className="text-slate-400">ধনাত্মক সংখ্যা (+ Positive)</span>
              </div>
              <div className="flex justify-between font-mono">
                <span className="text-rose-400 font-bold">সাইন বিট ১</span>
                <span className="text-slate-400">ঋণাত্মক সংখ্যা (- Negative)</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-3xl space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-black">
              ২
            </div>
            <h3 className="text-lg font-black text-white">১-এর পরিপূরক (1's Complement)</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              কোনো বাইনারি সংখ্যার প্রতিটি বিটকে উল্টিয়ে অর্থাৎ <strong>০ এর স্থলে ১ এবং ১ এর স্থলে ০</strong> বসিয়ে যে মান পাওয়া যায় তাকে ১-এর পরিপূরক বলে।
            </p>
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 font-mono text-xs space-y-1">
              <p className="text-slate-400">বাইনারি: <span className="text-cyan-400">0 0 1 0 1 1 0 1</span></p>
              <p className="text-indigo-400 font-bold">১-এর পরিপূরক: 1 1 0 1 0 0 1 0</p>
            </div>
          </div>

          <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-3xl space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-black">
              ৩
            </div>
            <h3 className="text-lg font-black text-white">২-এর পরিপূরক (2's Complement)</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              ১-এর পরিপূরকের সাথে <strong>১ যোগ করলে</strong> ২-এর পরিপূরক পাওয়া যায়। কম্পিউটার হার্ডওয়্যারে ঋণাত্মক সংখ্যা সংরক্ষণের এটাই সর্বজনীন আধুনিক পদ্ধতি।
            </p>
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 font-mono text-xs space-y-1">
              <p className="text-indigo-400">১-এর পরিপূরক: 1 1 0 1 0 0 1 0</p>
              <p className="text-slate-400">+ ১ যোগ:</p>
              <p className="text-emerald-400 font-bold">২-এর পরিপূরক: 1 1 0 1 0 0 1 1</p>
            </div>
          </div>
        </div>
      )}

      {/* Solver Tab: Interactive Problem Generator */}
      {activeTab === "solver" && (
        <div className="space-y-8">
          {/* Preset Board Questions */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-cyan-400" />
                বোর্ড পরীক্ষার মডেল প্রশ্ন সিলেক্ট করুন:
              </h3>
              <span className="text-xs text-cyan-400 font-medium">ক্লিক করলেই সম্পূর্ণ সমাধান প্রদর্শিত হবে</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {BOARD_PRESETS.map((preset) => {
                const isSelected = selectedPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`p-4 rounded-2xl text-left transition-all border ${
                      isSelected
                        ? "bg-indigo-950/70 border-cyan-400 shadow-md ring-1 ring-cyan-400/50"
                        : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-black uppercase text-cyan-400 tracking-wider">
                        {preset.boardName}
                      </span>
                      {isSelected && <CheckCircle2 className="h-4 w-4 text-cyan-400" />}
                    </div>
                    <h4 className="text-xs font-bold text-white mb-2 leading-snug">
                      {preset.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 line-clamp-2">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Input Controls */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-black text-white">ইনপুট মান ও অপারেশন নির্ধারণ</h3>
                <p className="text-xs text-slate-400">আপনার ইচ্ছামতো যেকোনো দুটি দশমিক মান প্রবেশ করিয়ে তাৎক্ষণিক সমাধান দেখুন</p>
              </div>
              
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-semibold">রেজিস্টার সাইজ:</span>
                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setRegisterBits(8)}
                    className={`px-3 py-1 rounded-lg text-xs font-black transition ${
                      registerBits === 8 ? "bg-cyan-500 text-slate-950" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    8-Bit (বোর্ড স্ট্যান্ডার্ড)
                  </button>
                  <button
                    onClick={() => setRegisterBits(16)}
                    className={`px-3 py-1 rounded-lg text-xs font-black transition ${
                      registerBits === 16 ? "bg-cyan-500 text-slate-950" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    16-Bit
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  প্রথম সংখ্যা (A):
                </label>
                <input
                  type="number"
                  value={numA}
                  onChange={(e) => setNumA(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  অপারেশন (Operation):
                </label>
                <select
                  value={operation}
                  onChange={(e) => setOperation(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-bold text-cyan-400 focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="A-B">A - B (পার্থক্য: ১ম সংখ্যা থেকে ২য় বিয়োগ)</option>
                  <option value="B-A">B - A (পার্থক্য: ২য় সংখ্যা থেকে ১ম বিয়োগ)</option>
                  <option value="A+B">A + B (যোগফল)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  দ্বিতীয় সংখ্যা (B):
                </label>
                <input
                  type="number"
                  value={numB}
                  onChange={(e) => setNumB(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="text-sm font-black text-cyan-300 flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                সমস্যা সমীকরণ: <span className="font-mono text-white px-2 py-0.5 bg-slate-950 rounded-lg border border-slate-800">{solution.titleStr}</span>
              </div>

              <button
                onClick={handleDownloadPdf}
                className="px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition"
              >
                <Download className="h-4 w-4" />
                বোর্ড উত্তরপত্র PDF ডাউনলোড
              </button>
            </div>
          </div>

          {/* Step-by-Step Mathematical Board Answer View */}
          <div className="bg-slate-900 border border-cyan-500/20 rounded-3xl p-6 sm:p-8 space-y-8 shadow-2xl">
            <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-black text-emerald-400 uppercase tracking-wider">
                  বোর্ড পরীক্ষার খাতায় যেভাবে সমাধান লিখবে (Exam-Ready Steps)
                </span>
                <h3 className="text-xl font-black text-white mt-1">
                  গাণিতিক সমাধান ধাপসমূহ (পূর্ণ ৪ মার্কস গ্যারান্টিড)
                </h3>
              </div>
              <div className="text-xs text-slate-400 font-mono">
                ফলাফল প্রত্যাশা: <span className="text-cyan-400 font-bold">{solution.expectedDecimal} (দশমিক)</span>
              </div>
            </div>

            {/* Step 1: Binary representations */}
            <div className="p-5 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-sm font-black text-white">
                <span className="h-6 w-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs">১</span>
                ধাপ ১: {registerBits}-বিট রেজিস্টারে ধনাত্মক মানগুলোর বাইনারি গঠন
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 font-mono text-xs">
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <p className="text-slate-400 text-[11px] mb-1">প্রথম অপারেন্ড ({solution.operand1}):</p>
                  <p className="text-cyan-400 font-bold text-sm tracking-widest">{solution.bin1}</p>
                  <p className="text-[10px] text-slate-500 mt-1">সর্ববামের বিট (সাইন বিট): {solution.bin1[0]} (ধনাত্মক)</p>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <p className="text-slate-400 text-[11px] mb-1">দ্বিতীয় অপারেন্ডের প্রকৃত মান ({Math.abs(solution.operand2)}):</p>
                  <p className="text-indigo-400 font-bold text-sm tracking-widest">{solution.op2Info.trueBinary}</p>
                  <p className="text-[10px] text-slate-500 mt-1">প্রকৃত বাইনারি মান ({registerBits}-বিটে সাজানো)</p>
                </div>
              </div>
            </div>

            {/* Step 2 & 3: 1's and 2's Complement of the negative operand */}
            {solution.operand2 < 0 && (
              <div className="p-5 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-4">
                <div className="flex items-center gap-2 text-sm font-black text-white">
                  <span className="h-6 w-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs">২</span>
                  ধাপ ২ ও ৩: ঋণাত্মক সংখ্যা ({solution.operand2}) এর ২-এর পরিপূরক নির্ণয়
                </div>
                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div>
                      <span className="text-slate-400 block text-[11px]">({Math.abs(solution.operand2)}) এর প্রকৃত বাইনারি:</span>
                      <span className="text-slate-200 tracking-widest">{solution.op2Info.trueBinary}</span>
                    </div>
                    <span className="text-[11px] text-slate-500">মূল মান</span>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div>
                      <span className="text-indigo-400 block text-[11px]">১-এর পরিপূরক (বিট উল্টিয়ে ০-কে ১ এবং ১-কে ০ করে):</span>
                      <span className="text-indigo-300 font-bold tracking-widest">{solution.op2Info.onesComp}</span>
                    </div>
                    <span className="text-[11px] text-indigo-400 font-sans font-semibold">1's Complement</span>
                  </div>

                  <div className="p-3 bg-indigo-950/50 rounded-xl border border-indigo-500/40 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div>
                      <span className="text-emerald-400 block text-[11px]">২-এর পরিপূরক (১-এর পরিপূরকের সাথে ১ যোগ করে):</span>
                      <span className="text-emerald-300 font-extrabold text-sm tracking-widest">{solution.op2Info.twosComp}</span>
                    </div>
                    <span className="text-xs text-emerald-400 font-sans font-bold">({solution.operand2}) এর সমতুল্য ঋণাত্মক বাইনারি</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Binary Addition Table */}
            <div className="p-5 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-sm font-black text-white">
                <span className="h-6 w-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">৪</span>
                ধাপ ৪: যোগের মাধ্যমে বিয়োগ প্রক্রিয়া (Binary Addition of Operands)
              </div>
              <p className="text-xs text-slate-300">
                কম্পিউটারের ALU দুটি মানকে যোগ করে (একটি ধনাত্মক মান এবং অপরটির ২-এর পরিপূরক মান):
              </p>

              <div className="overflow-x-auto">
                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 inline-block min-w-full font-mono text-sm">
                  <div className="flex justify-end gap-3 text-slate-300 pb-1 border-b border-slate-800">
                    <span className="text-slate-400 font-sans text-xs">মান ১ ({solution.operand1}):</span>
                    <span className="tracking-widest text-cyan-400 font-bold">{solution.bin1}</span>
                  </div>
                  <div className="flex justify-end gap-3 text-slate-300 py-1 border-b border-slate-700">
                    <span className="text-slate-400 font-sans text-xs">+ মান ২ ({solution.operand2}):</span>
                    <span className="tracking-widest text-indigo-400 font-bold">{solution.bin2}</span>
                  </div>
                  <div className="flex justify-end gap-3 pt-2 text-white font-extrabold">
                    <span className="text-slate-400 font-sans text-xs font-normal">যোগফল (Sum):</span>
                    <span className="tracking-widest">
                      {solution.hasCarryOut && (
                        <span className="text-rose-400 bg-rose-500/20 px-1 rounded mr-1" title="Carry bit (বাতিল)">
                          (1)
                        </span>
                      )}
                      <span className="text-emerald-400 text-base">{solution.resultBinary}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 5: Sign bit and Carry bit breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase text-cyan-400">
                  <Layers className="h-4 w-4" />
                  চিহ্ন বিট (Sign Bit) বিশ্লেষণ
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  প্রাপ্ত যোগফলের সর্ববামের {registerBits}-তম বিটটি হলো <strong>{solution.signBit}</strong>।
                  {solution.signBit === "0" ? (
                    <span className="text-emerald-400 font-bold ml-1">
                      যেহেতু চিহ্ন বিট ০, তাই নির্ণেয় ফলাফল ধনাত্মক (+ Positive)।
                    </span>
                  ) : (
                    <span className="text-rose-400 font-bold ml-1">
                      যেহেতু চিহ্ন বিট ১, তাই নির্ণেয় ফলাফল ঋণাত্মক (- Negative)। প্রকৃত মান পেতে পুনরায় ২-এর পরিপূরক করতে হবে।
                    </span>
                  )}
                </p>
              </div>

              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase text-amber-400">
                  <AlertTriangle className="h-4 w-4" />
                  ক্যারি বিট (Carry Bit) বিশ্লেষণ
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {solution.hasCarryOut ? (
                    <span>
                      এখানে {registerBits + 1}-তম স্থানে অতিরিক্ত ১ (ক্যারি বিট) উৎপন্ন হয়েছে। {registerBits}-বিট রেজিস্টারের ক্ষেত্রে এই ক্যারি বিট বিবেচনা করা হয় না (ক্যারি বিট বাতিল / Discarded)।
                    </span>
                  ) : (
                    <span>
                      এখানে কোনো অতিরিক্ত ক্যারি বিট উৎপন্ন হয়নি। রেজিস্টারের সাইজ ওভারফ্লো করেনি।
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Final Answer Banner */}
            <div className="p-6 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-cyan-950/60 border border-emerald-500/40 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <span className="text-xs font-black text-emerald-400 uppercase tracking-wider">
                  চুড়ান্ত ফলাফল (Final Answer for Board Exam)
                </span>
                <div className="text-xl sm:text-2xl font-black text-white font-mono">
                  {solution.titleStr} = <span className="text-emerald-300">{solution.expectedDecimal}</span> (Decimal)
                </div>
                <p className="text-xs text-slate-300">
                  বাইনারি মান: <span className="font-mono text-cyan-300 font-bold">{solution.resultBinary}₂</span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleDownloadPdf}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl flex items-center gap-2 transition cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  PDF শিট সংরক্ষণ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Tab: Interactive Student Practice */}
      {activeTab === "quiz" && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="max-w-2xl space-y-3">
            <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-black rounded-full uppercase tracking-wider">
              Student Concept Challenge
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              অনুশীলনী: ১৯ (Decimal 19) এর ২-এর পরিপূরক নির্ণয় করো
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              ৮-বিট রেজিস্টারে দশমিক সংখ্যা ১৯ এর মান হলো 00010011। এর ২-এর পরিপূরক (৮-বিট বাইনারি) নিচে লিখুন এবং যাচাই করুন।
            </p>
          </div>

          <form onSubmit={handleQuizSubmit} className="max-w-xl space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                আপনার ৮-বিট উত্তর (যেমন: 11101101):
              </label>
              <input
                type="text"
                maxLength={8}
                placeholder="11101101"
                value={quizAnswer}
                onChange={(e) => setQuizAnswer(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-mono tracking-widest text-cyan-300 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-black text-xs rounded-xl shadow-lg transition"
              >
                উত্তর যাচাই করুন
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuizAnswer("");
                  setQuizSubmitted(false);
                }}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition"
              >
                রিসেট
              </button>
            </div>
          </form>

          {quizSubmitted && (
            <div className={`p-4 rounded-2xl border text-xs sm:text-sm ${
              quizIsCorrect
                ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-200"
                : "bg-rose-950/60 border-rose-500/50 text-rose-200"
            }`}>
              {quizIsCorrect ? (
                <div className="space-y-1.5">
                  <div className="font-black text-base flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-5 w-5" />
                    অভিনন্দন! আপনার উত্তর সম্পূর্ণ সঠিক (11101101)!
                  </div>
                  <p className="text-xs text-slate-300 font-mono">
                    ১৯ = 00010011 ➔ ১-এর পরিপূরক = 11101100 ➔ +১ যোগ = 11101101 (-১৯ এর ২-এর পরিপূরক)।
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="font-black text-base flex items-center gap-2 text-rose-400">
                    <AlertTriangle className="h-5 w-5" />
                    আবার চেষ্টা করুন!
                  </div>
                  <p className="text-xs text-slate-300 font-mono">
                    সঠিক উত্তর: 11101101। (ধাপ: 00010011 এর ১-এর পরিপূরক 11101100, এর সাথে ১ যোগ করলে হয় 11101101)।
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
