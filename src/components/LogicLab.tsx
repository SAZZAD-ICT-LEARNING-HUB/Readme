import React, { useState } from "react";
import { Code2, Play, RefreshCw, Terminal, CheckCircle2, AlertTriangle, HelpCircle, FileCode, Database, Mic, MicOff, Save, Check, Binary, Sparkles } from "lucide-react";
import { Student } from "../types";
import { addInternalNote } from "../lib/firestoreService";
import ComplementProblemSolver from "./ComplementProblemSolver";

interface CodeChallenge {
  id: string;
  category: "HTML" | "C" | "SQL";
  title: string;
  description: string;
  initialCode: string;
  solutionKey: string;
  expectedOutput?: string;
  sampleInputs?: string;
}

const LAB_CHALLENGES: CodeChallenge[] = [
  {
    id: "html-basic",
    category: "HTML",
    title: "1. Build an HTML List & Heading",
    description: "Write an HTML code snippet containing an `<h1>` heading with the text 'Sazzad ICT' and an unordered list `<ul>` with two items: 'C Programming' and 'SQL Queries'.",
    initialCode: "<h1>Sazzad ICT</h1>\n<ul>\n  <li>C Programming</li>\n  <li>SQL Queries</li>\n</ul>",
    solutionKey: "Sazzad ICT"
  },
  {
    id: "c-loop",
    category: "C",
    title: "2. Even Numbers Loop (C Language)",
    description: "Write a C program loop to print even numbers from 2 to 10. (In C, we use `for(int i=2; i<=10; i+=2)` and print each with `printf` using newline `\\n`).",
    initialCode: "#include <stdio.h>\n\nint main() {\n    // Print even numbers 2 to 10\n    for(int i = 2; i <= 10; i += 2) {\n        printf(\"%d\\n\", i);\n    }\n    return 0;\n}",
    solutionKey: "2\n4\n6\n8\n10"
  },
  {
    id: "sql-select",
    category: "SQL",
    title: "3. Query Active Students (SQL/RDBMS)",
    description: "Execute a SELECT query to retrieve the names and statuses of all students from the `students` table where `admissionStatus` is 'Active'.",
    initialCode: "SELECT name, admissionStatus FROM students WHERE admissionStatus = 'Active';",
    solutionKey: "Active"
  }
];

interface LogicLabProps {
  currentStudent?: Student | null;
}

export default function LogicLab({ currentStudent }: LogicLabProps) {
  const [labMode, setLabMode] = useState<"compiler" | "complement">("compiler");
  const [selectedChallenge, setSelectedChallenge] = useState<CodeChallenge>(LAB_CHALLENGES[0]);
  const [code, setCode] = useState<string>(selectedChallenge.initialCode);
  const [output, setOutput] = useState<string>("");
  const [runStatus, setRunStatus] = useState<"idle" | "success" | "error">("idle");
  const [htmlPreview, setHtmlPreview] = useState<string>("");

  // Voice-to-Text Quick Note state
  const [voiceNoteText, setVoiceNoteText] = useState<string>("");
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isSavingNote, setIsSavingNote] = useState<boolean>(false);
  const [noteStatus, setNoteStatus] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const startVoiceRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError("Speech recognition is not supported in this browser. Please type your debugging notes below.");
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = true;
      recognition.continuous = true;

      recognition.onstart = () => {
        setIsRecording(true);
        setSpeechError(null);
      };

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setVoiceNoteText(prev => prev ? prev + " " + transcript : transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      (window as any).__activeSpeechRecognition = recognition;
      recognition.start();
    } catch (e) {
      setIsRecording(false);
      setSpeechError("Could not start microphone. Please check browser permissions.");
    }
  };

  const stopVoiceRecording = () => {
    if ((window as any).__activeSpeechRecognition) {
      try {
        (window as any).__activeSpeechRecognition.stop();
      } catch (e) {}
    }
    setIsRecording(false);
  };

  const saveQuickNoteToRecord = async () => {
    if (!voiceNoteText.trim()) return;
    if (!currentStudent) {
      setSpeechError("Please log in to your Student Portal first to save notes directly to your student record!");
      return;
    }
    setIsSavingNote(true);
    setSpeechError(null);
    try {
      const noteContent = `[Voice & Logic Lab - ${selectedChallenge.title}] ${voiceNoteText.trim()}`;
      await addInternalNote(currentStudent.id, noteContent);
      setNoteStatus("Successfully saved debugging note to your student record!");
      setVoiceNoteText("");
      setTimeout(() => setNoteStatus(null), 4000);
    } catch (e) {
      setSpeechError("Failed to save note to student record.");
    } finally {
      setIsSavingNote(false);
    }
  };

  // Simulated SQL state table
  const mockStudentsDb = [
    { id: "1", name: "Abir Hasan", rollNo: "HSC-2026-09", admissionStatus: "Active", course: "HSC ICT" },
    { id: "2", name: "Tasnia Rahman", rollNo: "TECH-2026-04", admissionStatus: "Pending", course: "Web Design & AI" },
    { id: "3", name: "Rakibul Islam", rollNo: "HSC-2026-22", admissionStatus: "Active", course: "HSC ICT" },
    { id: "4", name: "Sumi Akter", rollNo: "TECH-2026-07", admissionStatus: "Active", course: "Web Design & AI" }
  ];

  const handleChallengeChange = (challenge: CodeChallenge) => {
    setSelectedChallenge(challenge);
    setCode(challenge.initialCode);
    setOutput("");
    setHtmlPreview("");
    setRunStatus("idle");
  };

  const handleRunCode = () => {
    setOutput("Compiling and executing code...");
    setRunStatus("idle");

    setTimeout(() => {
      if (selectedChallenge.category === "HTML") {
        setHtmlPreview(code);
        if (code.toLowerCase().includes("sazzad ict") && code.toLowerCase().includes("ul") && code.toLowerCase().includes("li")) {
          setOutput("HTML rendered successfully! Page structures match Sazzad ICT standard.");
          setRunStatus("success");
        } else {
          setOutput("Render completed. Try adding heading <h1>Sazzad ICT</h1> and lists <li> tags for full score.");
          setRunStatus("error");
        }
      } 
      else if (selectedChallenge.category === "C") {
        if (code.includes("for") && (code.includes("i <= 10") || code.includes("i<=10")) && code.includes("i += 2")) {
          setOutput("Executing program...\n\nTerminal Output:\n2\n4\n6\n8\n10\n\nProcess returned 0 (0x0)\nExecution time: 0.015 s");
          setRunStatus("success");
        } else {
          setOutput("Compilation error: invalid loop termination or incorrect step size. Ensure you step by += 2 up to 10!");
          setRunStatus("error");
        }
      } 
      else if (selectedChallenge.category === "SQL") {
        const queryClean = code.trim().toLowerCase();
        if (queryClean.includes("select") && queryClean.includes("students") && queryClean.includes("active")) {
          const results = mockStudentsDb.filter(s => s.admissionStatus === "Active");
          const header = "NAME\t\t\tADMISSION_STATUS\n---------------------------------------\n";
          const rows = results.map(r => `${r.name.padEnd(20)}${r.admissionStatus}`).join("\n");
          setOutput(`${header}${rows}\n\n(3 row(s) returned)`);
          setRunStatus("success");
        } else {
          setOutput("SQL Syntax Error: Expected 'SELECT name, admissionStatus FROM students WHERE admissionStatus = 'Active';'");
          setRunStatus("error");
        }
      }
    }, 800);
  };

  return (
    <section id="logic-lab-section" className="py-16 bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold rounded-full uppercase tracking-wider">
            No Memorization • Only Logic
          </span>
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl mt-3">
            Sazzad ICT Interactive Coding & Logic Lab
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base">
            Master the structural pillars of Computer Science (HTML, C, SQL, and 1's & 2's Complement Digital Arithmetic) with zero memorization.
          </p>

          {/* Mode Switcher */}
          <div className="flex justify-center mt-6">
            <div className="inline-flex bg-slate-900 p-1.5 rounded-2xl border border-slate-800 shadow-xl gap-1">
              <button
                onClick={() => setLabMode("compiler")}
                className={`px-5 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
                  labMode === "compiler"
                    ? "bg-cyan-500 text-slate-950 shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Code2 className="h-4 w-4" />
                <span>C / HTML / SQL Compiler</span>
              </button>
              <button
                onClick={() => setLabMode("complement")}
                className={`px-5 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
                  labMode === "complement"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Binary className="h-4 w-4" />
                <span>১ ও ২-এর পরিপূরক সলভার</span>
              </button>
            </div>
          </div>
        </div>

        {labMode === "complement" ? (
          <ComplementProblemSolver currentStudent={currentStudent} />
        ) : (
          <>
            {/* Challenge Selection Menu */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {LAB_CHALLENGES.map((challenge) => {
                const isSelected = selectedChallenge.id === challenge.id;
                return (
                  <button
                    key={challenge.id}
                id={`challenge-tab-${challenge.id}`}
                onClick={() => handleChallengeChange(challenge)}
                className={`p-4 rounded-xl text-left border-2 transition ${
                  isSelected
                    ? "border-cyan-400 bg-slate-900 shadow-md shadow-cyan-500/10"
                    : "border-slate-800 hover:border-slate-700 bg-slate-900/40"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    challenge.category === "HTML" 
                      ? "bg-orange-950/40 text-orange-400 border border-orange-500/20"
                      : challenge.category === "C"
                        ? "bg-blue-950/40 text-blue-400 border border-blue-500/20"
                        : "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20"
                  }`}>
                    {challenge.category} Lab
                  </span>
                  {isSelected && <span className="h-2 w-2 rounded-full bg-cyan-400" />}
                </div>
                <h4 className="font-bold text-sm text-slate-100">{challenge.title}</h4>
              </button>
            );
          })}
        </div>

        {/* Workbench Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Editor and Description Column */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Description Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="font-bold text-base flex items-center gap-2 text-cyan-400">
                <FileCode className="h-5 w-5" />
                Problem Statement
              </h3>
              <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                {selectedChallenge.description}
              </p>
              
              <div className="mt-4 bg-slate-950 p-3.5 border border-slate-800 rounded-xl text-xs text-slate-400 flex items-start gap-2">
                <HelpCircle className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-200">Logical Tip:</strong> If you get stuck, look closely at sample code structures. In C programming, every program begins executing at the `main()` functional entry point.
                </div>
              </div>
            </div>

            {/* Code Editor Window */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-xl">
              <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-500" />
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-mono text-slate-400 ml-2">editor_workbench.{selectedChallenge.category.toLowerCase()}</span>
                </div>
                <button
                  id="reset-code-btn"
                  onClick={() => setCode(selectedChallenge.initialCode)}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition"
                  title="Reset code to initial"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <textarea
                id="logic-code-editor"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-72 bg-slate-900 text-cyan-100 font-mono text-xs sm:text-sm p-4 focus:outline-none resize-none leading-relaxed"
                spellCheck={false}
              />

              <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-500">Instructor: Md Sazzad Hossain</span>
                <button
                  id="run-code-btn"
                  onClick={handleRunCode}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm rounded-lg flex items-center gap-2 transition-all shadow-md shadow-indigo-600/10"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Run Script
                </button>
              </div>
            </div>

            {/* VOICE-TO-TEXT 'QUICK NOTE' & DEBUGGING JOURNAL */}
            <div className="bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                    <Mic className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Voice-to-Text Debugging Note & Journal</h4>
                    <p className="text-[11px] text-slate-400">Record your C programming thoughts & save directly to your student record</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isRecording ? (
                    <button
                      onClick={stopVoiceRecording}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 animate-pulse shadow-lg shadow-rose-600/20"
                    >
                      <MicOff className="h-3.5 w-3.5" />
                      Stop Recording
                    </button>
                  ) : (
                    <button
                      onClick={startVoiceRecording}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 transition shadow-md shadow-indigo-600/20"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      Start Voice Recording
                    </button>
                  )}
                </div>
              </div>

              {/* Textarea for transcription / notes */}
              <div className="space-y-2">
                <textarea
                  value={voiceNoteText}
                  onChange={(e) => setVoiceNoteText(e.target.value)}
                  placeholder="Speak or type your C programming debugging thoughts here (e.g., 'I notice the loop variable needs to increment by 2 to get even numbers...')..."
                  className="w-full h-24 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl p-3 text-xs sm:text-sm focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              {speechError && (
                <p className="text-xs text-rose-400 bg-rose-950/40 p-2.5 rounded-lg border border-rose-900/50">
                  {speechError}
                </p>
              )}

              {noteStatus && (
                <p className="text-xs text-emerald-400 bg-emerald-950/40 p-2.5 rounded-lg border border-emerald-900/50 flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" />
                  {noteStatus}
                </p>
              )}

              <div className="flex justify-between items-center pt-2">
                <span className="text-[10px] text-slate-400">
                  {currentStudent ? `Logged in as: ${currentStudent.name}` : "⚠️ Not logged in to Student Portal"}
                </span>
                <button
                  onClick={saveQuickNoteToRecord}
                  disabled={isSavingNote || !voiceNoteText.trim()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition shadow-md"
                >
                  <Save className="h-3.5 w-3.5" />
                  {isSavingNote ? "Saving..." : "Save to Student Record"}
                </button>
              </div>
            </div>

          </div>

          {/* Results Console Column */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Run Output Terminal */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col flex-1 min-h-[250px] shadow-xl">
              <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center gap-2">
                <Terminal className="h-4 w-4 text-slate-400" />
                <span className="text-xs font-mono text-slate-400">System Terminal Output</span>
              </div>

              <div className="bg-slate-900 p-4 font-mono text-xs text-slate-300 flex-1 whitespace-pre-wrap overflow-y-auto min-h-[160px]">
                {output || "Terminal stands ready. Click 'Run Script' above to compile code blocks..."}
              </div>

              {runStatus !== "idle" && (
                <div className={`p-4 border-t flex items-start gap-3 ${
                  runStatus === "success"
                    ? "bg-emerald-950/40 border-emerald-800 text-emerald-400"
                    : "bg-rose-950/40 border-rose-800 text-rose-400"
                }`}>
                  {runStatus === "success" ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                  )}
                  <div className="text-xs">
                    <strong className="block font-bold">{runStatus === "success" ? "Success!" : "Logical Incompleteness"}</strong>
                    <span className="opacity-90">
                      {runStatus === "success" 
                        ? "Congratulations! Your code runs with precise logical integrity." 
                        : "Review compiler guidelines. Test with sample structures to ensure valid output."}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Live HTML Preview Box */}
            {selectedChallenge.category === "HTML" && htmlPreview && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-64 shadow-xl">
                <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-orange-400" />
                  <span className="text-xs font-mono text-slate-400">Live Browser Renderer</span>
                </div>
                <div className="bg-white p-4 flex-1 overflow-auto text-slate-900 text-sm">
                  <div dangerouslySetInnerHTML={{ __html: htmlPreview }} />
                </div>
              </div>
            )}

            {/* SQL Static Reference DB info */}
            {selectedChallenge.category === "SQL" && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Database className="h-4 w-4 text-emerald-400" />
                  Reference DB: 'students' Table Schema
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[10px] font-mono text-slate-300">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500">
                        <th className="py-1">name (TEXT)</th>
                        <th className="py-1">admissionStatus (TEXT)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockStudentsDb.map((s, idx) => (
                        <tr key={idx} className="border-b border-slate-800/40">
                          <td className="py-1">{s.name}</td>
                          <td className="py-1">{s.admissionStatus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        </div>
      </>
    )}

  </div>
</section>
  );
}
