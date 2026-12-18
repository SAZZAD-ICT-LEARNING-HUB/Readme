import React, { useState } from "react";
import { ShieldCheck, ArrowRight, CreditCard, Smartphone, CheckCircle, Lock, Banknote, Download } from "lucide-react";
import { completeStudentPayment } from "../lib/firestoreService";
import { Student } from "../types";
import { COURSES } from "../data/coursesAndBooks";
import jsPDF from "jspdf";

interface PaymentGatewayProps {
  student: Student;
  onPaymentSuccess: () => void;
  onClose: () => void;
}

type PaymentMethod = "bkash" | "nagad" | "rocket" | "card" | "cash";

export default function PaymentGateway({ student, onPaymentSuccess, onClose }: PaymentGatewayProps) {
  const course = COURSES.find((c) => c.id === student.enrolledCourseId) || 
    (student.batch?.includes("28") ? COURSES.find(c => c.id === "hsc-ict-28") : COURSES.find(c => c.id === "hsc-ict-27"));
  const payableFee = course?.fee || (student.batch?.includes("28") ? 4500 : 3000);

  const [method, setMethod] = useState<PaymentMethod>("bkash");
  const [mobileNumber, setMobileNumber] = useState(student.phone);
  const [pin, setPin] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"method" | "otp" | "pin" | "card" | "cash" | "processing" | "success">("method");
  
  const [cardNo, setCardNo] = useState("");
  const [cardHolder, setCardHolder] = useState(student.name);
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Cash payment fields
  const [cashAmount, setCashAmount] = useState(payableFee);
  const [cashReceiptNo, setCashReceiptNo] = useState(`CR-${Math.floor(100000 + Math.random() * 900000)}`);
  const [cashCollector, setCashCollector] = useState("Md Sazzad Hossain / Joypurhat Campus Counter");
  const [cashDate, setCashDate] = useState(new Date().toISOString().split("T")[0]);
  const [cashNote, setCashNote] = useState("Course tuition fee paid in physical cash at Joypurhat campus desk.");

  const [loading, setLoading] = useState(false);
  const [txnId, setTxnId] = useState("");

  const handleSelectMethod = (selected: PaymentMethod) => {
    setMethod(selected);
    if (selected === "card") {
      setStep("card");
    } else if (selected === "cash") {
      setStep("cash");
    } else {
      setStep("otp");
    }
  };

  const handleOTPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
      alert("Please enter the 6-digit OTP sent to your phone.");
      return;
    }
    setStep("pin");
  };

  const handleWalletPaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin) {
      alert("Please enter your wallet PIN.");
      return;
    }
    processPayment();
  };

  const handleCardPaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNo || !cardExpiry || !cardCvv) {
      alert("Please enter full credit/debit card credentials.");
      return;
    }
    processPayment();
  };

  const handleCashPaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashAmount || cashAmount <= 0) {
      alert("Please enter a valid cash amount.");
      return;
    }
    setStep("processing");
    setLoading(true);
    const generatedTxn = `CASH-${Math.floor(1000000 + Math.random() * 9000000)}`;
    setTxnId(generatedTxn);

    try {
      await completeStudentPayment(
        student.id, 
        "cash", 
        generatedTxn, 
        cashAmount, 
        cashNote, 
        cashReceiptNo, 
        cashCollector, 
        "Cash Verified"
      );
      setTimeout(() => {
        setStep("success");
        setLoading(false);
      }, 1200);
    } catch (error) {
      console.error("Error registering cash payment in Firestore: ", error);
      alert("Database error registering cash payment. Please retry.");
      setStep("cash");
      setLoading(false);
    }
  };

  const downloadCashReceipt = () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const accentColor = [16, 185, 129]; // Emerald 500
    const primaryColor = [30, 41, 59]; // Slate 800

    doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.rect(0, 0, 210, 16, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("SAZZAD ICT LEARNING HUB — OFFICIAL CASH MONEY RECEIPT", 14, 11);

    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(22);
    doc.text("Sazzad ICT Learning HUB", 14, 30);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text("Joypurhat Main Campus | Founder: Md Sazzad Hossain", 14, 35);
    doc.text("Phone / Cash Hotline: 01725920977 | sazzadict.top@gmail.com", 14, 39);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(10);
    doc.text(`Money Receipt No: ${cashReceiptNo}`, 130, 30);
    doc.text(`Payment Date: ${cashDate}`, 130, 35);
    doc.text(`Txn Reference: ${txnId}`, 130, 40);

    doc.setDrawColor(226, 232, 240);
    doc.line(14, 45, 196, 45);

    // Student Info
    doc.setFillColor(248, 250, 252);
    doc.rect(14, 50, 182, 35, "F");
    doc.rect(14, 50, 182, 35);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(16, 185, 129);
    doc.text("Cash Payment Received From:", 20, 58);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(51, 65, 85);
    doc.text(`Student Name: ${student.name}`, 20, 66);
    doc.text(`Roll / ID: ${student.rollNo}`, 20, 73);
    doc.text(`Mobile: ${student.phone}`, 20, 80);

    doc.text(`Course: ${student.enrolledCourseId}`, 110, 66);
    doc.text(`Settlement: Direct Physical Cash`, 110, 73);
    doc.text(`Received By: ${cashCollector}`, 110, 80);

    // Amount Table
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(14, 95, 182, 8, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Description", 20, 100);
    doc.text("Payment Mode", 110, 100);
    doc.text("Amount (BDT)", 155, 100);

    doc.setDrawColor(226, 232, 240);
    doc.rect(14, 103, 182, 10);
    doc.setTextColor(51, 65, 85);
    doc.setFont("helvetica", "normal");
    doc.text("Course Admission / Tuition Fee Settlement", 20, 109);
    doc.text("CASH (In-Hand)", 110, 109);
    doc.setFont("helvetica", "bold");
    doc.text(`${cashAmount.toLocaleString()} BDT`, 155, 109);

    // Cash verification box
    doc.setFillColor(240, 253, 244);
    doc.rect(14, 125, 182, 25, "F");
    doc.rect(14, 125, 182, 25);
    doc.setFontSize(10);
    doc.setTextColor(22, 101, 52);
    doc.text("Status: CASH VERIFIED & RECEIVED", 20, 134);
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(`Note: ${cashNote}`, 20, 142);

    // Signatures
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text("Md Sazzad Hossain", 140, 180);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("Authorized Cash Receiver / Director", 140, 185);
    doc.text("Sazzad ICT Learning HUB", 140, 189);

    doc.save(`Sazzad_Cash_Receipt_${student.rollNo}_${cashReceiptNo}.pdf`);
  };

  const processPayment = async () => {
    setStep("processing");
    setLoading(true);
    
    // Simulate payment transaction generation
    const generatedTxn = `SSL-${method.toUpperCase()}-${Math.floor(1000000 + Math.random() * 9000000)}`;
    setTxnId(generatedTxn);

    try {
      // Connect to Firestore real-time database to register the transaction
      await completeStudentPayment(student.id, method, generatedTxn, payableFee);
      
      setTimeout(() => {
        setStep("success");
        setLoading(false);
      }, 1500);
    } catch (error) {
      console.error("Error writing payment transaction to Firestore: ", error);
      alert("Database link failed during transaction. Please try again.");
      setStep("method");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div id="ssl-commerz-modal" className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 text-slate-800 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-900 p-5 text-white flex justify-between items-center">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest bg-white/10 px-2 py-0.5 rounded">Admission Fee Gateway</span>
            <h3 className="text-xl font-extrabold mt-1 flex items-center gap-1.5">
              Secure Course Fee Settlement
            </h3>
          </div>
          <button
            id="close-ssl-btn"
            onClick={onClose}
            className="text-white/80 hover:text-white bg-black/10 hover:bg-black/20 h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition"
          >
            ✕
          </button>
        </div>

        {/* Order Details Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center text-xs sm:text-sm">
          <div>
            <span className="text-slate-400 font-medium">Student Name:</span>
            <p className="font-bold text-slate-800">{student.name} ({student.rollNo})</p>
          </div>
          <div className="text-right">
            <span className="text-slate-400 font-medium">Course Fee:</span>
            <p className="font-black text-emerald-600 text-base">{payableFee.toLocaleString()} BDT</p>
          </div>
        </div>

        {/* Official Merchant/Support Contact banner */}
        <div className="bg-emerald-50/80 border-b border-emerald-100 px-6 py-3 flex items-start gap-2.5 text-xs text-slate-700">
          <Banknote className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-slate-600">
            <p className="font-extrabold text-slate-900">Official Merchant & Campus Cash Receiver:</p>
            <p className="mt-0.5 leading-relaxed">
              Mobile Banking (bKash/Nagad/Rocket): <strong className="text-indigo-600 select-all font-black text-xs sm:text-sm bg-white px-1.5 py-0.5 rounded border border-indigo-100">01725920977</strong>
              <br />
              <strong className="text-emerald-700 font-bold">Physical Cash:</strong> You can also pay by cash directly at our Joypurhat Main Campus desk to receive an official printed money receipt.
            </p>
          </div>
        </div>

        {/* Step Content */}
        <div className="p-6">
          
          {step === "method" && (
            <div className="space-y-6">
              <h4 className="font-bold text-slate-700 text-sm uppercase tracking-wider mb-2 text-center">Select Payment Mode</h4>
              
              {/* Highlighted Cash in-hand option */}
              <div 
                onClick={() => handleSelectMethod("cash")}
                className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-500 rounded-2xl hover:shadow-md cursor-pointer flex items-center justify-between transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm group-hover:scale-105 transition">
                    <Banknote className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-emerald-900">Cash Payment (In-Hand / Campus Desk)</span>
                      <span className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-black rounded-full uppercase">Instant Receipt</span>
                    </div>
                    <p className="text-xs text-emerald-700 mt-0.5">Pay physical cash at Joypurhat counter or enter campus receipt voucher</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-emerald-600 group-hover:translate-x-1 transition" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* bKash */}
                <button
                  id="pay-method-bkash"
                  onClick={() => handleSelectMethod("bkash")}
                  className="p-3 border border-pink-100 rounded-2xl hover:border-pink-500 hover:bg-pink-50/20 flex flex-col items-center justify-center gap-2 group transition"
                >
                  <div className="h-10 w-10 rounded-full bg-pink-50 text-pink-600 font-black flex items-center justify-center text-xs">
                    bKash
                  </div>
                  <span className="text-xs font-extrabold text-pink-700">bKash</span>
                </button>

                {/* Nagad */}
                <button
                  id="pay-method-nagad"
                  onClick={() => handleSelectMethod("nagad")}
                  className="p-3 border border-orange-100 rounded-2xl hover:border-orange-500 hover:bg-orange-50/20 flex flex-col items-center justify-center gap-2 group transition"
                >
                  <div className="h-10 w-10 rounded-full bg-orange-50 text-orange-600 font-black flex items-center justify-center text-xs">
                    Nagad
                  </div>
                  <span className="text-xs font-extrabold text-orange-700">Nagad</span>
                </button>

                {/* Rocket */}
                <button
                  id="pay-method-rocket"
                  onClick={() => handleSelectMethod("rocket")}
                  className="p-3 border border-purple-100 rounded-2xl hover:border-purple-500 hover:bg-purple-50/20 flex flex-col items-center justify-center gap-2 group transition"
                >
                  <div className="h-10 w-10 rounded-full bg-purple-50 text-purple-600 font-black flex items-center justify-center text-xs">
                    Rocket
                  </div>
                  <span className="text-xs font-extrabold text-purple-700">Rocket</span>
                </button>

                {/* Card */}
                <button
                  id="pay-method-card"
                  onClick={() => handleSelectMethod("card")}
                  className="p-3 border border-slate-200 rounded-2xl hover:border-indigo-500 hover:bg-indigo-50/20 flex flex-col items-center justify-center gap-2 group transition"
                >
                  <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-extrabold text-indigo-700">Card</span>
                </button>
              </div>

              <div className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
                <Lock className="h-3 w-3" /> Secure cash & gateway integration managed by Sazzad ICT Learning HUB.
              </div>
            </div>
          )}

          {/* Cash Payment Form */}
          {step === "cash" && (
            <form onSubmit={handleCashPaySubmit} className="space-y-4">
              <div className="text-center">
                <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                  Cash In-Hand / Campus Receipt Verification
                </span>
                <h4 className="text-lg font-bold mt-2 text-slate-800">Physical Cash Payment Registration</h4>
                <p className="text-slate-500 text-xs mt-1">
                  Record cash paid at Joypurhat Campus counter to receive official verified money receipt.
                </p>
              </div>

              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Cash Amount (BDT)</label>
                    <input
                      id="cash-amount-input"
                      type="number"
                      required
                      min={500}
                      value={cashAmount}
                      onChange={(e) => setCashAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Date</label>
                    <input
                      id="cash-date-input"
                      type="date"
                      required
                      value={cashDate}
                      onChange={(e) => setCashDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Campus Money Receipt / Voucher #</label>
                  <input
                    id="cash-receipt-input"
                    type="text"
                    required
                    placeholder="e.g. CR-88319 or Voucher No."
                    value={cashReceiptNo}
                    onChange={(e) => setCashReceiptNo(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Printed on your official Sazzad ICT paper money receipt</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Received By / Campus Desk</label>
                  <input
                    id="cash-collector-input"
                    type="text"
                    required
                    value={cashCollector}
                    onChange={(e) => setCashCollector(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Remarks</label>
                  <input
                    id="cash-notes-input"
                    type="text"
                    value={cashNote}
                    onChange={(e) => setCashNote(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep("method")}
                  className="w-1/3 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg transition"
                >
                  ← Back
                </button>
                <button
                  id="confirm-cash-payment-btn"
                  type="submit"
                  className="w-2/3 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20"
                >
                  <CheckCircle className="h-4 w-4" />
                  Confirm Cash & Activate
                </button>
              </div>
            </form>
          )}

          {/* OTP Verification for wallets */}
          {step === "otp" && (
            <form onSubmit={handleOTPSubmit} className="space-y-4">
              <div className="text-center">
                <span className="text-xs uppercase font-extrabold tracking-wider text-indigo-600">{method.toUpperCase()} verification</span>
                <h4 className="text-lg font-bold mt-1 text-slate-800">Enter verification OTP</h4>
                <p className="text-slate-500 text-xs mt-1">We sent a 6-digit confirmation code to <strong className="text-slate-800">{mobileNumber}</strong></p>
              </div>

              <div className="space-y-2 max-w-xs mx-auto">
                <label className="block text-xs font-semibold text-slate-500">OTP Code</label>
                <input
                  id="pay-otp-input"
                  type="text"
                  required
                  maxLength={6}
                  placeholder="e.g. 123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-center tracking-widest px-4 py-3 border border-slate-300 rounded-lg text-lg font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep("method")}
                  className="w-1/3 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg transition"
                >
                  ← Back
                </button>
                <button
                  id="pay-submit-otp"
                  type="submit"
                  className="w-2/3 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition text-sm flex items-center justify-center gap-1"
                >
                  Verify & Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {/* PIN input for wallets */}
          {step === "pin" && (
            <form onSubmit={handleWalletPaySubmit} className="space-y-4">
              <div className="text-center">
                <span className="text-xs uppercase font-extrabold tracking-wider text-indigo-600">{method.toUpperCase()} Security</span>
                <h4 className="text-lg font-bold mt-1 text-slate-800">Enter Secret Account PIN</h4>
                <p className="text-slate-500 text-xs mt-1">Provide your {method.toUpperCase()} account PIN to finalize the {payableFee.toLocaleString()} BDT payment.</p>
              </div>

              <div className="space-y-2 max-w-xs mx-auto">
                <label className="block text-xs font-semibold text-slate-500">Account PIN</label>
                <input
                  id="pay-pin-input"
                  type="password"
                  required
                  maxLength={5}
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-center tracking-widest px-4 py-3 border border-slate-300 rounded-lg text-lg font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep("method")}
                  className="w-1/3 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg transition"
                >
                  ← Back
                </button>
                <button
                  id="pay-submit-pin"
                  type="submit"
                  className="w-2/3 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition text-sm flex items-center justify-center gap-1"
                >
                  Authorize Payment
                </button>
              </div>
            </form>
          )}

          {/* Credit Card Input */}
          {step === "card" && (
            <form onSubmit={handleCardPaySubmit} className="space-y-4">
              <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider text-center">Debit/Credit Card Credentials</h4>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Cardholder Name</label>
                  <input
                    id="card-holder-input"
                    type="text"
                    required
                    placeholder="e.g. ABIR HASAN"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Card Number</label>
                  <input
                    id="card-no-input"
                    type="text"
                    required
                    maxLength={19}
                    placeholder="4000 1234 5678 9010"
                    value={cardNo}
                    onChange={(e) => setCardNo(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Expiry Date (MM/YY)</label>
                    <input
                      id="card-expiry-input"
                      type="text"
                      required
                      maxLength={5}
                      placeholder="12/28"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm text-center font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">CVV Code</label>
                    <input
                      id="card-cvv-input"
                      type="password"
                      required
                      maxLength={3}
                      placeholder="•••"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm text-center font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep("method")}
                  className="w-1/3 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg transition"
                >
                  ← Back
                </button>
                <button
                  id="pay-submit-card"
                  type="submit"
                  className="w-2/3 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition text-sm flex items-center justify-center gap-1"
                >
                  Pay {payableFee.toLocaleString()} BDT Now
                </button>
              </div>
            </form>
          )}

          {/* Processing screen */}
          {step === "processing" && (
            <div className="text-center py-10 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-emerald-600 mx-auto" />
              <h4 className="text-lg font-bold text-slate-800">Processing Payment Verification...</h4>
              <p className="text-slate-500 text-xs">Authenticating and syncing with Sazzad ICT database. Do not close or refresh this tab.</p>
            </div>
          )}

          {/* Success screen */}
          {step === "success" && (
            <div className="text-center py-6 space-y-4">
              <div className="inline-flex p-3 bg-emerald-100 rounded-full text-emerald-600">
                <CheckCircle className="h-12 w-12" />
              </div>
              <h4 className="text-2xl font-black text-slate-800">
                {method === "cash" ? "Cash Payment Verified!" : "Payment Complete!"}
              </h4>
              <p className="text-slate-600 text-sm">
                Congratulations, your payment has been processed and saved. Your student admission status is now{" "}
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded">Active</span>.
              </p>
              
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl max-w-sm mx-auto text-left space-y-1.5 text-xs">
                <p className="text-slate-400 font-bold uppercase tracking-wider mb-2">Transaction Summary</p>
                <p className="text-slate-700"><strong>Student:</strong> {student.name}</p>
                <p className="text-slate-700"><strong>Roll No:</strong> {student.rollNo}</p>
                <p className="text-slate-700"><strong>TXN ID:</strong> <span className="font-mono text-emerald-700 font-bold">{txnId}</span></p>
                {method === "cash" && (
                  <p className="text-slate-700"><strong>Cash Receipt #:</strong> <span className="font-mono text-emerald-700 font-bold">{cashReceiptNo}</span></p>
                )}
                <p className="text-slate-700"><strong>Amount Paid:</strong> {method === "cash" ? cashAmount.toLocaleString() : "5,000"} BDT</p>
                <p className="text-slate-700"><strong>Method:</strong> <span className="capitalize">{method === "cash" ? "Direct Cash (Campus Desk)" : `${method.toUpperCase()} Mobile Wallet`}</span></p>
                {method === "cash" && (
                  <p className="text-slate-700"><strong>Received By:</strong> {cashCollector}</p>
                )}
              </div>

              <div className="space-y-2">
                {method === "cash" && (
                  <button
                    onClick={downloadCashReceipt}
                    className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold rounded-lg transition text-xs flex items-center justify-center gap-1.5"
                  >
                    <Download className="h-4 w-4" />
                    Download Official Cash Money Receipt (PDF)
                  </button>
                )}

                <button
                  id="pay-success-done"
                  onClick={onPaymentSuccess}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition text-sm shadow-md shadow-emerald-600/20"
                >
                  Return to Student Portal
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
