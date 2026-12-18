import React, { useState, useEffect } from "react";
import { Course, Student } from "../types";
import { COURSES } from "../data/coursesAndBooks";
import { Check, ClipboardList, CreditCard, Sparkles, Smartphone, ShieldCheck, Filter, GraduationCap, BookOpen } from "lucide-react";
import { addStudent } from "../lib/firestoreService";
import CourseChapterCurriculum from "./CourseChapterCurriculum";

interface CourseCatalogProps {
  onEnrollSuccess: (student: Student) => void;
  onNavigateToPortal: () => void;
}

export default function CourseCatalog({ onEnrollSuccess, onNavigateToPortal }: CourseCatalogProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>("hsc-ict-27");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [rollNo, setRollNo] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [newStudentInfo, setNewStudentInfo] = useState<Student | null>(null);

  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [selectedBatch, setSelectedBatch] = useState<string>("All");
  const [batchTime, setBatchTime] = useState<string>("5:00 PM - 6:00 PM (Evening Batch - 1 Hour)");

  const filteredCourses = COURSES.filter((course) => {
    const matchesYear = selectedYear === "All" || course.hscYears?.includes(selectedYear);
    const matchesBatch = selectedBatch === "All" || course.batches?.includes(selectedBatch);
    return matchesYear && matchesBatch;
  });

  // Auto-select first course of filtered list if current selection is not in filtered list
  useEffect(() => {
    const matchingCourses = COURSES.filter((course) => {
      const matchesYear = selectedYear === "All" || course.hscYears?.includes(selectedYear);
      const matchesBatch = selectedBatch === "All" || course.batches?.includes(selectedBatch);
      return matchesYear && matchesBatch;
    });
    if (matchingCourses.length > 0 && !matchingCourses.some(c => c.id === selectedCourseId)) {
      setSelectedCourseId(matchingCourses[0].id);
    }
  }, [selectedYear, selectedBatch]);

  const handleSubmitAdmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone) {
      alert("Please fill in your Name, Email, and Phone Number.");
      return;
    }

    setLoading(true);
    try {
      const course = COURSES.find((c) => c.id === selectedCourseId);
      let resolvedBatch = "";
      if (course && course.batches && course.batches.length > 0) {
        if (selectedBatch !== "All" && course.batches.includes(selectedBatch)) {
          resolvedBatch = selectedBatch;
        } else if (selectedYear !== "All") {
          const correspondingBatch = selectedYear.replace("HSC ", "Batch 20");
          if (course.batches.includes(correspondingBatch)) {
            resolvedBatch = correspondingBatch;
          } else {
            resolvedBatch = course.batches[0];
          }
        } else {
          resolvedBatch = course.batches[0];
        }
      }

      const studentData: Omit<Student, "id" | "createdAt"> = {
        name,
        email,
        phone,
        rollNo: rollNo || `S-${Math.floor(1000 + Math.random() * 9000)}`,
        admissionStatus: "Pending",
        enrolledCourseId: selectedCourseId,
        ...(resolvedBatch ? { batch: resolvedBatch } : {}),
        batchTime
      };

      const addedStudent = await addStudent(studentData);
      setNewStudentInfo(addedStudent);
      const courseFee = course?.fee || (resolvedBatch?.includes("28") ? 4500 : 3000);
      setSuccessMsg(`Admission requested successfully! Please complete your ${courseFee.toLocaleString()} BDT course fee payment.`);
      
      // Reset form
      setName("");
      setEmail("");
      setPhone("");
      setRollNo("");
      
      onEnrollSuccess(addedStudent);
    } catch (error) {
      console.error("Error submitting admission: ", error);
      alert("Failed to submit admission. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="courses-section" className="py-16 bg-slate-50 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-black rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 mb-3">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            Admissions Open 2026-2027
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Sazzad ICT High-Performance Courses
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Targeted academic admission programs for HSC 2027 and HSC 2028 batches with zero memorization.
          </p>
        </div>

        {/* Targeted Admission Quick Spotlight Banner for HSC 27 & HSC 28 */}
        <div className="max-w-4xl mx-auto mb-10 bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-indigo-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Academic Admissions On-going
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white">Two Academic Flagship ICT Programs</h3>
            <div className="text-xs sm:text-sm text-slate-300 max-w-xl space-y-1.5">
              <p>
                <strong className="text-cyan-400">Program-1 (HSC 2027):</strong> Full Revision & Model Test for Best Preparation Program 
                <span className="ml-2 inline-block px-2 py-0.5 bg-cyan-500/20 text-cyan-300 font-extrabold rounded border border-cyan-400/30 text-[11px]">Fee: 3,000 BDT</span>
              </p>
              <p>
                <strong className="text-indigo-400">Program-2 (HSC 2028):</strong> Full Course with Concept Clarification Method 
                <span className="ml-2 inline-block px-2 py-0.5 bg-indigo-500/20 text-indigo-300 font-extrabold rounded border border-indigo-400/30 text-[11px]">Fee: 4,500 BDT</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              onClick={() => { setSelectedYear("HSC 27"); setSelectedBatch("Batch 2027"); setSelectedCourseId("hsc-ict-27"); }}
              className={`px-4 py-3 rounded-xl font-black text-xs transition shadow-lg text-left ${
                selectedYear === "HSC 27" ? "bg-cyan-500 text-slate-950 shadow-cyan-500/30 scale-105" : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
              }`}
            >
              <div className="text-[10px] uppercase font-bold opacity-80">Program-1 • HSC 27 (3,000 BDT)</div>
              <div>Revision & Model Test</div>
            </button>
            <button
              onClick={() => { setSelectedYear("HSC 28"); setSelectedBatch("Batch 2028"); setSelectedCourseId("hsc-ict-28"); }}
              className={`px-4 py-3 rounded-xl font-black text-xs transition shadow-lg text-left ${
                selectedYear === "HSC 28" ? "bg-indigo-500 text-white shadow-indigo-500/30 scale-105" : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
              }`}
            >
              <div className="text-[10px] uppercase font-bold opacity-80">Program-2 • HSC 28 (4,500 BDT)</div>
              <div>Concept Clarification</div>
            </button>
          </div>
        </div>

        {/* Dropdown Filters for HSC Academic Year & Batch */}
        <div id="course-filter-container" className="max-w-4xl mx-auto mb-12 bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Academic Year Filter */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <label htmlFor="hsc-year-select" className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider leading-none mb-1">
                    Academic Year
                  </label>
                  <span className="text-sm font-black text-slate-800 leading-none">Filter by HSC Year</span>
                </div>
              </div>
              
              <div className="relative w-full sm:w-auto min-w-[180px]">
                <select
                  id="hsc-year-select"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full appearance-none bg-white border border-slate-200 hover:border-slate-300 text-slate-800 font-bold text-sm rounded-xl px-4 py-3 pr-10 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition cursor-pointer"
                >
                  <option value="All">All Years</option>
                  <option value="HSC 27">HSC 27 (2nd Year)</option>
                  <option value="HSC 28">HSC 28 (1st Year)</option>
                  <option value="HSC 26">HSC 26 (Senior Batch)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-500">
                  <Filter className="h-4 w-4 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Batch Filter */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-cyan-50 text-cyan-600 rounded-xl">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <label htmlFor="batch-select" className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider leading-none mb-1">
                    Student Batch
                  </label>
                  <span className="text-sm font-black text-slate-800 leading-none">Filter by Batch</span>
                </div>
              </div>
              
              <div className="relative w-full sm:w-auto min-w-[180px]">
                <select
                  id="batch-select"
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="w-full appearance-none bg-white border border-slate-200 hover:border-slate-300 text-slate-800 font-bold text-sm rounded-xl px-4 py-3 pr-10 focus:outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100 transition cursor-pointer"
                >
                  <option value="All">All Batches</option>
                  <option value="Batch 2027">Batch 2027</option>
                  <option value="Batch 2028">Batch 2028</option>
                  <option value="Batch 2026">Batch 2026</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-500">
                  <Filter className="h-4 w-4 text-slate-400" />
                </div>
              </div>
            </div>

          </div>

          {/* Active Filter Pill Indicators */}
          {(selectedYear !== "All" || selectedBatch !== "All") && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Filters:</span>
              {selectedYear !== "All" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold rounded-full">
                  Year: {selectedYear}
                  <button 
                    onClick={() => setSelectedYear("All")} 
                    className="hover:text-indigo-900 font-extrabold focus:outline-none ml-1 text-slate-400 hover:scale-110 transition"
                  >
                    ×
                  </button>
                </span>
              )}
              {selectedBatch !== "All" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-50 border border-cyan-100 text-cyan-700 text-xs font-bold rounded-full">
                  {selectedBatch}
                  <button 
                    onClick={() => setSelectedBatch("All")} 
                    className="hover:text-cyan-900 font-extrabold focus:outline-none ml-1 text-slate-400 hover:scale-110 transition"
                  >
                    ×
                  </button>
                </span>
              )}
              <button 
                onClick={() => { setSelectedYear("All"); setSelectedBatch("All"); }}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition underline underline-offset-2 ml-auto"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>

        {/* Course Cards Grid */}
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {filteredCourses.map((course) => {
              const isSelected = selectedCourseId === course.id;
              return (
                <div
                  key={course.id}
                  id={`course-card-${course.id}`}
                  className={`flex flex-col justify-between bg-white rounded-2xl p-6 sm:p-8 shadow-md border-2 transition-all duration-300 ${
                    isSelected 
                      ? "border-indigo-600 ring-2 ring-indigo-500/20" 
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {course.programNumber && (
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-black bg-indigo-600 text-white shadow-sm">
                            {course.programNumber}
                          </span>
                        )}
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          course.category === "Academic" 
                            ? "bg-cyan-100 text-cyan-800" 
                            : "bg-emerald-100 text-emerald-800"
                        }`}>
                          {course.category} Course
                        </span>
                        {course.admissionStatus && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            {course.admissionStatus}
                          </span>
                        )}
                      </div>
                      <span className="text-2xl font-black text-indigo-600">
                        {course.fee ? `${course.fee.toLocaleString()} BDT` : "4,500 BDT"}
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold text-slate-800 mt-4">{course.title}</h3>
                    {course.duration && (
                      <p className="text-slate-500 text-sm mt-1">Duration: {course.duration}</p>
                    )}
                    <p className="text-slate-600 text-sm mt-4 leading-relaxed">{course.description}</p>
                    
                    <div className="mt-6 border-t border-slate-100 pt-6">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Syllabus Highlights</h4>
                      <p className="text-slate-700 text-sm bg-slate-50 p-3 rounded-lg border border-slate-100 font-medium italic mb-4">
                        {course.syllabus}
                      </p>
                    </div>

                     <div className="space-y-2.5">
                      {course.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                          <Check className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    {/* Course Outline Section */}
                    {course.outline && course.outline.length > 0 && (
                      <div className="mt-6 border-t border-slate-100 pt-6">
                        <h4 className="text-xs font-extrabold text-indigo-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                          <ClipboardList className="h-4 w-4 text-indigo-500" />
                          {course.id === "hsc-ict-27" ? "Full Revision & Model Test Phase Plan" : "Concept Clarification Study Plan"}
                        </h4>
                        <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
                          {course.outline.map((out, oIdx) => (
                            <div key={oIdx} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-left">
                              <span className="inline-block px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold rounded-md mb-1.5 uppercase tracking-wide">
                                {out.month}
                              </span>
                              <h5 className="text-xs font-black text-slate-800 leading-tight mb-1">{out.topic}</h5>
                              <ul className="list-disc pl-3.5 space-y-0.5 text-[11px] text-slate-600">
                                {out.details.map((detail, dIdx) => (
                                  <li key={dIdx}>{detail}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                    <button
                      id={`select-course-${course.id}`}
                      onClick={() => setSelectedCourseId(course.id)}
                      className={`flex-1 py-3.5 px-4 rounded-xl font-bold text-sm sm:text-base transition flex items-center justify-center gap-2 cursor-pointer ${
                        isSelected 
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" 
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                    >
                      {isSelected ? "Selected for Admission" : "Enroll & Apply"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourseId(course.id);
                        document.getElementById("course-chapter-curriculum")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="py-3.5 px-4 rounded-xl font-bold text-sm bg-slate-900 hover:bg-slate-800 text-white transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <BookOpen className="h-4 w-4 text-cyan-400" />
                      Chapter &amp; Topic Syllabus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-xl mx-auto mb-16 px-6">
            <GraduationCap className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h4 className="text-lg font-bold text-slate-800">No Courses Found</h4>
            <p className="text-slate-500 text-sm mt-2 leading-relaxed">
              We couldn't find any courses matching your selected combination of Academic Year ({selectedYear}) and Batch ({selectedBatch}).
            </p>
            <button
              onClick={() => {
                setSelectedYear("All");
                setSelectedBatch("All");
              }}
              className="mt-6 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition shadow-md shadow-indigo-600/10"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Chapter-Wise, Topic-by-Topic Course Details Explorer (with Signed Number -> 2's Complement Concept in Ch 3) */}
        {(() => {
          const activeCourse = COURSES.find((c) => c.id === selectedCourseId) || filteredCourses[0] || COURSES[0];
          return (
            <CourseChapterCurriculum
              course={activeCourse}
              onApplyForCourse={() =>
                document.getElementById("admission-form-wrapper")?.scrollIntoView({ behavior: "smooth" })
              }
            />
          );
        })()}

        {/* Admission Form (Database & Payment Connected) */}
        <div id="admission-form-wrapper" className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-900 to-slate-900 p-6 sm:p-8 text-white relative">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
                  <ClipboardList className="h-8 w-8 text-cyan-400" />
                  Online Admission Desk
                </h3>
                <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-xl">
                  Fill out this quick form to instantly register in the Sazzad ICT database. Direct admission contact: <strong className="text-cyan-300 font-mono">Sohana Binte (01637029151)</strong>. Pay securely with <strong className="text-emerald-400">SSL COMMERZE</strong> to start learning.
                </p>
              </div>
              <div className="flex items-center gap-3 bg-slate-950/70 border border-emerald-500/40 p-2.5 rounded-2xl shrink-0">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-08-03_at_7.10.27_PM_2a8675d6.jpeg"
                  alt="WhatsApp Business QR Code"
                  className="h-16 w-16 rounded-xl object-cover border border-slate-700"
                />
                <div className="pr-2 text-left">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">WhatsApp QR</span>
                  <span className="text-xs font-bold text-white block">Scan to Chat</span>
                  <span className="text-[10px] text-slate-400 block">Admission Support</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {successMsg ? (
              <div className="text-center py-6 space-y-4">
                <div className="inline-flex p-3 bg-emerald-100 rounded-full text-emerald-600">
                  <ShieldCheck className="h-12 w-12" />
                </div>
                <h4 className="text-2xl font-bold text-emerald-700">Admission Applied!</h4>
                <p className="text-slate-600 max-w-lg mx-auto">
                  Hello, <strong className="text-slate-900">{newStudentInfo?.name}</strong>! Your roll is <strong className="text-slate-900">{newStudentInfo?.rollNo}</strong>. Your profile has been saved to Sazzad ICT's real-time database with a <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-800 text-xs font-bold rounded">Pending</span> status.
                </p>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl max-w-md mx-auto text-left">
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Registration Details</p>
                  <p className="text-sm text-slate-700"><strong>Enrolled In:</strong> {COURSES.find(c => c.id === newStudentInfo?.enrolledCourseId)?.title}</p>
                  {newStudentInfo?.batch && (
                    <p className="text-sm text-slate-700"><strong>Assigned Batch:</strong> {newStudentInfo.batch}</p>
                  )}
                  <p className="text-sm text-slate-700"><strong>Fee Due:</strong> {(COURSES.find(c => c.id === newStudentInfo?.enrolledCourseId)?.fee || (newStudentInfo?.batch?.includes("28") ? 4500 : 3000)).toLocaleString()} BDT</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                  <button
                    id="goto-portal-after-admission"
                    onClick={onNavigateToPortal}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-sm sm:text-base flex items-center justify-center gap-2"
                  >
                    <CreditCard className="h-5 w-5" />
                    Go to Portal & Pay Course Fee
                  </button>
                  <button
                    id="apply-another-admission"
                    onClick={() => {
                      setSuccessMsg(null);
                      setNewStudentInfo(null);
                    }}
                    className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-sm"
                  >
                    Apply for Another Student
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitAdmission} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Student's Full Name *</label>
                    <input
                      id="adm-input-name"
                      type="text"
                      required
                      placeholder="e.g. Sohana Binte"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 transition"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Active Email Address *</label>
                    <input
                      id="adm-input-email"
                      type="email"
                      required
                      placeholder="e.g. sohana.binte@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Mobile Phone Number (01xxxxxxxxx) *</label>
                    <input
                      id="adm-input-phone"
                      type="tel"
                      required
                      placeholder="e.g. 01637029151"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Optional Student Roll/ID No</label>
                    <input
                      id="adm-input-roll"
                      type="text"
                      placeholder="e.g. Roll 108 (or leave blank to auto-generate)"
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 transition"
                    />
                  </div>
                </div>

                <div className="bg-indigo-50/50 rounded-xl p-4 border border-indigo-100 flex items-start gap-3">
                  <Smartphone className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-slate-600">
                    <strong>Payment Gateway Details:</strong> We integrate official <strong className="text-indigo-600">SSL COMMERZE</strong>. Following database submission, you can pay via <strong>bKash</strong>, <strong>Nagad</strong>, <strong>Rocket</strong>, or <strong>Bank Card</strong> to instantly activate your student account.
                  </div>
                </div>

                {(() => {
                  const course = COURSES.find((c) => c.id === selectedCourseId);
                  let resolvedBatch = "";
                  if (course && course.batches && course.batches.length > 0) {
                    if (selectedBatch !== "All" && course.batches.includes(selectedBatch)) {
                      resolvedBatch = selectedBatch;
                    } else if (selectedYear !== "All") {
                      const correspondingBatch = selectedYear.replace("HSC ", "Batch 20");
                      if (course.batches.includes(correspondingBatch)) {
                        resolvedBatch = correspondingBatch;
                      } else {
                        resolvedBatch = course.batches[0];
                      }
                    } else {
                      resolvedBatch = course.batches[0];
                    }
                  }
                  if (!resolvedBatch) return null;
                  return (
                    <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      <div className="text-xs sm:text-sm text-slate-600">
                        Assigned Batch: <strong className="text-emerald-700">{resolvedBatch}</strong> <span className="text-slate-400 font-normal">(Automatically selected based on enrollment filters)</span>
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">HSC 27 & HSC 28 Batch Time (1 Hour Duration) *</label>
                  <select
                    value={batchTime}
                    onChange={(e) => setBatchTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 transition mb-2 bg-white"
                  >
                    <option value="3:00 PM - 4:00 PM (Afternoon Batch - 1 Hour)">3:00 PM - 4:00 PM (Afternoon Batch - 1 Hour)</option>
                    <option value="4:00 PM - 5:00 PM (Late Afternoon Batch - 1 Hour)">4:00 PM - 5:00 PM (Late Afternoon Batch - 1 Hour)</option>
                    <option value="5:00 PM - 6:00 PM (Evening Batch - 1 Hour)">5:00 PM - 6:00 PM (Evening Batch - 1 Hour)</option>
                    <option value="6:00 PM - 7:00 PM (Sunset Batch - 1 Hour)">6:00 PM - 7:00 PM (Sunset Batch - 1 Hour)</option>
                    <option value="7:00 PM - 8:00 PM (Night Prime Batch - 1 Hour)">7:00 PM - 8:00 PM (Night Prime Batch - 1 Hour)</option>
                    <option value="10:00 AM - 11:00 AM (Morning Special - 1 Hour)">10:00 AM - 11:00 AM (Morning Special - 1 Hour)</option>
                    <option value="Custom Time">Custom Time (Type below - 1 Hour)</option>
                  </select>
                  {batchTime === "Custom Time" || (batchTime && !batchTime.includes("PM") && !batchTime.includes("AM")) ? (
                    <input
                      type="text"
                      placeholder="Enter custom batch time e.g. 8:00 PM - 9:00 PM (1 Hour)"
                      onChange={(e) => setBatchTime(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 text-sm bg-white"
                    />
                  ) : null}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div className="text-sm text-slate-500">
                    Applying for: <strong className="text-indigo-600">{COURSES.find(c => c.id === selectedCourseId)?.title}</strong>
                  </div>
                  
                  <button
                    id="adm-submit-btn"
                    type="submit"
                    disabled={loading}
                    className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-lg text-sm sm:text-base shadow-md transition duration-150"
                  >
                    {loading ? "Registering Student..." : "Submit Application"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
