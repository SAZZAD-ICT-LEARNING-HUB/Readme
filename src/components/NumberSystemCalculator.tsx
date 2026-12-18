import React, { useState, useMemo } from "react";
import {
  Binary,
  Calculator,
  Check,
  Copy,
  BookOpen,
  Plus,
  Minus,
  X as MultiplyIcon,
  Divide,
  Info,
  Hash,
  ArrowLeftRight,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import {
  validateNumberInBase,
  parseBaseToDecimal,
  decimalToBase,
  fullConvertNumber,
  binaryToOctalGrouping,
  binaryToHexGrouping,
  performBaseAddition,
  performBaseSubtraction,
  performBaseMultiplication,
  performBaseDivision
} from "../lib/numberSystems";

interface NumberSystemCalculatorProps {
  onBack?: () => void;
  initialTab?: "converter" | "arithmetic";
}

const SUPPORTED_BASES: { value: number; label: string }[] = [
  { value: 2, label: "Base 2 — Binary (দ্বিমিক)" },
  { value: 8, label: "Base 8 — Octal (অষ্টক)" },
  { value: 10, label: "Base 10 — Decimal (দশমিক)" },
  { value: 16, label: "Base 16 — Hexadecimal (হেক্সাডেসিমেল)" },
  { value: 3, label: "Base 3 — Ternary" },
  { value: 4, label: "Base 4 — Quaternary" },
  { value: 5, label: "Base 5 — Quinary" },
  { value: 6, label: "Base 6 — Senary" },
  { value: 7, label: "Base 7 — Septenary" },
  { value: 9, label: "Base 9 — Nonary" },
  { value: 11, label: "Base 11 — Undecimal" },
  { value: 12, label: "Base 12 — Duodecimal" },
  { value: 13, label: "Base 13 — Tridecimal" },
  { value: 14, label: "Base 14 — Tetradecimal" },
  { value: 15, label: "Base 15 — Pentadecimal" }
];

export default function NumberSystemCalculator({
  onBack,
  initialTab = "converter"
}: NumberSystemCalculatorProps) {
  const [activeTab, setActiveTab] = useState<"converter" | "arithmetic">(initialTab);

  // ==========================================
  // TAB 1: ANY-BASE CONVERTER STATE
  // ==========================================
  const [sourceBase, setSourceBase] = useState<number>(10);
  const [targetBase, setTargetBase] = useState<number>(2);
  const [inputValue, setInputValue] = useState<string>("25.625");
  const [showDetailedSteps, setShowDetailedSteps] = useState<boolean>(true);
  const [copiedTarget, setCopiedTarget] = useState<boolean>(false);

  const sourceValidation = useMemo(() => {
    return validateNumberInBase(inputValue, sourceBase);
  }, [inputValue, sourceBase]);

  const conversions = useMemo(() => {
    if (!sourceValidation.valid) {
      return null;
    }
    const clean = inputValue.trim().toUpperCase() || "0";
    const { decimal, polynomial } = parseBaseToDecimal(clean, sourceBase);

    const bin = decimalToBase(decimal, 2);
    const oct = decimalToBase(decimal, 8);
    const dec = Number.isInteger(decimal) ? decimal.toString() : Number(decimal.toFixed(8)).toString();
    const hex = decimalToBase(decimal, 16);
    const target = decimalToBase(decimal, targetBase);

    let octGrouping = null;
    let hexGrouping = null;
    if (bin.resultStr) {
      octGrouping = binaryToOctalGrouping(bin.resultStr);
      hexGrouping = binaryToHexGrouping(bin.resultStr);
    }

    const conversionDetail = fullConvertNumber(clean, sourceBase, targetBase);

    return {
      decimal,
      bin: bin.resultStr,
      oct: oct.resultStr,
      dec,
      hex: hex.resultStr,
      target: target.resultStr,
      octGrouping,
      hexGrouping,
      conversionDetail,
      polynomial
    };
  }, [inputValue, sourceBase, targetBase, sourceValidation.valid]);

  const handleSwapBases = () => {
    const prevTargetResult = conversions?.target;
    const oldSource = sourceBase;
    setSourceBase(targetBase);
    setTargetBase(oldSource);
    if (prevTargetResult) {
      setInputValue(prevTargetResult);
    }
  };

  const handleCopyTarget = () => {
    if (!conversions) return;
    navigator.clipboard.writeText(conversions.target);
    setCopiedTarget(true);
    setTimeout(() => setCopiedTarget(false), 1800);
  };

  // ==========================================
  // TAB 2: ARITHMETIC CALCULATOR (+, -, *, /)
  // ==========================================
  const [arithBase, setArithBase] = useState<number>(2);
  const [arithOp, setArithOp] = useState<"+" | "-" | "*" | "/">("+");
  const [num1, setNum1] = useState<string>("1101");
  const [num2, setNum2] = useState<string>("1011");

  const num1Validation = useMemo(() => validateNumberInBase(num1, arithBase), [num1, arithBase]);
  const num2Validation = useMemo(() => validateNumberInBase(num2, arithBase), [num2, arithBase]);

  const arithmeticResult = useMemo(() => {
    if (!num1Validation.valid || !num2Validation.valid) return null;
    if (arithOp === "+") {
      return {
        type: "addition" as const,
        data: performBaseAddition(num1, num2, arithBase)
      };
    }
    if (arithOp === "-") {
      return {
        type: "subtraction" as const,
        data: performBaseSubtraction(num1, num2, arithBase)
      };
    }
    if (arithOp === "*") {
      return {
        type: "multiplication" as const,
        data: performBaseMultiplication(num1, num2, arithBase)
      };
    }
    return {
      type: "division" as const,
      data: performBaseDivision(num1, num2, arithBase)
    };
  }, [num1, num2, arithBase, arithOp, num1Validation.valid, num2Validation.valid]);

  const opSymbol = arithOp === "*" ? "×" : arithOp === "/" ? "÷" : arithOp;

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-2xl text-slate-100 relative overflow-hidden">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-lg shadow-cyan-600/20 shrink-0">
            <Binary className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Any-Base Number System Converter &amp; Calculator
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Base 2 to Base 16 conversions · Addition, Subtraction, Multiplication &amp; Division with step-by-step proofs.
            </p>
          </div>
        </div>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition border border-slate-700 flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
          >
            ← Back to Home
          </button>
        )}
      </div>

      {/* Mode Navigation Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-6 p-1 bg-slate-950/80 rounded-2xl border border-slate-800/80">
        <button
          type="button"
          id="tab-btn-converter"
          onClick={() => setActiveTab("converter")}
          className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === "converter"
              ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          <ArrowLeftRight className="h-4 w-4 shrink-0" />
          <span>1. Any-Base Converter (Base 2–16)</span>
        </button>

        <button
          type="button"
          id="tab-btn-arithmetic"
          onClick={() => setActiveTab("arithmetic")}
          className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === "arithmetic"
              ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          <Calculator className="h-4 w-4 shrink-0" />
          <span>2. Arithmetic Calculator (+, −, ×, ÷)</span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: ANY-BASE CONVERTER
         ========================================================================= */}
      {activeTab === "converter" && (
        <div className="mt-8 space-y-8">
          {/* Input & Base Selection Control Grid */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              {/* Input Value */}
              <div className="lg:col-span-5 space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Input Value (Fractional Supported: <span className="font-mono text-cyan-400">25.625</span>, <span className="font-mono text-cyan-400">2F.4</span>)
                </label>
                <div className="relative">
                  <input
                    id="converter-input-value"
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Enter number..."
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl font-mono text-white text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 tracking-wider pr-20"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold font-mono text-cyan-400">
                    Base {sourceBase}
                  </span>
                </div>
                {!sourceValidation.valid && (
                  <p className="text-xs font-semibold text-rose-400 flex items-center gap-1.5 mt-1">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {sourceValidation.error}
                  </p>
                )}
              </div>

              {/* Source Base Selector */}
              <div className="lg:col-span-3 space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                  From Base (উৎস ভিত্তি)
                </label>
                <select
                  id="converter-source-base"
                  value={sourceBase}
                  onChange={(e) => setSourceBase(Number(e.target.value))}
                  className="w-full px-3 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
                >
                  {SUPPORTED_BASES.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Swap Button */}
              <div className="lg:col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={handleSwapBases}
                  title="Swap source and target bases"
                  className="h-11 w-full lg:w-11 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 flex items-center justify-center transition cursor-pointer"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              {/* Target Base Selector */}
              <div className="lg:col-span-3 space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                  To Base (গন্তব্য ভিত্তি)
                </label>
                <select
                  id="converter-target-base"
                  value={targetBase}
                  onChange={(e) => setTargetBase(Number(e.target.value))}
                  className="w-full px-3 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
                >
                  {SUPPORTED_BASES.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Preset Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800 text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wider">Presets:</span>
              <button
                type="button"
                onClick={() => {
                  setSourceBase(10);
                  setTargetBase(2);
                  setInputValue("25.625");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (25.625)₁₀ → Base 2
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceBase(2);
                  setTargetBase(8);
                  setInputValue("110101.101");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (110101.101)₂ → Base 8
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceBase(16);
                  setTargetBase(2);
                  setInputValue("2A.8");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (2A.8)₁₆ → Base 2
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceBase(8);
                  setTargetBase(16);
                  setInputValue("75.4");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (75.4)₈ → Base 16
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceBase(5);
                  setTargetBase(12);
                  setInputValue("342");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (342)₅ → Base 12
              </button>
            </div>
          </div>

          {/* Primary Target Base Result Banner */}
          {conversions && (
            <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-cyan-950/60 via-slate-950 to-indigo-950/60 border border-cyan-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  Converted Output · Base {sourceBase} → Base {targetBase}
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-black text-white mt-1 break-all select-all">
                  ({inputValue.trim().toUpperCase()})<sub>{sourceBase}</sub> ={" "}
                  <span className="text-cyan-300">({conversions.target})<sub>{targetBase}</sub></span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyTarget}
                className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black flex items-center gap-1.5 transition shrink-0 self-start sm:self-auto cursor-pointer"
              >
                {copiedTarget ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedTarget ? "Copied" : "Copy Result"}
              </button>
            </div>
          )}

          {/* Simultaneous Live Base Matrix Cards */}
          {conversions && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Hash className="h-4 w-4 text-cyan-400" />
                  Simultaneous Base Equivalents
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  Input: ({inputValue.trim().toUpperCase()})<sub>{sourceBase}</sub>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`p-4 rounded-2xl border transition ${
                  targetBase === 2 ? "bg-cyan-950/40 border-cyan-500/50 shadow-lg shadow-cyan-500/10" : "bg-slate-950/70 border-slate-800"
                }`}>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="font-bold">Binary (দ্বিমিক)</span>
                    <span className="font-mono text-cyan-400">Base 2</span>
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-black text-cyan-300 break-all select-all">
                    ({conversions.bin})₂
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border transition ${
                  targetBase === 8 ? "bg-indigo-950/40 border-indigo-500/50 shadow-lg shadow-indigo-500/10" : "bg-slate-950/70 border-slate-800"
                }`}>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="font-bold">Octal (অষ্টক)</span>
                    <span className="font-mono text-indigo-400">Base 8</span>
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-black text-indigo-300 break-all select-all">
                    ({conversions.oct})₈
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border transition ${
                  targetBase === 10 ? "bg-emerald-950/40 border-emerald-500/50 shadow-lg shadow-emerald-500/10" : "bg-slate-950/70 border-slate-800"
                }`}>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="font-bold">Decimal (দশমিক)</span>
                    <span className="font-mono text-emerald-400">Base 10</span>
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-black text-emerald-300 break-all select-all">
                    ({conversions.dec})₁₀
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border transition ${
                  targetBase === 16 ? "bg-purple-950/40 border-purple-500/50 shadow-lg shadow-purple-500/10" : "bg-slate-950/70 border-slate-800"
                }`}>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="font-bold">Hexadecimal (হেক্সাডেসিমেল)</span>
                    <span className="font-mono text-purple-400">Base 16</span>
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-black text-purple-300 break-all select-all">
                    ({conversions.hex})₁₆
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step-by-Step Educational Proof */}
          {conversions && (
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-cyan-400" />
                  <h3 className="text-base font-black text-white">
                    Step-by-Step Board Exam Mathematical Proof
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDetailedSteps(!showDetailedSteps)}
                  className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                >
                  {showDetailedSteps ? "Collapse Steps" : "Expand Steps"}
                  {showDetailedSteps ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
              </div>

              {showDetailedSteps && (
                <div className="space-y-6 pt-2">
                  {sourceBase !== 10 && (
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-300 border-b border-slate-800 pb-2">
                        <span>Phase 1: Positional Weighting to Decimal (দশমিকে রূপান্তরের বিস্তৃত রূপ)</span>
                        <span className="font-mono text-cyan-400 font-normal">Formula: Σ(digit × base^power)</span>
                      </div>

                      <div className="font-mono text-xs sm:text-sm text-slate-200 overflow-x-auto py-2 leading-relaxed">
                        ({inputValue})<sub>{sourceBase}</sub> ={" "}
                        {conversions.polynomial.map((term, i) => (
                          <span key={i}>
                            {i > 0 && " + "}
                            <span className="text-cyan-300 font-bold">{term.digit}</span> × {sourceBase}
                            <sup className="text-indigo-400">{term.power}</sup>
                          </span>
                        ))}
                      </div>

                      <div className="font-mono text-xs sm:text-sm text-slate-300 overflow-x-auto py-1">
                        = {conversions.polynomial.map((t, i) => (
                          <span key={i}>
                            {i > 0 && " + "}
                            {t.value}
                          </span>
                        ))}
                        {" = "}
                        <strong className="text-emerald-400 font-black">({conversions.decimal})₁₀</strong>
                      </div>
                    </div>
                  )}

                  {targetBase !== 10 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-300 border-b border-slate-800 pb-2">
                          <span>পূর্ণাংশের রূপান্তর: ধারাবাহিক ভাগ (Division by {targetBase})</span>
                          <span className="text-[10px] text-cyan-400 font-mono">MSB ← LSB</span>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-xs font-mono text-left">
                            <thead>
                              <tr className="text-slate-400 border-b border-slate-800">
                                <th className="pb-2">Quotient</th>
                                <th className="pb-2">Next</th>
                                <th className="pb-2 text-right">Remainder</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60">
                              {conversions.conversionDetail.integerDivisionSteps.map((step, idx) => (
                                <tr key={idx} className="hover:bg-slate-800/30">
                                  <td className="py-1.5 text-slate-300 font-bold">{step.quotient} ÷ {targetBase}</td>
                                  <td className="py-1.5 text-slate-400">= {Math.floor(step.quotient / targetBase)}</td>
                                  <td className="py-1.5 text-right font-black text-cyan-300">
                                    {step.remainderDigit}
                                    {idx === conversions.conversionDetail.integerDivisionSteps.length - 1 && (
                                      <span className="text-[9px] text-amber-400 ml-1.5 font-bold uppercase">(MSB)</span>
                                    )}
                                    {idx === 0 && (
                                      <span className="text-[9px] text-slate-400 ml-1.5 font-bold uppercase">(LSB)</span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-300 border-b border-slate-800 pb-2">
                          <span>ভগ্নাংশের রূপান্তর: ধারাবাহিক গুণ (× {targetBase})</span>
                          <span className="text-[10px] text-cyan-400 font-mono">MSB → LSB</span>
                        </div>

                        {conversions.conversionDetail.fractionalMultiplicationSteps.length === 0 ? (
                          <p className="text-xs text-slate-400 italic py-4 text-center">
                            No fractional part present in input.
                          </p>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs font-mono text-left">
                              <thead>
                                <tr className="text-slate-400 border-b border-slate-800">
                                  <th className="pb-2">Fraction × Base</th>
                                  <th className="pb-2">Product</th>
                                  <th className="pb-2 text-right">Integer Carry</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/60">
                                {conversions.conversionDetail.fractionalMultiplicationSteps.map((step, idx) => (
                                  <tr key={idx} className="hover:bg-slate-800/30">
                                    <td className="py-1.5 text-slate-300">{step.fraction.toFixed(4)} × {targetBase}</td>
                                    <td className="py-1.5 text-slate-400">= {step.product.toFixed(4)}</td>
                                    <td className="py-1.5 text-right font-black text-indigo-300">
                                      {step.integerDigit}
                                      {idx === 0 && (
                                        <span className="text-[9px] text-amber-400 ml-1.5 font-bold uppercase">(MSB)</span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {(sourceBase === 2 || targetBase === 8 || targetBase === 16) && conversions.octGrouping && conversions.hexGrouping && (
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-4">
                      <div className="text-xs font-bold text-slate-300 border-b border-slate-800 pb-2">
                        Special HSC Grouping Rules (৩-বিট ও ৪-বিট বিভাজন নিয়ম):
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider block">
                            Binary ↔ Octal (3-bit Grouping: 4-2-1 Rule)
                          </span>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                            {conversions.octGrouping.intGroups.map((grp, i) => (
                              <div key={i} className="px-2 py-1 bg-slate-900 rounded border border-indigo-500/30 text-center">
                                <div className="text-slate-400 text-[10px]">{grp.bin}</div>
                                <div className="text-indigo-300 font-bold">{grp.digit}</div>
                              </div>
                            ))}
                            {conversions.octGrouping.fracGroups.length > 0 && (
                              <>
                                <span className="text-slate-500 font-black">.</span>
                                {conversions.octGrouping.fracGroups.map((grp, i) => (
                                  <div key={i} className="px-2 py-1 bg-slate-900 rounded border border-indigo-500/30 text-center">
                                    <div className="text-slate-400 text-[10px]">{grp.bin}</div>
                                    <div className="text-indigo-300 font-bold">{grp.digit}</div>
                                  </div>
                                ))}
                              </>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <span className="text-[11px] font-bold text-purple-400 uppercase tracking-wider block">
                            Binary ↔ Hexadecimal (4-bit Grouping: 8-4-2-1 Rule)
                          </span>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                            {conversions.hexGrouping.intGroups.map((grp, i) => (
                              <div key={i} className="px-2 py-1 bg-slate-900 rounded border border-purple-500/30 text-center">
                                <div className="text-slate-400 text-[10px]">{grp.bin}</div>
                                <div className="text-purple-300 font-bold">{grp.digit}</div>
                              </div>
                            ))}
                            {conversions.hexGrouping.fracGroups.length > 0 && (
                              <>
                                <span className="text-slate-500 font-black">.</span>
                                {conversions.hexGrouping.fracGroups.map((grp, i) => (
                                  <div key={i} className="px-2 py-1 bg-slate-900 rounded border border-purple-500/30 text-center">
                                    <div className="text-slate-400 text-[10px]">{grp.bin}</div>
                                    <div className="text-purple-300 font-bold">{grp.digit}</div>
                                  </div>
                                ))}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 2: NUMBER SYSTEM ARITHMETIC CALCULATOR (+, -, *, /)
         ========================================================================= */}
      {activeTab === "arithmetic" && (
        <div className="mt-8 space-y-8">
          {/* Controls Bar */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              {/* Base Selector */}
              <div className="md:col-span-3 space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Number System Base (ভিত্তি)
                </label>
                <select
                  id="calc-arith-base"
                  value={arithBase}
                  onChange={(e) => setArithBase(Number(e.target.value))}
                  className="w-full px-3 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
                >
                  {SUPPORTED_BASES.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Operation Selector (+, -, *, /) */}
              <div className="md:col-span-5 space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Operation (যোগ, বিয়োগ, গুণ, ভাগ)
                </label>
                <div className="grid grid-cols-4 gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-700">
                  <button
                    type="button"
                    id="op-btn-add"
                    onClick={() => setArithOp("+")}
                    className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1 transition cursor-pointer ${
                      arithOp === "+" ? "bg-cyan-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                  <button
                    type="button"
                    id="op-btn-sub"
                    onClick={() => setArithOp("-")}
                    className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1 transition cursor-pointer ${
                      arithOp === "-" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Minus className="h-3.5 w-3.5" /> Sub
                  </button>
                  <button
                    type="button"
                    id="op-btn-mul"
                    onClick={() => setArithOp("*")}
                    className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1 transition cursor-pointer ${
                      arithOp === "*" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <MultiplyIcon className="h-3.5 w-3.5" /> Mul
                  </button>
                  <button
                    type="button"
                    id="op-btn-div"
                    onClick={() => setArithOp("/")}
                    className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1 transition cursor-pointer ${
                      arithOp === "/" ? "bg-amber-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Divide className="h-3.5 w-3.5" /> Div
                  </button>
                </div>
              </div>

              {/* Operand 1 */}
              <div className="md:col-span-2 space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Number 1
                </label>
                <input
                  id="calc-input-num1"
                  type="text"
                  value={num1}
                  onChange={(e) => setNum1(e.target.value)}
                  placeholder={`Base ${arithBase}`}
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl font-mono text-white text-base focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                {!num1Validation.valid && (
                  <p className="text-[11px] text-rose-400 font-semibold">{num1Validation.error}</p>
                )}
              </div>

              {/* Operand 2 */}
              <div className="md:col-span-2 space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Number 2
                </label>
                <input
                  id="calc-input-num2"
                  type="text"
                  value={num2}
                  onChange={(e) => setNum2(e.target.value)}
                  placeholder={`Base ${arithBase}`}
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl font-mono text-white text-base focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                {!num2Validation.valid && (
                  <p className="text-[11px] text-rose-400 font-semibold">{num2Validation.error}</p>
                )}
              </div>
            </div>

            {/* Common Arithmetic Presets covering +, -, *, / */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800 text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wider">Quick Examples:</span>
              <button
                type="button"
                onClick={() => {
                  setArithBase(2);
                  setArithOp("+");
                  setNum1("1101.101");
                  setNum2("1011.011");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (1101.101)₂ + (1011.011)₂
              </button>
              <button
                type="button"
                onClick={() => {
                  setArithBase(16);
                  setArithOp("-");
                  setNum1("2A");
                  setNum2("1F");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (2A)₁₆ − (1F)₁₆
              </button>
              <button
                type="button"
                onClick={() => {
                  setArithBase(2);
                  setArithOp("*");
                  setNum1("1101");
                  setNum2("101");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (1101)₂ × (101)₂
              </button>
              <button
                type="button"
                onClick={() => {
                  setArithBase(16);
                  setArithOp("*");
                  setNum1("2A");
                  setNum2("12");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (2A)₁₆ × (12)₁₆
              </button>
              <button
                type="button"
                onClick={() => {
                  setArithBase(2);
                  setArithOp("/");
                  setNum1("11010");
                  setNum2("101");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (11010)₂ ÷ (101)₂
              </button>
              <button
                type="button"
                onClick={() => {
                  setArithBase(8);
                  setArithOp("/");
                  setNum1("74");
                  setNum2("6");
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono rounded border border-slate-700 transition cursor-pointer"
              >
                (74)₈ ÷ (6)₈
              </button>
            </div>
          </div>

          {/* Result & Step-by-Step Breakdown */}
          {arithmeticResult && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Result & Summary Card */}
              <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-3">
                    <span className="font-bold uppercase tracking-wider">
                      {arithmeticResult.type === "addition" && "Vertical Column Addition"}
                      {arithmeticResult.type === "subtraction" && "Vertical Column Subtraction"}
                      {arithmeticResult.type === "multiplication" && "Partial-Product Multiplication"}
                      {arithmeticResult.type === "division" && "Radix Division Output"}
                    </span>
                    <span className="font-mono text-cyan-400 font-bold">Base {arithBase}</span>
                  </div>

                  {/* Addition / Subtraction Vertical View */}
                  {(arithmeticResult.type === "addition" || arithmeticResult.type === "subtraction") && (
                    <div className="py-6 flex flex-col items-end font-mono text-xl sm:text-2xl space-y-2 select-all">
                      <div className="text-amber-400 text-xs sm:text-sm font-bold tracking-widest flex justify-end gap-1 w-full border-b border-dashed border-slate-800 pb-1">
                        <span className="text-slate-500 font-sans text-[10px] mr-auto">
                          {arithOp === "+" ? "Carry Row:" : "Borrow Row:"}
                        </span>
                        {arithmeticResult.type === "addition"
                          ? arithmeticResult.data.columns.map((c, i) => (
                              <span key={i} className="w-6 text-center">{c.carryIn > 0 ? c.carryIn : " "}</span>
                            ))
                          : arithmeticResult.data.columns.map((c, i) => (
                              <span key={i} className="w-6 text-center">{c.borrowOut > 0 ? c.borrowOut : " "}</span>
                            ))}
                      </div>

                      <div className="text-slate-200 tracking-wider">
                        ({num1.trim().toUpperCase()})<sub>{arithBase}</sub>
                      </div>

                      <div className="text-slate-200 tracking-wider flex items-center gap-2">
                        <span className="text-cyan-400 font-bold">{opSymbol}</span>
                        <span>({num2.trim().toUpperCase()})<sub>{arithBase}</sub></span>
                      </div>

                      <div className="w-full border-t-2 border-slate-600 my-1" />

                      <div className="text-cyan-300 font-black tracking-widest text-2xl sm:text-3xl">
                        ({arithmeticResult.data.result})<sub>{arithBase}</sub>
                      </div>
                    </div>
                  )}

                  {/* Multiplication Vertical Stack */}
                  {arithmeticResult.type === "multiplication" && (
                    <div className="py-6 flex flex-col items-end font-mono text-lg sm:text-xl space-y-2 select-all">
                      <div className="text-slate-200 tracking-wider">
                        ({num1.trim().toUpperCase()})<sub>{arithBase}</sub>
                      </div>
                      <div className="text-slate-200 tracking-wider flex items-center gap-2">
                        <span className="text-emerald-400 font-bold">×</span>
                        <span>({num2.trim().toUpperCase()})<sub>{arithBase}</sub></span>
                      </div>
                      <div className="w-full border-t border-slate-700 my-1" />
                      {arithmeticResult.data.partialSteps.map((step, idx) => (
                        <div key={idx} className="text-sm text-slate-300 flex items-center gap-2">
                          <span className="text-slate-500 text-xs font-sans">+{idx === 0 ? "" : ""}</span>
                          <span>{step.shiftedPartialBase}</span>
                        </div>
                      ))}
                      <div className="w-full border-t-2 border-slate-600 my-1" />
                      <div className="text-emerald-300 font-black tracking-widest text-2xl sm:text-3xl">
                        ({arithmeticResult.data.result})<sub>{arithBase}</sub>
                      </div>
                    </div>
                  )}

                  {/* Division Display */}
                  {arithmeticResult.type === "division" && (
                    <div className="py-6 space-y-4">
                      {arithmeticResult.data.error ? (
                        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-sm font-bold flex items-center gap-2">
                          <AlertCircle className="h-5 w-5 shrink-0" />
                          <span>{arithmeticResult.data.error}</span>
                        </div>
                      ) : (
                        <div className="space-y-3 font-mono">
                          <div className="flex items-center justify-between text-base text-slate-200">
                            <span className="text-slate-400 font-sans text-xs font-bold uppercase">Expression</span>
                            <span>
                              ({num1.trim().toUpperCase()})<sub>{arithBase}</sub> ÷ ({num2.trim().toUpperCase()})<sub>{arithBase}</sub>
                            </span>
                          </div>
                          <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-sans font-bold text-amber-400 uppercase">Exact Quotient</span>
                              <span className="text-2xl font-black text-amber-300">
                                ({arithmeticResult.data.quotient})<sub>{arithBase}</sub>
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-300 border-t border-slate-800 pt-2">
                              <span className="font-sans">Integer Quotient (ভাগফল):</span>
                              <span className="font-bold text-white">({arithmeticResult.data.integerQuotient})<sub>{arithBase}</sub></span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-300">
                              <span className="font-sans">Remainder (ভাগশেষ):</span>
                              <span className="font-bold text-cyan-300">({arithmeticResult.data.remainder})<sub>{arithBase}</sub></span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Decimal Cross-Verification Card */}
                {!(arithmeticResult.type === "division" && arithmeticResult.data.error) && (
                  <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        Decimal Equivalent Proof
                      </span>
                      <span className="text-emerald-400 font-mono">Verified</span>
                    </div>
                    <div className="font-mono text-slate-300 pt-1">
                      {arithmeticResult.data.dec1} {opSymbol} {arithmeticResult.data.dec2} ={" "}
                      <strong className="text-white font-bold">
                        {arithmeticResult.type === "addition" && arithmeticResult.data.decSum}
                        {arithmeticResult.type === "subtraction" && arithmeticResult.data.decDiff}
                        {arithmeticResult.type === "multiplication" && arithmeticResult.data.decProduct}
                        {arithmeticResult.type === "division" &&
                          (Number.isInteger(arithmeticResult.data.decQuotient)
                            ? arithmeticResult.data.decQuotient
                            : arithmeticResult.data.decQuotient.toFixed(6))}
                      </strong>
                      {" (Base 10)"}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Step-by-Step Breakdown Panel */}
              <div className="lg:col-span-7 bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Info className="h-4 w-4 text-indigo-400" />
                    {arithmeticResult.type === "addition" || arithmeticResult.type === "subtraction"
                      ? "Column-by-Column Radix Rules (স্তম্ভভিত্তিক ব্যাখ্যা)"
                      : arithmeticResult.type === "multiplication"
                      ? "Step-by-Step Partial Products (ধাপে ধাপে গুণ)"
                      : "Step-by-Step Long Division (ধাপে ধাপে ভাগ)"}
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">
                    Radix Base = {arithBase}
                  </span>
                </div>

                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {/* Addition & Subtraction Steps */}
                  {(arithmeticResult.type === "addition" || arithmeticResult.type === "subtraction") &&
                    arithmeticResult.data.columns.map((col, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-1.5 font-mono"
                      >
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="font-bold text-cyan-300">Column {col.col + 1}:</span>
                          <span className="text-slate-400">
                            Digits: [{col.digitA}] {opSymbol} [{col.digitB}]
                          </span>
                        </div>
                        <p className="text-slate-300 text-[11px] font-sans leading-relaxed">{col.explanation}</p>
                        <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px]">
                          <span className="text-slate-400">
                            Recorded Digit: <strong className="text-emerald-400 font-bold">{col.resDigit}</strong>
                          </span>
                          <span className="text-slate-400">
                            {"carryOut" in col ? `Carry Out: ${col.carryOut}` : `Borrow Out: ${col.borrowOut}`}
                          </span>
                        </div>
                      </div>
                    ))}

                  {/* Multiplication Steps */}
                  {arithmeticResult.type === "multiplication" &&
                    arithmeticResult.data.partialSteps.map((step) => (
                      <div
                        key={step.stepIndex}
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-1.5 font-mono"
                      >
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="font-bold text-emerald-300">
                            Step {step.stepIndex} (Multiplier digit: {step.multiplierDigit})
                          </span>
                          <span className="text-slate-400">Shift: {step.shift}</span>
                        </div>
                        <p className="text-slate-300 text-[11px] font-sans leading-relaxed">{step.explanation}</p>
                        <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px]">
                          <span className="text-slate-400">
                            Partial Product: <strong className="text-white">{step.partialProductBase}</strong>
                          </span>
                          <span className="text-emerald-400 font-bold">Aligned: {step.shiftedPartialBase}</span>
                        </div>
                      </div>
                    ))}

                  {/* Division Steps */}
                  {arithmeticResult.type === "division" &&
                    !arithmeticResult.data.error &&
                    arithmeticResult.data.steps.map((step) => (
                      <div
                        key={step.stepIndex}
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-1.5 font-mono"
                      >
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="font-bold text-amber-300">
                            Step {step.stepIndex} (Digit: {step.broughtDownDigit})
                          </span>
                          <span className="text-slate-400">Working: ({step.currentDividendBase})₍{arithBase}₎</span>
                        </div>
                        <p className="text-slate-300 text-[11px] font-sans leading-relaxed">{step.explanation}</p>
                        <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px]">
                          <span className="text-slate-400">
                            Quotient Digit: <strong className="text-amber-300">{step.quotientDigit}</strong>
                          </span>
                          <span className="text-cyan-300 font-bold">
                            Remainder: ({step.remainderBase})₍{arithBase}₎
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
