import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import { Student } from "../types";
import { 
  Award, Download, ShieldCheck, Mail, Phone, Calendar, 
  RefreshCw, User, CheckCircle, AlertCircle, BookOpen, Sparkles, MapPin,
  Eye, EyeOff, Lock, Unlock
} from "lucide-react";
import jsPDF from "jspdf";

interface DigitalStudentIDProps {
  student: Student;
  courseTitle: string;
}

export default function DigitalStudentID({ student, courseTitle }: DigitalStudentIDProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isPrivate, setIsPrivate] = useState<boolean>(false);

  // Generate QR Code containing structured student data on mount/change
  useEffect(() => {
    let active = true;
    const generateQR = async () => {
      try {
        const payload = JSON.stringify({
          id: student.id,
          roll: student.rollNo,
          name: student.name,
          course: courseTitle,
          status: student.admissionStatus,
          verifiedAt: new Date().toISOString().split("T")[0],
          issuer: "Sazzad ICT Learning HUB"
        });

        // Generate data URL for the image
        const url = await QRCode.toDataURL(payload, {
          width: 250,
          margin: 1.5,
          color: {
            dark: "#0f172a", // Slate 900
            light: "#ffffff"
          }
        });

        if (active) {
          setQrCodeUrl(url);
        }
      } catch (err) {
        console.error("Failed to generate QR Code", err);
      }
    };

    generateQR();
    return () => {
      active = false;
    };
  }, [student, courseTitle]);

  // Download PDF ID Card
  const downloadPDFCard = async () => {
    setIsGenerating(true);
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [85.6, 120] // Standard ID card size (slightly taller for style)
      });

      // Front Page Background
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 85.6, 120, "F");

      // Accent Gradient Header Banner
      doc.setFillColor(79, 70, 229); // indigo-600
      doc.rect(0, 0, 85.6, 25, "F");

      // Brand Text
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("SAZZAD ICT LEARNING HUB", 42.8, 10, { align: "center" });
      doc.setFontSize(6);
      doc.setFont("helvetica", "normal");
      doc.text("PREMIUM DIGITAL STUDENT PASS", 42.8, 14, { align: "center" });

      // Circular Border for Initials/Photo
      doc.setDrawColor(99, 102, 241); // indigo-500
      doc.setLineWidth(1);
      doc.setFillColor(30, 41, 59); // slate-800
      doc.ellipse(42.8, 38, 12, 12, "FD");

      // Initials Text
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      const initials = student.name.substring(0, 2).toUpperCase();
      doc.text(initials, 42.8, 42, { align: "center" });

      // Student Name
      doc.setFontSize(11);
      doc.text(student.name, 42.8, 56, { align: "center" });

      // Roll & Course
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(`Roll No: ${student.rollNo}`, 42.8, 62, { align: "center" });
      doc.text(`Course: ${courseTitle}`, 42.8, 67, { align: "center" });

      if (student.batch) {
        doc.text(`Batch: ${student.batch}`, 42.8, 72, { align: "center" });
      }

      // Status Badge
      const isActive = student.admissionStatus === "Active";
      if (isActive) {
        doc.setFillColor(16, 185, 129); // emerald-500
        doc.setTextColor(255, 255, 255);
      } else {
        doc.setFillColor(245, 158, 11); // amber-500
        doc.setTextColor(255, 255, 255);
      }
      doc.rect(27.8, 76, 30, 5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.text(
        `${student.admissionStatus.toUpperCase()} STUDENT`,
        42.8,
        79.5,
        { align: "center" }
      );

      // QR Code image
      if (qrCodeUrl) {
        doc.addImage(qrCodeUrl, "PNG", 30.3, 85, 25, 25);
      }

      // Footer brand details
      doc.setTextColor(100, 116, 139); // slate-500
      doc.setFont("helvetica", "normal");
      doc.setFontSize(5);
      doc.text("VERIFIABLE DIGITAL IDENTITY PASS", 42.8, 114, { align: "center" });
      doc.text("ISSUED BY MD SAZZAD HOSSAIN", 42.8, 116, { align: "center" });

      // Add Back Side to PDF
      doc.addPage();
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 85.6, 120, "F");

      // Back page title
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.text("TERMS & INSTRUCTIONS", 42.8, 12, { align: "center" });

      // Rules & Regulations
      doc.setTextColor(148, 163, 184); // slate-400
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      const terms = [
        "1. This card is non-transferable and remains the",
        "   property of Sazzad ICT Learning HUB.",
        "2. Keep this QR code secure. It is authorized to access",
        "   the live classrooms, logic labs and portal resources.",
        "3. Complete pending fees to avoid resource locks.",
        "4. In case of emergency or queries, feel free to contact",
        "   official helpline coordinates at 01725920977."
      ];
      let yOffset = 22;
      terms.forEach((term) => {
        doc.text(term, 8, yOffset);
        yOffset += 5;
      });

      // Signature line
      doc.setDrawColor(71, 85, 105); // slate-600
      doc.setLineWidth(0.3);
      doc.line(15, 85, 70, 85);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(255, 255, 255);
      doc.text("Md Sazzad Hossain", 42.8, 90, { align: "center" });
      doc.setFont("helvetica", "normal");
      doc.setTextColor(148, 163, 184);
      doc.text("Founder & CEO, Sazzad Learning HUB", 42.8, 93, { align: "center" });

      // Footer on back
      doc.setFontSize(5);
      doc.setTextColor(100, 116, 139);
      doc.text("System Verification ID: " + student.id.substring(0, 8).toUpperCase(), 42.8, 112, { align: "center" });

      doc.save(`Student_ID_${student.name.replace(/\s+/g, "_")}.pdf`);
    } catch (err) {
      console.error("Error generating PDF Card", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const initials = student.name.substring(0, 2).toUpperCase();

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            Digital Student ID
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Click Card to Flip / Scan QR code to verify</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Privacy Toggle Button */}
          <button
            onClick={() => setIsPrivate(!isPrivate)}
            className={`p-1.5 rounded-lg border transition flex items-center justify-center ${
              isPrivate 
                ? "bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-900 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900" 
                : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
            title={isPrivate ? "Show sensitive info" : "Hide sensitive info"}
          >
            {isPrivate ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
          
          <button
            onClick={() => setIsFlipped(!isFlipped)}
            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500"
            title="Flip ID Card"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 3D Card Container */}
      <div className="relative w-full flex justify-center items-center py-4">
        {/* Card Body with 3D Flip */}
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className="relative w-72 h-[410px] cursor-pointer"
          style={{
            perspective: "1000px"
          }}
        >
          <div 
            className="w-full h-full duration-700 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden bg-slate-950"
            style={{
              transformStyle: "preserve-3d",
              transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              transition: "transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)"
            }}
          >
            {/* FRONT SIDE */}
            <div 
              className="absolute inset-0 w-full h-full flex flex-col justify-between p-5 text-white"
              style={{
                backfaceVisibility: "hidden"
              }}
            >
              {/* Card Header */}
              <div className="relative">
                {/* Visual Accent */}
                <div className="absolute -top-5 -left-5 -right-5 h-24 bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-900 opacity-90 rounded-b-2xl" />
                
                <div className="relative pt-1 text-center space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-[9px] font-bold text-indigo-300 uppercase tracking-widest">
                    <Sparkles className="h-2.5 w-2.5 animate-pulse" /> Learning Hub Pass
                  </span>
                  <h4 className="text-sm font-black tracking-wide">SAZZAD ICT HUB</h4>
                  <p className="text-[9px] text-indigo-200 font-medium uppercase tracking-wider">Premium Digital Student ID</p>
                </div>
              </div>

              {/* Student Details and Avatar */}
              <div className="flex flex-col items-center text-center mt-12 space-y-3 z-10">
                {/* Round Avatar Container */}
                <div className="relative">
                  <div className="h-20 w-20 rounded-full bg-slate-900 border-2 border-indigo-500 flex items-center justify-center font-black text-2xl shadow-lg relative overflow-hidden">
                    {initials}
                  </div>
                  {/* Verified Icon badge */}
                  <span className="absolute bottom-0 right-0 p-1 bg-indigo-600 rounded-full border border-slate-950">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  </span>
                </div>

                <div className="space-y-1">
                  <h5 className="font-extrabold text-lg tracking-tight">{student.name}</h5>
                  <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-400">
                    <span className="font-semibold text-slate-300 flex items-center gap-1">
                      {isPrivate ? (
                        <>
                          <Lock className="h-3 w-3 text-amber-500 inline-block" />
                          Roll: ••••••••
                        </>
                      ) : (
                        `Roll: ${student.rollNo}`
                      )}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-300 truncate max-w-[130px]" title={courseTitle}>
                      {courseTitle}
                    </span>
                  </div>
                  {student.batch && (
                    <span className="inline-block px-2 py-0.5 bg-slate-900 border border-slate-800 rounded-md text-[10px] text-cyan-400 font-extrabold">
                      Batch: {student.batch}
                    </span>
                  )}
                </div>
              </div>

              {/* QR Code Container */}
              <div className="flex flex-col items-center justify-center space-y-2 pb-2">
                <div className="bg-white p-2 rounded-2xl shadow-md border border-slate-800 w-[110px] h-[110px] flex items-center justify-center overflow-hidden">
                  {qrCodeUrl ? (
                    <img 
                      src={qrCodeUrl} 
                      alt="Student Verification QR" 
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="h-4 w-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                  )}
                </div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  student.admissionStatus === "Active" 
                    ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400" 
                    : "bg-amber-500/15 border border-amber-500/30 text-amber-400 animate-pulse"
                }`}>
                  {student.admissionStatus === "Active" ? (
                    <CheckCircle className="h-3 w-3" />
                  ) : (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  {student.admissionStatus} ID
                </span>
              </div>

              {/* Verified Badge / Footer */}
              <div className="text-center border-t border-slate-800 pt-3 flex justify-between items-center text-[9px] text-slate-500">
                <span className="font-bold">VERIFIABLE</span>
                <span className="text-indigo-400 font-extrabold">SAZZADICT.TOP</span>
              </div>
            </div>

            {/* BACK SIDE */}
            <div 
              className="absolute inset-0 w-full h-full flex flex-col justify-between p-6 text-white"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)"
              }}
            >
              {/* Back Card Header */}
              <div className="space-y-1 text-center border-b border-slate-800 pb-3">
                <h4 className="text-xs font-black tracking-wider text-indigo-400 uppercase">Rules & Instructions</h4>
                <p className="text-[8px] text-slate-500">Sazzad ICT Learning HUB</p>
              </div>

              {/* Rules List */}
              <div className="space-y-3 my-auto text-[10px] text-slate-400 font-medium">
                <div className="flex items-start gap-2">
                  <span className="text-indigo-500 font-bold">1.</span>
                  <p>This digital pass represents official enrollment records at the Sazzad ICT Learning Hub database.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-indigo-500 font-bold">2.</span>
                  <p>Attendance is dynamically validated. Always present your QR code for login clearance.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-indigo-500 font-bold">3.</span>
                  <p>Keep your contact records up to date. Do not share your roll clearance keys with other candidates.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-indigo-500 font-bold">4.</span>
                  <p>Support queries or administrative updates are verified directly via CEO hotlines: <strong>01725920977</strong>.</p>
                </div>
              </div>

              {/* Official Signature and Bottom */}
              <div className="border-t border-slate-800 pt-4 text-center space-y-2">
                <div className="space-y-0.5">
                  <div className="h-6 w-32 mx-auto border-b border-slate-800 flex items-center justify-center">
                    <span className="text-slate-500 text-[10px] italic">Md Sazzad Hossain</span>
                  </div>
                  <p className="text-[9px] font-black tracking-wider text-slate-300">MD SAZZAD HOSSAIN</p>
                  <p className="text-[7px] text-slate-500 uppercase">Founder & CEO, ICT Learning HUB</p>
                </div>
                <div className="text-[8px] text-indigo-500/80 font-black tracking-widest uppercase flex items-center justify-center gap-1">
                  {isPrivate ? (
                    <>
                      <Lock className="h-2.5 w-2.5 text-amber-500" />
                      ID: ••••••••••
                    </>
                  ) : (
                    `ID: ${student.id.substring(0, 10).toUpperCase()}`
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Download Print Pass Action Button */}
      <button
        onClick={downloadPDFCard}
        disabled={isGenerating}
        className="w-full py-3 bg-slate-900 hover:bg-slate-850 dark:bg-slate-800 dark:hover:bg-slate-750 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition border border-slate-800"
      >
        {isGenerating ? (
          <>
            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Generating PDF Card...
          </>
        ) : (
          <>
            <Download className="h-4 w-4" />
            Download PDF ID Card
          </>
        )}
      </button>
    </div>
  );
}
