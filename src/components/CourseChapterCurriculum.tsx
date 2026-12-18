import React, { useState, useEffect } from "react";
import { Course, CourseChapter, CourseTopic } from "../types";
import { BookOpen, ChevronDown, ChevronRight, Binary, Layers, Calculator, CheckCircle2 } from "lucide-react";

interface CourseChapterCurriculumProps {
  course: Course;
  onApplyForCourse?: () => void;
}

function to8BitBinary(absVal: number): string {
  const clamped = Math.max(0, Math.min(127, Math.floor(Math.abs(absVal))));
  return clamped.toString(2).padStart(8, "0");
}

function invertBits(bin: string): string {
  return bin
    .split("")
    .map((b) => (b === "0" ? "1" : "0"))
    .join("");
}

function addOneToBinary(bin: string): string {
  const arr = bin.split("").map(Number);
  let carry = 1;
  for (let i = arr.length - 1; i >= 0; i--) {
    const sum = arr[i] + carry;
    arr[i] = sum % 2;
    carry = Math.floor(sum / 2);
  }
  return arr.join("");
}

function add8BitBinary(a: string, b: string): { sum: string; carryOut: boolean } {
  const res = new Array(8).fill("0");
  let carry = 0;
  for (let i = 7; i >= 0; i--) {
    const s = Number(a[i]) + Number(b[i]) + carry;
    res[i] = String(s % 2);
    carry = Math.floor(s / 2);
  }
  return { sum: res.join(""), carryOut: carry === 1 };
}

function formatGroupedBits(bin: string): string {
  return `${bin.slice(0, 4)} ${bin.slice(4)}`;
}

function TwosComplementSignedConcept() {
  const [signedInput, setSignedInput] = useState<number>(-19);
  const [minuend, setMinuend] = useState<number>(45);
  const [subtrahend, setSubtrahend] = useState<number>(28);
  const [mode, setMode] = useState<"representation" | "subtraction">("representation");

  const clampedVal = Math.max(-127, Math.min(127, Math.trunc(Number.isFinite(signedInput) ? signedInput : 0)));
  const isNegative = clampedVal < 0;
  const magnitude = Math.abs(clampedVal);
  const trueMagnitude8Bit = to8BitBinary(magnitude);
  const signMagnitude8Bit = (isNegative ? "1" : "0") + trueMagnitude8Bit.slice(1);
  const onesComp = isNegative ? invertBits(trueMagnitude8Bit) : trueMagnitude8Bit;
  const twosComp = isNegative ? addOneToBinary(onesComp) : trueMagnitude8Bit;

  // Subtraction example A - B = A + (-B via 2's complement)
  const safeA = Math.max(0, Math.min(127, Math.trunc(Number.isFinite(minuend) ? minuend : 0)));
  const safeB = Math.max(0, Math.min(127, Math.trunc(Number.isFinite(subtrahend) ? subtrahend : 0)));
  const binA = to8BitBinary(safeA);
  const binB = to8BitBinary(safeB);
  const onesB = invertBits(binB);
  const twosNegB = addOneToBinary(onesB);
  const { sum: subSumBin, carryOut } = add8BitBinary(binA, twosNegB);
  const diffResult = safeA - safeB;
  const isDiffNeg = subSumBin[0] === "1";
  const diffMagBin = isDiffNeg ? addOneToBinary(invertBits(subSumBin)) : subSumBin;

  return (
    <div className="mt-4 rounded-2xl border border-indigo-200 bg-slate-900 text-white p-5 sm:p-6 space-y-5 shadow-md">
      {/* Top Concept Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-extrabold uppercase tracking-wider">
            <Binary className="h-4 w-4" />
            Topic Concept · Signed Number (চিহ্নযুক্ত সংখ্যা)
          </div>
          <h5 className="text-lg font-extrabold text-white mt-1">
            Concept of 2&apos;s Complement (২-এর পরিপূরক পদ্ধতি)
          </h5>
        </div>

        <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode("representation")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              mode === "representation"
                ? "bg-cyan-500 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Signed Representation
          </button>
          <button
            type="button"
            onClick={() => setMode("subtraction")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              mode === "subtraction"
                ? "bg-indigo-500 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            A - B Worked Example
          </button>
        </div>
      </div>

      {/* 3-Card Conceptual Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
          <div className="text-xs font-extrabold text-cyan-400">1. Sign-Magnitude (প্রকৃত মান)</div>
          <p className="text-xs text-slate-300 leading-relaxed">
            In an 8-bit register, Bit 7 (MSB) is reserved as the <strong>Sign Bit</strong> (<code className="text-emerald-400">0 = +</code>, <code className="text-rose-400">1 = -</code>), and the remaining 7 bits store magnitude. Limitation: produces two zeros (<code className="text-slate-200">+0</code> and <code className="text-slate-200">-0</code>).
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
          <div className="text-xs font-extrabold text-indigo-400">2. 1&apos;s Complement (১-এর পরিপূরক)</div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Obtained by inverting every bit of the positive binary number (<code className="text-cyan-300">0 → 1</code> and <code className="text-cyan-300">1 → 0</code>). Still retains the dual-zero issue (<code className="text-slate-200">00000000</code> and <code className="text-slate-200">11111111</code>).
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/30 space-y-2">
          <div className="text-xs font-extrabold text-emerald-400">3. 2&apos;s Complement (২-এর পরিপূরক)</div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Defined as <strong>1&apos;s Complement + 1</strong>. Gives a single unique zero and allows digital circuits to perform subtraction through addition: <code className="text-emerald-300">A - B = A + (-B)</code>.
          </p>
        </div>
      </div>

      {/* Interactive Signed Number Explorer */}
      {mode === "representation" ? (
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h6 className="text-sm font-bold text-white flex items-center gap-2">
                <Calculator className="h-4 w-4 text-cyan-400" />
                Interactive 8-Bit Signed Number Visualizer
              </h6>
              <p className="text-xs text-slate-400 mt-0.5">
                Pick a preset or enter any decimal (-127 to +127) to inspect Sign Bit, 1&apos;s Complement, and 2&apos;s Complement.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[-19, -12, -28, -45, 25].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSignedInput(preset)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                    clampedVal === preset
                      ? "bg-cyan-500 text-slate-950 border-cyan-400"
                      : "bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500"
                  }`}
                >
                  {preset > 0 ? `+${preset}` : preset}
                </button>
              ))}
              <input
                type="number"
                min={-127}
                max={127}
                aria-label="Signed decimal input"
                value={signedInput}
                onChange={(e) => setSignedInput(Number(e.target.value))}
                className="w-20 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[11px] font-sans font-bold text-slate-400">
                1. +{magnitude} (8-Bit Binary)
              </div>
              <div className="text-sm font-bold text-cyan-300">{formatGroupedBits(trueMagnitude8Bit)}</div>
              <div className="text-[11px] font-sans text-slate-400">Base magnitude before sign</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[11px] font-sans font-bold text-slate-400">
                2. Sign-Magnitude ({clampedVal >= 0 ? `+${clampedVal}` : clampedVal})
              </div>
              <div className="text-sm font-bold">
                <span className={isNegative ? "text-rose-400 underline" : "text-emerald-400 underline"}>
                  {signMagnitude8Bit[0]}
                </span>
                <span className="text-slate-200">{formatGroupedBits(signMagnitude8Bit).slice(1)}</span>
              </div>
              <div className="text-[11px] font-sans text-slate-400">
                MSB Sign Bit = {isNegative ? "1 (Negative)" : "0 (Positive)"}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[11px] font-sans font-bold text-slate-400">
                3. 1&apos;s Complement
              </div>
              <div className="text-sm font-bold text-indigo-300">{formatGroupedBits(onesComp)}</div>
              <div className="text-[11px] font-sans text-slate-400">
                {isNegative ? "All 8 bits inverted (0 ↔ 1)" : "Same as positive binary"}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-emerald-500/40 space-y-1">
              <div className="text-[11px] font-sans font-bold text-emerald-400">
                4. 2&apos;s Complement (Final)
              </div>
              <div className="text-sm font-bold text-emerald-300">{formatGroupedBits(twosComp)}</div>
              <div className="text-[11px] font-sans text-slate-300">
                {isNegative ? "1's Complement + 1" : "Positive needs no complement"}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h6 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Subtraction via 2&apos;s Complement Addition: A - B = A + (-B)
              </h6>
              <p className="text-xs text-slate-400 mt-0.5">
                Standard HSC Board CQ format: compute {safeA} - {safeB} inside an 8-bit register.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-400 font-bold">A:</label>
              <input
                type="number"
                min={0}
                max={127}
                value={minuend}
                onChange={(e) => setMinuend(Number(e.target.value))}
                className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
              />
              <label className="text-xs text-slate-400 font-bold">B:</label>
              <input
                type="number"
                min={0}
                max={127}
                value={subtrahend}
                onChange={(e) => setSubtrahend(Number(e.target.value))}
                className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 font-mono space-y-1.5">
              <div className="text-slate-400 font-sans font-bold mb-1">Step 1 & 2: Binary & 2&apos;s Complement of (-{safeB})</div>
              <div className="flex justify-between">
                <span className="text-slate-400">+{safeA} (8-bit):</span>
                <span className="text-cyan-300">{formatGroupedBits(binA)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">+{safeB} (8-bit):</span>
                <span className="text-slate-300">{formatGroupedBits(binB)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">1&apos;s Comp of {safeB}:</span>
                <span className="text-indigo-300">{formatGroupedBits(onesB)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-1">
                <span className="text-emerald-400 font-bold">-{safeB} (2&apos;s Comp):</span>
                <span className="text-emerald-300 font-bold">{formatGroupedBits(twosNegB)}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 font-mono space-y-1.5">
              <div className="text-slate-400 font-sans font-bold mb-1">Step 3: Binary Addition & Sign Bit Check</div>
              <div className="flex justify-between">
                <span className="text-slate-400">+{safeA}:</span>
                <span className="text-cyan-300">{formatGroupedBits(binA)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">+ (-{safeB}):</span>
                <span className="text-emerald-300">{formatGroupedBits(twosNegB)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-700 pt-1">
                <span className="text-white font-bold">Sum:</span>
                <span className="text-amber-300 font-bold">
                  {carryOut ? "(1) " : ""}
                  {formatGroupedBits(subSumBin)}
                </span>
              </div>
              <div className="font-sans text-[11px] text-slate-300 pt-1">
                {carryOut ? "Overflow 9th carry bit (1) is discarded. " : "No carry out. "}
                Sign Bit (MSB) = <strong>{subSumBin[0]}</strong> ({isDiffNeg ? "Negative" : "Positive"}) → Result ={" "}
                <strong className="text-emerald-400">
                  {diffResult} ({formatGroupedBits(diffMagBin)})
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CourseChapterCurriculum({ course, onApplyForCourse }: CourseChapterCurriculumProps) {
  const chapters: CourseChapter[] = course.chapters || [];
  const [selectedChapterNo, setSelectedChapterNo] = useState<number>(chapters[0]?.chapterNo || 1);
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  // Sync default chapter/topic when switching courses; if Chapter 3 exists, keep current or reset cleanly
  useEffect(() => {
    if (chapters.length === 0) return;
    const stillExists = chapters.some((ch) => ch.chapterNo === selectedChapterNo);
    const nextChapter = stillExists ? chapters.find((ch) => ch.chapterNo === selectedChapterNo)! : chapters[0];
    setSelectedChapterNo(nextChapter.chapterNo);
    setExpandedTopicId(nextChapter.topics[0]?.id || null);
  }, [course.id]);

  if (chapters.length === 0) return null;

  const activeChapter = chapters.find((ch) => ch.chapterNo === selectedChapterNo) || chapters[0];

  const handleSelectChapter = (chapter: CourseChapter) => {
    setSelectedChapterNo(chapter.chapterNo);
    // Default expand Signed Number topic inside Chapter 3 or first topic otherwise
    const signedTopic = chapter.topics.find((t) => t.interactiveConcept === "twos-complement");
    setExpandedTopicId(signedTopic ? signedTopic.id : chapter.topics[0]?.id || null);
  };

  return (
    <div id="course-chapter-curriculum" className="max-w-7xl mx-auto mb-16 bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Header Bar */}
      <div className="bg-slate-900 text-white px-6 py-6 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-extrabold uppercase tracking-wider">
            <Layers className="h-4 w-4" />
            Course Details · Chapter-Wise & Topic-by-Topic Syllabus
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            {course.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">
            Select any chapter below to inspect each topic sequentially, including Signed Numbers &amp; 2&apos;s Complement inside Chapter 3.
          </p>
        </div>
        {onApplyForCourse && (
          <button
            type="button"
            onClick={onApplyForCourse}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl transition shrink-0 self-start lg:self-auto cursor-pointer"
          >
            Enroll in This Course
          </button>
        )}
      </div>

      {/* Chapter Selector Strip */}
      <div className="bg-slate-100 border-b border-slate-200 px-4 sm:px-8 py-3 flex flex-wrap gap-2">
        {chapters.map((chapter) => {
          const isActive = chapter.chapterNo === activeChapter.chapterNo;
          return (
            <button
              key={chapter.chapterNo}
              type="button"
              id={`chapter-tab-${chapter.chapterNo}`}
              onClick={() => handleSelectChapter(chapter)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center gap-2 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200"
              }`}
            >
              <span className={`font-extrabold ${isActive ? "text-cyan-200" : "text-indigo-600"}`}>
                Ch {chapter.chapterNo}
              </span>
              <span className="truncate max-w-[200px]">{chapter.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Chapter Topic-by-Topic Body */}
      <div className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h4 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-indigo-600 shrink-0" />
              Chapter {activeChapter.chapterNo}: {activeChapter.title}
            </h4>
            {activeChapter.bnTitle && (
              <p className="text-sm font-semibold text-indigo-700 mt-0.5">{activeChapter.bnTitle}</p>
            )}
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{activeChapter.summary}</p>
          </div>
          <span className="text-xs font-bold text-slate-500 shrink-0">
            {activeChapter.topics.length} Structured Topics
          </span>
        </div>

        {/* Topic List */}
        <div className="space-y-3">
          {activeChapter.topics.map((topic: CourseTopic, index: number) => {
            const isExpanded = expandedTopicId === topic.id;
            const hasTwosComplement = topic.interactiveConcept === "twos-complement";
            return (
              <div
                key={topic.id}
                id={`topic-item-${topic.id}`}
                className={`rounded-2xl border transition-all ${
                  isExpanded
                    ? "border-indigo-300 bg-indigo-50/30 shadow-sm"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <span className="h-8 w-8 rounded-lg bg-slate-900 text-white text-xs font-black flex items-center justify-center shrink-0">
                      {activeChapter.chapterNo}.{index + 1}
                    </span>
                    <div>
                      <div className="text-sm sm:text-base font-bold text-slate-900 flex flex-wrap items-center gap-2">
                        <span>{topic.title}</span>
                        {hasTwosComplement && (
                          <span className="text-[11px] font-extrabold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                            Includes 2&apos;s Complement Concept Lab
                          </span>
                        )}
                      </div>
                      {topic.bnTitle && (
                        <div className="text-xs font-medium text-slate-600 mt-0.5">{topic.bnTitle}</div>
                      )}
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="h-5 w-5 text-indigo-600 shrink-0" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-3">
                    {topic.conceptSummary && (
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-white p-3.5 rounded-xl border border-slate-200">
                        {topic.conceptSummary}
                      </p>
                    )}

                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                      {topic.subtopics.map((sub, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 bg-white px-3.5 py-2.5 rounded-xl border border-slate-100"
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{sub}</span>
                        </li>
                      ))}
                    </ul>

                    {hasTwosComplement && <TwosComplementSignedConcept />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
