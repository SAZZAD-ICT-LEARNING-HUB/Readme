import React, { useState } from "react";
import { Student } from "../types";
import { addStudent } from "../lib/firestoreService";
import { Sparkles, Users, Phone, Mail, GraduationCap, ArrowRight, ShieldCheck, UserCheck, AlertCircle, KeyRound } from "lucide-react";

interface WelcomeGatewayProps {
  allStudents: Student[];
  onRegisterSuccess: (student: Student) => void;
  onLoginSuccess: (student: Student) => void;
  theme: "dark" | "light";
}

export default function WelcomeGateway({ allStudents, onRegisterSuccess, onLoginSuccess, theme }: WelcomeGatewayProps) {
  const [activeMode, setActiveMode] = useState<"register" | "login">("register");
  
  // Registration States
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regRole, setRegRole] = useState<"Student" | "Guardian">("Student");
  const [regCourse, setRegCourse] = useState("hsc-ict-27");
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  // Login States
  const [loginInput, setLoginInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Quick Account Helpers for testing
  const quickTestProfiles = [
    { label: "Sohana Binte (Active Student)", value: "01637029151" },
    { label: "Tasnia Rahman (Pending Admission)", value: "01812345678" }
  ];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");

    if (!regName.trim()) {
      setRegError("Please enter your full name.");
      return;
    }
    if (!regPhone.trim() || regPhone.trim().length < 11) {
      setRegError("Please enter a valid 11-digit mobile number.");
      return;
    }

    // Check if phone already registered
    const existing = allStudents.find(s => s.phone === regPhone.trim());
    if (existing) {
      setRegError("This mobile number is already registered. Please go to 'Sign In' instead.");
      return;
    }

    setRegLoading(true);
    try {
      // Determine default batch
      const batchName = 
        regCourse === "hsc-ict-27" ? "Batch 2027" :
        regCourse === "hsc-ict-28" ? "Batch 2028" :
        regCourse === "hsc-ict" ? "Batch 2027" : "Batch Alpha";
      
      const newStudentData = {
        name: regName.trim(),
        email: regEmail.trim() || `${regName.toLowerCase().replace(/[^a-z0-9]/g, "")}@example.com`,
        phone: regPhone.trim(),
        rollNo: `${regCourse.startsWith("hsc-ict") ? "HSC" : "TECH"}-REG-${Math.floor(1000 + Math.random() * 9000)}`,
        admissionStatus: "Active" as const,
        enrolledCourseId: regCourse,
        role: regRole,
        batch: batchName,
        internalNotes: [{ date: new Date().toISOString().split("T")[0], note: `Registered online as a ${regRole}. Free access granted.` }]
      };

      const created = await addStudent(newStudentData);
      onRegisterSuccess(created);
    } catch (err: any) {
      setRegError(err.message || "Failed to create registration profile. Please try again.");
    } finally {
      setRegLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    
    if (!loginInput.trim()) {
      setLoginError("Please enter your registered phone number or email.");
      return;
    }

    setLoginLoading(true);
    // Find student in local memory
    const found = allStudents.find(
      s => s.phone === loginInput.trim() || s.email.toLowerCase() === loginInput.trim().toLowerCase()
    );

    setTimeout(() => {
      setLoginLoading(false);
      if (found) {
        onLoginSuccess(found);
      } else {
        setLoginError("No registered student or guardian profile found with this phone/email. Check spelling or Register a new profile.");
      }
    }, 600);
  };

  return (
    <div className="relative w-full min-h-[85vh] py-12 px-4 flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Subtle background blur decoration */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative z-10 w-full max-w-md my-4">
        <div className={`border rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 ${
          theme === "dark" ? "bg-slate-900/95 border-slate-800" : "bg-white/95 border-slate-200"
        }`}>
        {/* Banner Slogan */}
        <div className="bg-gradient-to-r from-cyan-600 to-indigo-600 p-6 text-center text-white space-y-2 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/[0.05] pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative h-14 w-14 rounded-2xl overflow-hidden border border-cyan-400/30 shadow-md shadow-cyan-500/10 mb-3 shrink-0">
              <img
                src="/assets/aistudio/logo_9a2cc00c.jpg"
                alt="Sazzad ICT Learning HUB Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
              Sazzad ICT Learning HUB
            </h2>
            <p className="text-[11px] sm:text-xs text-cyan-100 font-semibold tracking-wider uppercase">
              #1 Premier ICT Academy in Joypurhat
            </p>
          </div>
        </div>

        {/* Toggle Mode Button Row */}
        <div className="flex border-b border-slate-800/20">
          <button
            onClick={() => { setActiveMode("register"); setRegError(""); }}
            className={`flex-1 py-4 text-xs sm:text-sm font-bold tracking-wide transition-all ${
              activeMode === "register"
                ? "border-b-2 border-indigo-500 text-indigo-500 bg-indigo-50/5"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Primary Registration
          </button>
          <button
            onClick={() => { setActiveMode("login"); setLoginError(""); }}
            className={`flex-1 py-4 text-xs sm:text-sm font-bold tracking-wide transition-all ${
              activeMode === "login"
                ? "border-b-2 border-indigo-500 text-indigo-500 bg-indigo-50/5"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Portal Sign In
          </button>
        </div>

        {/* Body Container */}
        <div className="p-6 sm:p-8 space-y-6">
          {activeMode === "register" ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="text-center space-y-1.5 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-[10px] font-black uppercase text-cyan-400 tracking-wider">
                  <Sparkles className="h-3 w-3 animate-spin text-cyan-400" />
                  Free Enrollment Gateway
                </span>
                <p className="text-[11px] text-slate-400 leading-normal max-w-xs mx-auto">
                  Complete this free primary registration as a student or guardian to explore study materials, textbook demos, and special lecture streams.
                </p>
              </div>

              {/* Name Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 block">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Enter your name (e.g., Sohana Binte)"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full pl-3 pr-4 py-2.5 rounded-xl border border-slate-700/60 bg-slate-950/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-200 text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Phone Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 block">Mobile Number (used for Sign In)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Phone className="h-4 w-4" />
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={11}
                    placeholder="01637029151"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/60 bg-slate-950/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-200 text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 block">Email Address (Optional)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="email"
                    placeholder="sohana.binte@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/60 bg-slate-950/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-200 text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Role Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 block">Registering As</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRegRole("Student")}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                      regRole === "Student"
                        ? "border-cyan-500 bg-cyan-950/20 text-cyan-400"
                        : "border-slate-800 bg-slate-900/20 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole("Guardian")}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                      regRole === "Guardian"
                        ? "border-indigo-500 bg-indigo-950/20 text-indigo-400"
                        : "border-slate-800 bg-slate-900/20 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Users className="h-4 w-4" />
                    Guardian / Parent
                  </button>
                </div>
              </div>

              {/* Course Tracks Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 block">Choose Target Program</label>
                <select
                  value={regCourse}
                  onChange={(e) => setRegCourse(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-700/60 bg-slate-950 text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm"
                >
                  <option value="hsc-ict-27">Program-1: HSC-27 ICT Full Revision & Model Test Program</option>
                  <option value="hsc-ict-28">Program-2: HSC-28 Full Course with Concept Clarification Method</option>
                  <option value="web-ai">Technical Track: Web Design & Development using AI</option>
                </select>
              </div>

              {regError && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-900/50 text-rose-400 text-xs flex items-start gap-2 animate-shake">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>{regError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={regLoading}
                className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-indigo-600/10 hover:scale-102"
              >
                {regLoading ? "Registering Profile..." : "Submit Free Registration"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="text-center space-y-1.5 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[10px] font-black uppercase text-indigo-400 tracking-wider">
                  <KeyRound className="h-3 w-3 text-indigo-400 animate-pulse" />
                  Secure Student Desk
                </span>
                <p className="text-[11px] text-slate-400 leading-normal max-w-xs mx-auto">
                  Enter your registered Email Address or 11-digit Mobile Number to load your personalized logical dashboard.
                </p>
              </div>

              {/* Login Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 block">Registered Mobile or Email</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <UserCheck className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 017XXXXXXXX or mail@domain.com"
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/60 bg-slate-950/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-200 text-xs sm:text-sm"
                  />
                </div>
              </div>

              {loginError && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-900/50 text-rose-400 text-xs flex items-start gap-2 animate-shake">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-indigo-600/10 hover:scale-102"
              >
                {loginLoading ? "Verifying Credentials..." : "Access My Dashboard"}
                <ArrowRight className="h-4 w-4" />
              </button>

              {/* Quick Login Assist */}
              <div className="border-t border-slate-800/20 pt-4 space-y-2">
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Demo Quick Login Assist:</span>
                <div className="flex flex-col gap-1.5">
                  {quickTestProfiles.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => { setLoginInput(p.value); setLoginError(""); }}
                      className="text-left text-[10px] sm:text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
                    >
                      <ArrowRight className="h-3 w-3 shrink-0" />
                      <span>Use {p.label} ({p.value})</span>
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
