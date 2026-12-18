import React from "react";
import { BookOpen, GraduationCap, Code, Shield, Menu, X, HelpCircle, Award, Sun, Moon, Globe, Landmark, Calculator } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  studentLoggedIn: boolean;
  onLogout: () => void;
  adminLoggedIn: boolean;
  onAdminLogout: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  language: "en" | "bn";
  onToggleLanguage: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  studentLoggedIn,
  onLogout,
  adminLoggedIn,
  onAdminLogout,
  theme,
  onToggleTheme,
  language,
  onToggleLanguage
}: HeaderProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const navItems = [
    { id: "home", label: language === "bn" ? "হোম" : "Home", icon: GraduationCap },
    { id: "converter", label: language === "bn" ? "কনভার্টার" : "Converter Calc", icon: Calculator },
    { id: "gov-portal", label: language === "bn" ? "সরকারি বোর্ড ও বিসিসি" : "Gov & Board Hub", icon: Landmark },
    { id: "achievers", label: language === "bn" ? "ফলাফল ও GPA" : "Results & GPA", icon: Award },
    { id: "xi-admission", label: language === "bn" ? "একাদশ ভর্তি" : "XI Admission", icon: GraduationCap },
    { id: "qna", label: language === "bn" ? "এআই স্টুডিও" : "AI Q&A", icon: HelpCircle },
    { id: "courses", label: language === "bn" ? "কোর্সসমূহ" : "Courses", icon: BookOpen },
    { id: "books", label: language === "bn" ? "বই ও লেখক" : "Books & Writers", icon: BookOpen },
    { id: "lab", label: language === "bn" ? "কোড ল্যাব" : "Code Lab", icon: Code },
    { id: "portal", label: language === "bn" ? "পোর্টাল" : "Portal", icon: GraduationCap },
    { id: "admin", label: adminLoggedIn ? "CEO" : (language === "bn" ? "সিইও" : "CEO Admin"), icon: Shield },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 h-20">
          
          {/* Logo & Slogan */}
          <div className="flex-shrink-0 flex flex-col justify-center">
            <div className="navbar-brand flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab("home")} id="navbar-brand-container">
              <div className="relative h-11 w-11 rounded-xl overflow-hidden border border-cyan-500/30 shadow-md shadow-cyan-500/10 shrink-0">
                <img
                  src="/assets/aistudio/logo_9a2cc00c.jpg"
                  alt="Sazzad ICT Learning HUB Logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base sm:text-lg md:text-xl tracking-tight bg-gradient-to-r from-cyan-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent leading-tight">
                  Sazzad ICT Learning HUB
                </span>
                <span className="text-[10px] sm:text-xs text-cyan-400 font-bold tracking-wider leading-tight">
                  #1 Premier ICT Academy in Joypurhat
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`whitespace-nowrap flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/80"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {item.label}
                </button>
              );
            })}
            
            {/* Quick Session State Controls */}
            {studentLoggedIn && (
              <button
                id="header-logout-student"
                onClick={onLogout}
                className="px-3 py-1.5 ml-2 text-xs font-bold text-rose-400 border border-rose-500/30 rounded-md hover:bg-rose-500/10 transition"
              >
                Log Out
              </button>
            )}
            {adminLoggedIn && (
              <button
                id="header-logout-admin"
                onClick={onAdminLogout}
                className="px-3 py-1.5 ml-2 text-xs font-bold text-yellow-400 border border-yellow-500/30 rounded-md hover:bg-yellow-500/10 transition"
              >
                CEO Signout
              </button>
            )}
            {/* Language Toggle Button */}
            <button
              onClick={onToggleLanguage}
              id="language-toggle-desktop"
              className="px-2.5 py-1.5 ml-2 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              title="Switch Language / ভাষা পরিবর্তন করুন"
            >
              <Globe className="h-3.5 w-3.5 text-cyan-400" />
              <span>{language === "bn" ? "English" : "বাংলা"}</span>
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              id="theme-toggle-desktop"
              className="p-2 ml-2 text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center"
              aria-label="Toggle Theme"
              title={theme === "dark" ? "Switch to daytime high-contrast light mode" : "Switch to nighttime dark mode"}
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5 text-amber-400 animate-pulse" />
              ) : (
                <Moon className="h-5 w-5 text-indigo-600" />
              )}
            </button>
          </nav>

          {/* Mobile Language Toggle + Theme Toggle + Menu Button */}
          <div className="xl:hidden flex items-center gap-1.5">
            <button
              onClick={onToggleLanguage}
              id="language-toggle-mobile"
              className="px-2 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 rounded-md text-xs font-bold flex items-center gap-1"
            >
              <Globe className="h-3 w-3" />
              <span>{language === "bn" ? "EN" : "বাংলা"}</span>
            </button>
            <button
              onClick={onToggleTheme}
              id="theme-toggle-mobile-top"
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-md focus:outline-none cursor-pointer"
              aria-label="Toggle Theme"
              title={theme === "dark" ? "Switch to daytime high-contrast light mode" : "Switch to nighttime dark mode"}
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5 text-amber-400 animate-pulse" />
              ) : (
                <Moon className="h-5 w-5 text-indigo-500" />
              )}
            </button>
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="xl:hidden bg-slate-900 border-b border-slate-800 px-2 pt-2 pb-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-nav-btn-${item.id}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-base font-medium transition ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
          
          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2 px-4">
            <button
              onClick={() => {
                onToggleTheme();
                setIsOpen(false);
              }}
              id="mobile-menu-theme-toggle"
              className="w-full flex items-center justify-between py-2.5 px-3 text-sm font-semibold text-slate-300 bg-slate-800/50 hover:bg-slate-800 rounded-md transition cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400 animate-pulse" /> : <Moon className="h-4 w-4 text-indigo-400" />}
                Theme (থিম পরিবর্তন)
              </span>
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider">
                {theme === "dark" ? "Dark Mode" : "Light Mode"}
              </span>
            </button>
            {studentLoggedIn && (
              <button
                id="mobile-logout-student"
                onClick={() => {
                  onLogout();
                  setIsOpen(false);
                }}
                className="w-full text-center py-2 text-sm font-bold text-rose-400 bg-rose-950/20 border border-rose-500/20 rounded-md"
              >
                Log Out Student
              </button>
            )}
            {adminLoggedIn && (
              <button
                id="mobile-logout-admin"
                onClick={() => {
                  onAdminLogout();
                  setIsOpen(false);
                }}
                className="w-full text-center py-2 text-sm font-bold text-yellow-400 bg-yellow-950/20 border border-yellow-500/20 rounded-md"
              >
                Log Out Admin (CEO)
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
