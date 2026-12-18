import React from "react";
import { Student, Course, PaymentRecord } from "../types";
import { Printer, Download, CreditCard, ShieldCheck, FileText, ArrowLeft, Calendar, User, Hash, BadgePercent, Banknote, PlusCircle } from "lucide-react";
import jsPDF from "jspdf";

interface PaymentHistoryProps {
  student: Student;
  course: Course | undefined;
  onBack: () => void;
  onPayCash?: () => void;
}

export default function PaymentHistory({ student, course, onBack, onPayCash }: PaymentHistoryProps) {
  // Aggregate all transactions (Digital & Cash)
  const paymentsList: Array<{
    txnId: string;
    method: string;
    amount: number;
    date: string;
    status?: string;
    receiptNo?: string;
    notes?: string;
    receivedBy?: string;
  }> = [];

  // Add all transactions from payments array
  if (student.payments && student.payments.length > 0) {
    student.payments.forEach((p) => {
      paymentsList.push(p);
    });
  }

  // Fallback to primary student payment fields for backward compatibility if not already present
  if (student.paymentTxnId && !paymentsList.some((p) => p.txnId === student.paymentTxnId)) {
    paymentsList.unshift({
      txnId: student.paymentTxnId,
      method: student.paymentMethod || "SSLCommerz",
      amount: student.paidAmount || 0,
      date: student.paymentDate || student.createdAt,
      status: student.paymentMethod === "cash" ? "Cash Verified" : "SUCCESS",
      receiptNo: student.paymentMethod === "cash" ? `CR-${student.paymentTxnId.slice(-6)}` : undefined,
      receivedBy: student.paymentMethod === "cash" ? "Joypurhat Campus Cash Counter" : "Online Gateway"
    });
  }

  const totalPaid = paymentsList.reduce((sum, p) => sum + p.amount, 0);
  const totalCashPaid = paymentsList
    .filter((p) => p.method.toLowerCase().includes("cash"))
    .reduce((sum, p) => sum + p.amount, 0);
  const totalDigitalPaid = totalPaid - totalCashPaid;
  const courseFee = course?.fee || (student?.batch?.includes("28") ? 4500 : 3000);
  const remainingDue = Math.max(0, courseFee - totalPaid);

  const handlePrint = () => {
    window.print();
  };

  const downloadSingleTransactionInvoice = (pay: { 
    txnId: string; 
    method: string; 
    amount: number; 
    date: string; 
    status?: string; 
    receiptNo?: string; 
    notes?: string; 
    receivedBy?: string; 
  }) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const isCash = pay.method.toLowerCase().includes("cash");

    // Color Palette
    const primaryColor = [30, 41, 59]; // Slate 800
    const accentColor = isCash ? [16, 185, 129] : [79, 70, 229]; // Emerald for Cash, Indigo for Gateway
    const textColor = [51, 65, 85]; // Slate 700
    const lightBg = [248, 250, 252]; // Slate 50

    // Header Background Accent
    doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.rect(0, 0, 210, 15, "F");

    // Header Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(
      isCash
        ? "SAZZAD LEARNING HUB — OFFICIAL CAMPUS CASH MONEY RECEIPT"
        : "SAZZAD LEARNING HUB — OFFICIAL INVOICE RECEIPT",
      10,
      10
    );

    // Platform Brand Header
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("Sazzad Learning HUB", 15, 30);
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100, 116, 139);
    doc.text("Md Sazzad Hossain (BSc in CSE, City University)", 15, 35);
    doc.text("Official Wallet Recipient: 01725920977 | Joypurhat Campus Counter", 15, 39);

    // Invoice Information
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFontSize(10);
    const invoiceLabel = isCash ? `Money Receipt #: ${pay.receiptNo || pay.txnId}` : `Invoice ID: INV-${pay.txnId}`;
    doc.text(invoiceLabel, 130, 30);
    doc.text(`Payment Date: ${pay.date}`, 130, 35);
    doc.text(`Reference ID: ${pay.txnId}`, 130, 40);

    // Decorative Line
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(15, 45, 195, 45);

    // Student & Enrollment Details Section
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.rect(15, 50, 180, 35, "F");
    doc.setDrawColor(203, 213, 225);
    doc.rect(15, 50, 180, 35);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text("Billed To (Student Profile)", 20, 56);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`Name: ${student.name}`, 20, 64);
    doc.text(`Email: ${student.email}`, 20, 71);
    doc.text(`Roll/ID: ${student.rollNo}`, 20, 78);

    doc.text(`Enrolled Course: ${course?.title || "ICT Academic Course"}`, 110, 64);
    doc.text(`Batch Selection: ${student.batch || "Not Assigned"} (${student.batchTime || "Schedule Confirmed"})`, 110, 71);
    doc.text(
      isCash
        ? `Payment Settlement: Direct Physical Cash (${pay.receivedBy || "Campus Counter"})`
        : `Payment Gateway: SSL Commerz (${pay.method.toUpperCase()})`,
      110,
      78
    );

    // Table Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Invoice Line Items", 15, 96);

    // Table Header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(15, 102, 180, 8, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Description", 20, 107);
    doc.text("Status", 115, 107);
    doc.text("Amount (BDT)", 160, 107);

    // Table Body
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    let currentY = 110;

    doc.setDrawColor(226, 232, 240);
    doc.rect(15, currentY, 180, 10);
    doc.text(
      isCash
        ? `${course?.title || "ICT Academic Course"} — Cash Settlement (${pay.receiptNo || "Voucher"})`
        : `${course?.title || "ICT Academic Course"} — Tuition Fee Payment`,
      20,
      currentY + 6
    );
    doc.text(pay.status || "SUCCESS", 115, currentY + 6);
    doc.text(`${pay.amount.toLocaleString()} BDT`, 160, currentY + 6);
    currentY += 10;

    // Summary Section
    currentY += 10;
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.rect(110, currentY, 85, 25, "F");
    doc.setDrawColor(203, 213, 225);
    doc.rect(110, currentY, 85, 25);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Amount Paid in This Invoice:", 115, currentY + 6);
    doc.setFont("helvetica", "bold");
    doc.text(`${pay.amount.toLocaleString()} BDT`, 165, currentY + 6);

    doc.setFont("helvetica", "normal");
    doc.text("Method of Settlement:", 115, currentY + 12);
    doc.setFont("helvetica", "bold");
    doc.text(isCash ? "PHYSICAL CASH" : `ONLINE (${pay.method.toUpperCase()})`, 165, currentY + 12);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text("Payment Status:", 115, currentY + 19);
    doc.text(pay.status || "SUCCESSFUL / PAID", 165, currentY + 19);

    // Official Seal and Disclaimer
    currentY += 40;
    doc.setDrawColor(226, 232, 240);
    doc.line(15, currentY, 195, currentY);
    
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      isCash
        ? "This physical cash receipt is officially acknowledged by Sazzad Learning HUB Joypurhat Campus Counter."
        : "This invoice is officially issued and secured by Sazzad Learning HUB and SSL Commerz integration.",
      15,
      currentY + 5
    );
    doc.text("For query resolutions, reach us at sazzadict.top@gmail.com or call 01725920977.", 15, currentY + 9);

    // Principal Signature Placeholder
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Md Sazzad Hossain", 155, currentY + 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("Founder & Director, Sazzad Learning HUB", 155, currentY + 24);

    doc.save(`Sazzad_Receipt_${pay.txnId}.pdf`);
  };

  const downloadPDFReceipt = () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // Color Palette
    const primaryColor = [30, 41, 59]; // Slate 800
    const accentColor = [79, 70, 229]; // Indigo 600
    const textColor = [51, 65, 85]; // Slate 700
    const lightBg = [248, 250, 252]; // Slate 50

    // Header Background Accent
    doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.rect(0, 0, 210, 15, "F");

    // Header Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("SAZZAD LEARNING HUB — OFFICIAL STUDENT PORTAL RECEIPT", 10, 10);

    // Platform Brand Header
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("Sazzad Learning HUB", 15, 30);
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100, 116, 139);
    doc.text("Md Sazzad Hossain (BSc in CSE, City University)", 15, 35);
    doc.text("Official Wallet Recipient: 01725920977 | Campus Counter Desk", 15, 39);

    // Receipt Information
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFontSize(10);
    const today = new Date().toLocaleDateString();
    doc.text(`Receipt Date: ${today}`, 145, 30);
    doc.text(`Roll Number: ${student.rollNo}`, 145, 35);
    doc.text(`Admission Status: ${student.admissionStatus}`, 145, 40);

    // Decorative Line
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(15, 45, 195, 45);

    // Student & Enrollment Details Section
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.rect(15, 50, 180, 35, "F");
    doc.setDrawColor(203, 213, 225);
    doc.rect(15, 50, 180, 35);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text("Student Billing Profile", 20, 56);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`Name: ${student.name}`, 20, 64);
    doc.text(`Email: ${student.email}`, 20, 71);
    doc.text(`Phone: ${student.phone}`, 20, 78);

    doc.text(`Enrolled Course: ${course?.title || "ICT Academic Course"}`, 110, 64);
    doc.text(`Batch: ${student.batch || "Not Assigned"} (${student.batchTime || "Standard"})`, 110, 71);
    doc.text(`Course Base Fee: ${courseFee.toLocaleString()} BDT`, 110, 78);

    // Payments Table Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Verified Transactions Ledger (Cash & Digital)", 15, 96);

    // Table Header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(15, 102, 180, 8, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Transaction ID", 20, 107);
    doc.text("Payment Mode", 70, 107);
    doc.text("Date Paid", 115, 107);
    doc.text("Amount (BDT)", 160, 107);

    // Table Body
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    let currentY = 110;

    if (paymentsList.length === 0) {
      doc.rect(15, currentY, 180, 10);
      doc.text("No processed transactions found for this profile.", 20, currentY + 6);
      currentY += 10;
    } else {
      paymentsList.forEach((pay, index) => {
        if (index % 2 === 1) {
          doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
          doc.rect(15, currentY, 180, 8, "F");
        }
        doc.setDrawColor(226, 232, 240);
        doc.rect(15, currentY, 180, 8);
        
        doc.text(pay.txnId, 20, currentY + 5.5);
        const modeLabel = pay.method.toLowerCase().includes("cash")
          ? `CASH (${pay.receiptNo || "Receipt"})`
          : `${pay.method.toUpperCase()} Gateway`;
        doc.text(modeLabel, 70, currentY + 5.5);
        doc.text(pay.date, 115, currentY + 5.5);
        doc.text(`${pay.amount.toLocaleString()} BDT`, 160, currentY + 5.5);
        currentY += 8;
      });
    }

    // Summary Section
    currentY += 10;
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.rect(110, currentY, 85, 25, "F");
    doc.setDrawColor(203, 213, 225);
    doc.rect(110, currentY, 85, 25);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Total Paid Amount:", 115, currentY + 6);
    doc.setFont("helvetica", "bold");
    doc.text(`${totalPaid.toLocaleString()} BDT`, 165, currentY + 6);

    doc.setFont("helvetica", "normal");
    doc.text("Remaining Course Due:", 115, currentY + 12);
    doc.setFont("helvetica", "bold");
    doc.text(`${remainingDue.toLocaleString()} BDT`, 165, currentY + 12);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text("Ledger Status:", 115, currentY + 19);
    doc.text(remainingDue === 0 ? "FULLY PAID" : "BALANCE DUE", 165, currentY + 19);

    // Official Seal and Disclaimer
    currentY += 40;
    doc.setDrawColor(226, 232, 240);
    doc.line(15, currentY, 195, currentY);
    
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("This receipt is automatically generated and verified by Sazzad Learning HUB (Cash & Digital Systems).", 15, currentY + 5);
    doc.text("For help or concerns, email sazzadict.top@gmail.com or contact 01725920977 directly.", 15, currentY + 9);

    // Principal Signature Placeholder
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Md Sazzad Hossain", 155, currentY + 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("Founder, Sazzad Learning HUB", 155, currentY + 24);

    doc.save(`Sazzad_Learning_Hub_Payment_History_${student.rollNo}.pdf`);
  };

  return (
    <div id="payment-history-section" className="space-y-8 animate-in fade-in duration-300">
      
      {/* Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <button 
            onClick={onBack}
            className="flex items-center gap-1 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 text-sm font-bold transition mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </button>
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              Payment History Ledger
            </h2>
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 text-xs font-bold rounded-lg border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
              <Banknote className="h-3.5 w-3.5" /> Cash & Online Accepted
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review and print all safe Cash in-hand receipts and digital gateway transactions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onPayCash && remainingDue > 0 && (
            <button
              onClick={onPayCash}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shadow-lg shadow-emerald-600/20 cursor-pointer"
            >
              <Banknote className="h-4 w-4" />
              Pay via Cash / Online
            </button>
          )}
          <button
            onClick={downloadPDFReceipt}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shadow-lg shadow-indigo-600/10 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-300 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Print Summary
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 block uppercase tracking-wider">Total Course Fee</span>
          <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-200 mt-1">{courseFee.toLocaleString()} BDT</p>
          <div className="text-[11px] text-slate-400 font-semibold mt-1">Enrolled: {course?.title || "Academic ICT"}</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 block uppercase tracking-wider">Total Paid Amount</span>
          <p className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{totalPaid.toLocaleString()} BDT</p>
          <div className="text-[11px] text-slate-500 font-semibold mt-1">
            Cash: {totalCashPaid.toLocaleString()} BDT • Digital: {totalDigitalPaid.toLocaleString()} BDT
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 block uppercase tracking-wider">Paid via Cash</span>
          <p className="text-xl sm:text-2xl font-black text-teal-600 dark:text-teal-400 mt-1 flex items-center gap-1.5">
            <Banknote className="h-5 w-5" />
            {totalCashPaid.toLocaleString()} BDT
          </p>
          <div className="text-[11px] text-slate-400 font-semibold mt-1">Campus Desk Verified</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 block uppercase tracking-wider">Outstanding Balance</span>
          <p className={`text-xl sm:text-2xl font-black mt-1 ${remainingDue === 0 ? "text-indigo-600" : "text-amber-600"}`}>
            {remainingDue.toLocaleString()} BDT
          </p>
          <div className="text-[11px] text-slate-400 font-semibold mt-1">
            Status: {remainingDue === 0 ? "Fully Settled" : "Fee Overdue / Part Paid"}
          </div>
        </div>
      </div>

      {/* Main Table Card (Designed for elegant printing) */}
      <div id="printable-area" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Payment History Ledger</h3>
            <p className="text-xs text-slate-400">Official statement for {student.name} (Roll: {student.rollNo})</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-900/30 font-bold">
            <ShieldCheck className="h-4 w-4" /> Official Campus & Bank Secured
          </div>
        </div>

        {paymentsList.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 dark:bg-slate-950 border border-dashed rounded-2xl text-slate-400 text-sm">
            <CreditCard className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="font-bold">No payments found in ledger.</p>
            <p className="text-xs text-slate-400 mt-1">Pay your tuition fee by cash at the campus counter or online gateway.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Transaction / Receipt ID</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Date Paid</th>
                  <th className="py-3 px-4 text-right">Amount (BDT)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paymentsList.map((pay, i) => {
                  const isCash = pay.method.toLowerCase().includes("cash");
                  return (
                    <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition text-slate-700 dark:text-slate-300">
                      <td className="py-4 px-4 font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                        {pay.txnId}
                        {pay.receiptNo && (
                          <span className="block text-[11px] text-slate-500 font-sans">
                            Receipt: <strong className="text-emerald-600">{pay.receiptNo}</strong>
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5 font-bold">
                          {isCash ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs">
                              <Banknote className="h-3.5 w-3.5" /> Physical Cash
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs capitalize">
                              <CreditCard className="h-3.5 w-3.5" /> {pay.method} Gateway
                            </span>
                          )}
                        </div>
                        {pay.receivedBy && (
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            Receiver: {pay.receivedBy}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">{pay.date}</td>
                      <td className="py-4 px-4 text-right font-bold text-slate-900 dark:text-white">{pay.amount.toLocaleString()} BDT</td>
                      <td className="py-4 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                          isCash 
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" 
                            : "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                        }`}>
                          {pay.status || (isCash ? "CASH VERIFIED" : "SUCCESS")}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          id={`dl-invoice-btn-${pay.txnId}`}
                          onClick={() => downloadSingleTransactionInvoice(pay)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold transition cursor-pointer"
                          title="Download Official Receipt"
                        >
                          <Download className="h-3.5 w-3.5 text-emerald-600" />
                          <span>{isCash ? "Cash Receipt" : "Invoice"}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Print-Only Styling Helper Block */}
        <style dangerouslySetInnerHTML={{__html: `
          @media print {
            body {
              background-color: white !important;
              color: black !important;
            }
            /* Hide everything else on the screen when printing */
            body > *:not(#payment-history-section),
            #payment-history-section > *:not(#printable-area) {
              display: none !important;
            }
            #printable-area {
              border: none !important;
              box-shadow: none !important;
              padding: 0 !important;
              background: transparent !important;
            }
            th, td {
              color: black !important;
              border-color: #cbd5e1 !important;
            }
          }
        `}} />
      </div>
    </div>
  );
}
