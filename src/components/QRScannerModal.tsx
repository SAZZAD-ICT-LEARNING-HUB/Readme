import React, { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Student } from "../types";
import { 
  X, Camera, RefreshCw, Upload, CheckCircle, AlertTriangle, ShieldCheck, 
  User, BookOpen, Clock, RefreshCw as LoopIcon, FileText
} from "lucide-react";

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  allStudents: Student[];
  onLoginSuccess?: (student: Student) => void;
  title?: string;
}

export default function QRScannerModal({ 
  isOpen, 
  onClose, 
  allStudents, 
  onLoginSuccess,
  title = "Digital Student ID Scanner"
}: QRScannerModalProps) {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannedResult, setScannedResult] = useState<any | null>(null);
  const [matchedStudent, setMatchedStudent] = useState<Student | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [cameraMode, setCameraMode] = useState<"environment" | "user">("environment");
  const [activeCameraId, setActiveCameraId] = useState<string | null>(null);
  const [cameras, setCameras] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const qrReaderRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const readerElementId = "qr-reader-container";

  // Check and list cameras on open
  useEffect(() => {
    if (!isOpen) return;

    // Reset states
    setScannedResult(null);
    setMatchedStudent(null);
    setScanError(null);
    setCameras([]);

    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          setCameras(devices);
          // Default to first camera (usually back camera on phone)
          setActiveCameraId(devices[0].id);
          setHasCameraPermission(true);
          startCamera(devices[0].id);
        } else {
          setHasCameraPermission(false);
          setScanError("No cameras found on your device.");
        }
      })
      .catch((err) => {
        console.error("Failed to get cameras:", err);
        setHasCameraPermission(false);
        setScanError("Camera access was denied or is not supported. You can still upload an image of the QR code below!");
      });

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async (cameraId: string) => {
    try {
      setScanError(null);
      
      // Stop existing scanning if active before starting new stream
      if (qrReaderRef.current) {
        try {
          if (qrReaderRef.current.isScanning) {
            await qrReaderRef.current.stop();
          }
        } catch (e) {
          // ignore stop errors
        }
      }

      // Create new instance if not exists
      if (!qrReaderRef.current) {
        qrReaderRef.current = new Html5Qrcode(readerElementId);
      }

      setIsScanning(true);
      await qrReaderRef.current.start(
        cameraId,
        {
          fps: 10,
          qrbox: (width, height) => {
            const size = Math.max(50, Math.min(width, height) * 0.7);
            return { width: size, height: size };
          }
        },
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        (errorMessage) => {
          // Silent or gentle log for scanning frame misses
        }
      );
    } catch (err: any) {
      console.error("Failed to start QR scanner:", err);
      setScanError("Failed to initiate camera stream. Please try selecting a different camera or upload an image.");
      setIsScanning(false);
    }
  };

  const stopCamera = async () => {
    if (qrReaderRef.current) {
      try {
        if (qrReaderRef.current.isScanning) {
          await qrReaderRef.current.stop();
        }
      } catch (e) {
        console.error("Error stopping camera:", e);
      }
    }
    setIsScanning(false);
  };

  const toggleCamera = () => {
    if (cameras.length <= 1) return;
    
    const currentIndex = cameras.findIndex(c => c.id === activeCameraId);
    const nextIndex = (currentIndex + 1) % cameras.length;
    const nextCamera = cameras[nextIndex];
    
    setActiveCameraId(nextCamera.id);
    startCamera(nextCamera.id);
  };

  // Process the scanned QR code content
  const handleScanSuccess = async (text: string) => {
    // Vibrate device if supported
    if (navigator.vibrate) {
      navigator.vibrate(100);
    }

    try {
      // Stop the camera once we get a success to focus on showing results
      await stopCamera();

      // Parse payload
      const payload = JSON.parse(text);
      setScannedResult(payload);

      if (payload && (payload.id || payload.roll)) {
        // Look up in database/local students list
        const student = allStudents.find(
          (s) => 
            s.id === payload.id || 
            s.rollNo.toLowerCase() === payload.roll?.toLowerCase()
        );

        if (student) {
          setMatchedStudent(student);
        } else {
          setScanError("Scanned ID contains valid format, but student is not in the Learning HUB database.");
        }
      } else {
        setScanError("Malformed or invalid QR code format.");
      }
    } catch (err) {
      console.error("Error parsing scanned QR:", err);
      // Try treating text as a raw roll or ID just in case
      const trimmed = text.trim();
      const student = allStudents.find(
        (s) => 
          s.rollNo.toLowerCase() === trimmed.toLowerCase() ||
          s.id === trimmed ||
          s.email.toLowerCase() === trimmed.toLowerCase()
      );

      if (student) {
        setScannedResult({
          roll: student.rollNo,
          name: student.name,
          course: "Verified student record",
          issuer: "Sazzad ICT Learning HUB"
        });
        setMatchedStudent(student);
      } else {
        setScanError("Unrecognized QR payload. Please scan an official Sazzad ICT Learning HUB student ID.");
      }
    }
  };

  // Direct image file upload scanning
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setScanError(null);

    const uploader = new Html5Qrcode(readerElementId);
    uploader.scanFile(file, true)
      .then((decodedText) => {
        setIsUploading(false);
        handleScanSuccess(decodedText);
      })
      .catch((err) => {
        console.error("File QR scanning failed:", err);
        setIsUploading(false);
        setScanError("No valid QR code found in this image. Please ensure the QR code is centered and clearly visible.");
      });
  };

  const handleActionClick = () => {
    if (onLoginSuccess && matchedStudent) {
      onLoginSuccess(matchedStudent);
      onClose();
    }
  };

  const handleReset = () => {
    setScannedResult(null);
    setMatchedStudent(null);
    setScanError(null);
    if (activeCameraId) {
      startCamera(activeCameraId);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-indigo-400" />
            <h3 className="font-extrabold text-sm sm:text-base tracking-tight">{title}</h3>
          </div>
          <button 
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          
          {/* Main Scanner Stage */}
          {!scannedResult && !scanError && (
            <div className="space-y-4">
              <div className="relative aspect-square w-full max-w-[280px] mx-auto rounded-2xl bg-slate-950 border-2 border-indigo-600/50 overflow-hidden shadow-inner flex items-center justify-center">
                {/* HTML5 QR Container */}
                <div id={readerElementId} className="absolute inset-0 w-full h-full object-cover" />
                
                {/* Visual Target Overlay / Scanner Laser Line */}
                {isScanning && (
                  <>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-dashed border-indigo-400/80 rounded-xl pointer-events-none" />
                    <div className="absolute left-0 right-0 h-0.5 bg-indigo-500 shadow-md shadow-indigo-500/50 animate-bounce top-1/4 pointer-events-none" />
                  </>
                )}

                {!isScanning && (
                  <div className="text-center p-4 space-y-2 z-10">
                    <div className="h-10 w-10 mx-auto rounded-full bg-slate-800 flex items-center justify-center">
                      <Camera className="h-5 w-5 text-slate-400 animate-pulse" />
                    </div>
                    <p className="text-xs text-slate-400 font-medium">Initiating camera stream...</p>
                  </div>
                )}
              </div>

              {/* Camera Action Buttons */}
              <div className="flex items-center justify-center gap-3">
                {cameras.length > 1 && (
                  <button
                    onClick={toggleCamera}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs flex items-center gap-1.5 transition"
                    title="Switch front/back camera"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Switch Camera
                  </button>
                )}

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 rounded-xl font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload QR Image
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div className="text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                  Hold the Digital Student ID's QR code steadily in front of the camera scanner, or upload an ID screenshot.
                </p>
              </div>
            </div>
          )}

          {/* Error Message Stage */}
          {scanError && !scannedResult && (
            <div className="p-5 bg-rose-50 dark:bg-rose-950/20 rounded-2xl border border-rose-100 dark:border-rose-900/30 text-center space-y-4">
              <div className="h-12 w-12 mx-auto rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-rose-600 dark:text-rose-400" />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Verification Error</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{scanError}</p>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition"
                >
                  Try Scanner Again
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs transition hover:bg-slate-200"
                >
                  Upload ID Instead
                </button>
              </div>
            </div>
          )}

          {/* Success / Verification Result Stage */}
          {scannedResult && (
            <div className="space-y-5 animate-scale-up">
              
              {matchedStudent ? (
                /* Card representation of the verified student */
                <div className="border border-emerald-200 dark:border-emerald-800/40 bg-emerald-50/30 dark:bg-emerald-950/10 rounded-2xl overflow-hidden shadow-sm">
                  
                  {/* Verification Banner */}
                  <div className="bg-emerald-500/10 dark:bg-emerald-500/5 px-4 py-3 border-b border-emerald-100 dark:border-emerald-900/20 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      <ShieldCheck className="h-4 w-4 animate-bounce" /> Official Verified ID
                    </span>
                    <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 text-[10px] font-extrabold rounded-md">
                      {matchedStudent.admissionStatus}
                    </span>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="flex items-center gap-3.5">
                      <div className="h-12 w-12 rounded-xl bg-slate-900 text-white border border-indigo-500/40 flex items-center justify-center font-black text-lg shadow">
                        {matchedStudent.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <h4 className="font-black text-base text-slate-950 dark:text-white truncate">{matchedStudent.name}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Roll No: <span className="font-bold text-slate-700 dark:text-slate-300">{matchedStudent.rollNo}</span>
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800/60 pt-3.5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Enrolled Course</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[200px]">{scannedResult.course || "ICT Academy Course"}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Batch Code</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{matchedStudent.batch || "N/A"}</span>
                      </div>
                      {scannedResult.verifiedAt && (
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-medium">Generated On</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{scannedResult.verifiedAt}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Database Match</span>
                        <span className="text-emerald-500 dark:text-emerald-400 font-black flex items-center gap-1">
                          <CheckCircle className="h-3.5 w-3.5" /> Found & Active
                        </span>
                      </div>
                    </div>

                    {/* Quick Info Box */}
                    <div className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1.5 text-[11px] text-slate-500">
                      <p>🎓 Admission: <strong>{matchedStudent.admissionStatus}</strong></p>
                      <p>📞 Phone: <strong>{matchedStudent.phone}</strong></p>
                      <p>📧 Email: <strong>{matchedStudent.email}</strong></p>
                    </div>
                  </div>
                </div>
              ) : (
                /* Unmatched ID detail */
                <div className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-rose-500 font-extrabold text-xs">
                    <AlertTriangle className="h-4 w-4" /> UNRECONCILED RECORD
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{scannedResult.name}</h4>
                    <p className="text-xs text-slate-500">Roll: {scannedResult.roll} • {scannedResult.course}</p>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    The scanned signature belongs to issuer <strong>{scannedResult.issuer}</strong> but does not correlate to an active, registered profile.
                  </p>
                </div>
              )}

              {/* Success Action and Reset Buttons */}
              <div className="space-y-2">
                {onLoginSuccess && matchedStudent && (
                  <button
                    onClick={handleActionClick}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/25"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Instant Login as {matchedStudent.name}
                  </button>
                )}

                <button
                  onClick={handleReset}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl text-xs sm:text-sm transition flex items-center justify-center gap-2"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Scan Another ID
                </button>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800/60 flex justify-between items-center text-[10px] text-slate-400">
          <span>SECURE SEC-ABAC PROTOCOL</span>
          <span className="font-extrabold text-indigo-500">SAZZADICT.TOP</span>
        </div>

      </div>
    </div>
  );
}
