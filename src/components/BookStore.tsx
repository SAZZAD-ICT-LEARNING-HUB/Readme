import React, { useState } from "react";
import { Book, Student } from "../types";
import { BOOKS } from "../data/coursesAndBooks";
import { Download, BookOpen, Search, Eye, FileText, CheckCircle, Lock, ShieldCheck, Sparkles, ExternalLink } from "lucide-react";
import jsPDF from "jspdf";

interface BookStoreProps {
  currentStudent?: Student | null;
}

export default function BookStore({ currentStudent }: BookStoreProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWriterFilter, setSelectedWriterFilter] = useState<string>("All");
  const [selectedBook, setSelectedBook] = useState<Book | null>(BOOKS[0]);
  const [downloadedChapters, setDownloadedChapters] = useState<string[]>([]);
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);
  const [previewChapter, setPreviewChapter] = useState<{ bookTitle: string; title: string; chapterNo: number; topics: string[] } | null>(null);

  const filteredBooks = BOOKS.filter((book) => {
    const matchesSearch = 
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.writer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (book.publication && book.publication.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilter =
      selectedWriterFilter === "All" ||
      (selectedWriterFilter === "Mujibur" && book.id.includes("mujibur")) ||
      (selectedWriterFilter === "Mahbubur" && book.id.includes("mahbubur")) ||
      (selectedWriterFilter === "Lecture" && book.id.includes("lecture")) ||
      (selectedWriterFilter === "Akshara" && book.id.includes("akshara")) ||
      (selectedWriterFilter === "NCTB" && book.id.includes("nctb")) ||
      (selectedWriterFilter === "Panjeree" && book.id.includes("panjeree")) ||
      (selectedWriterFilter === "Joykoly" && book.id.includes("joykoly"));

    return matchesSearch && matchesFilter;
  });

  const handleDownloadChapter = (bookId: string, chapterNo: number) => {
    const key = `${bookId}_ch${chapterNo}`;
    if (!downloadedChapters.includes(key)) {
      setDownloadedChapters((prev) => [...prev, key]);
    }

    const chapter = selectedBook?.chapters.find(c => c.chapterNo === chapterNo);
    if (!selectedBook || !chapter) return;

    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 40, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("SAZZAD ICT HUB - CHAPTER STUDY GUIDE", 15, 20);

    doc.setFontSize(10);
    doc.setTextColor(56, 189, 248);
    doc.text(`Author / Publisher: ${selectedBook.writer} | Book: ${selectedBook.title}`, 15, 30);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(15);
    doc.text(`Chapter ${chapter.chapterNo}: ${chapter.title}`, 15, 54);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Official Lecture Notes & Logical Board Question Bank", 15, 62);

    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, 75, 180, 85, 3, 3, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text("Core Topics & Board High-Yield Concepts:", 22, 88);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    let yPos = 98;
    chapter.topics.forEach((topic) => {
      doc.text(`• ${topic}`, 25, yPos);
      yPos += 10;
    });

    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text("Sazzad ICT Care • Joypurhat | Admissions Desk: Sohana Binte (01637029151)", 15, 280);
    doc.text(`Downloaded by Student: ${currentStudent?.name || "Academic Member"} (${currentStudent?.rollNo || "HSC-ICT"})`, 15, 285);

    doc.save(`SazzadICT_${selectedBook.id}_Chapter_${chapter.chapterNo}.pdf`);
  };

  const handleDownloadMasterGuide = (targetBook: Book) => {
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 40, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("SAZZAD ICT HUB - MASTER REFERENCE GUIDE", 15, 20);

    doc.setFontSize(10);
    doc.setTextColor(56, 189, 248);
    doc.text(`Official Author/Publisher Archive: ${targetBook.writer}`, 15, 30);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.text(targetBook.title, 15, 52);

    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(`Publication: ${targetBook.publication || "NCTB Certified"} | Edition: ${targetBook.editionYear || "2026-2028"}`, 15, 60);

    let y = 75;
    targetBook.chapters.forEach((ch) => {
      if (y > 255) {
        doc.addPage();
        y = 20;
      }
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(15, y, 180, 26, 2, 2, "F");
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(`Chapter ${ch.chapterNo}: ${ch.title}`, 20, y + 8);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      const topicsStr = ch.topics.slice(0, 4).join(" • ");
      doc.text(`Core Topics: ${topicsStr}`, 20, y + 18);
      y += 32;
    });

    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("Sazzad ICT Care • Joypurhat | Admissions Desk: Sohana Binte (01637029151)", 15, 285);

    doc.save(`SazzadICT_${targetBook.id}_Master_Guide.pdf`);
  };

  const handlePreview = (chapter: any) => {
    setPreviewChapter({
      bookTitle: selectedBook?.title || "",
      chapterNo: chapter.chapterNo,
      title: chapter.title,
      topics: chapter.topics
    });
    setShowPreviewModal(true);
  };

  return (
    <section id="books-section" className="py-16 bg-white dark:bg-slate-950 text-slate-900 dark:text-white transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            NCTB Certified Authors & Publications Vault
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            এইচএসসি আইসিটি অনুমোদিত রেফারেন্স বই ও অধ্যায় গাইড
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            প্রকৌশলী মোঃ মুজিবুর রহমান, মোঃ মাহবুবুর রহমান, লেকচার পাবলিকেশন্স, এবং অক্ষরপত্র প্রকাশনী সহ দেশের শীর্ষ শিক্ষকদের অনুমোদিত বইয়ের ডিজিটাল অধ্যায়ভিত্তিক গাইড ও পিডিএফ ডাউনলোড হাব।
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="book-search"
                type="text"
                placeholder="বইয়ের নাম, লেখক (মুজিবুর / মাহবুবুর) বা প্রকাশনী খুঁজুন..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              উপলব্ধ বই: <span className="text-indigo-600 dark:text-cyan-400 font-extrabold">{filteredBooks.length}</span> টি
            </div>
          </div>

          {/* Quick Writer Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {[
              { id: "All", label: "সকল বই ও গাইড" },
              { id: "Mujibur", label: "প্রকৌশলী মুজিবুর রহমান" },
              { id: "Mahbubur", label: "প্রকৌশলী মাহবুবুর রহমান" },
              { id: "Lecture", label: "লেকচার পাবলিকেশন্স" },
              { id: "Akshara", label: "অক্ষরপত্র প্রকাশনী" },
              { id: "NCTB", label: "এনসিটিবি মূল বই" },
              { id: "Panjeree", label: "পাঞ্জেরী মেড ইজি" },
              { id: "Joykoly", label: "জয়কলি আইসিটি" }
            ].map((chip) => {
              const isSelected = selectedWriterFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  onClick={() => setSelectedWriterFilter(chip.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold shrink-0 transition ${
                    isSelected
                      ? "bg-indigo-600 text-white shadow-md"
                      : "bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Catalog Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Books catalog list sidebar */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
              অনুমোদিত লেখক ও প্রকাশনী তালিকা ({filteredBooks.length})
            </h3>
            {filteredBooks.length === 0 ? (
              <div className="p-8 text-center text-slate-400 italic bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
                কোনো বই খুঁজে পাওয়া যায়নি।
              </div>
            ) : (
              filteredBooks.map((book) => {
                const isSelected = selectedBook?.id === book.id;
                return (
                  <div
                    key={book.id}
                    id={`book-item-${book.id}`}
                    onClick={() => setSelectedBook(book)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex gap-4 ${
                      isSelected
                        ? "border-indigo-600 dark:border-cyan-400 bg-indigo-50/50 dark:bg-indigo-950/40 shadow-md ring-1 ring-indigo-500/20 dark:ring-cyan-400/20"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/60"
                    }`}
                  >
                    <div className="w-14 h-20 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden shrink-0 shadow-sm relative border border-slate-200 dark:border-slate-700">
                      {book.coverImage ? (
                        <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="flex items-center justify-center h-full text-slate-400">
                          <BookOpen className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded text-[9px] font-black uppercase">
                          NCTB
                        </span>
                        {book.editionYear && (
                          <span className="text-[10px] text-slate-400 font-mono">
                            {book.editionYear.slice(0, 9)}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm line-clamp-2 leading-snug">
                        {book.title}
                      </h4>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                        লেখক: {book.writer}
                      </p>
                      <p className="text-[10px] text-indigo-600 dark:text-cyan-400 font-bold">
                        {book.chapters.length} টি অধ্যায় গাইড অন্তর্ভুক্ত
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Book Details and Chapters list */}
          <div className="lg:col-span-7">
            {selectedBook ? (
              <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
                
                {/* Selected Book Heading */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black text-indigo-600 dark:text-cyan-400 uppercase tracking-widest bg-indigo-50 dark:bg-cyan-950/40 px-2.5 py-1 rounded-md border border-indigo-200 dark:border-cyan-800/40">
                      {selectedBook.publication || "NCTB Approved Guide"}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1 leading-snug">
                      {selectedBook.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
                      লেখক / সংকলক: <strong className="text-slate-900 dark:text-slate-200">{selectedBook.writer}</strong>
                    </p>
                    {selectedBook.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                        {selectedBook.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 shrink-0 self-stretch sm:self-auto">
                    <button
                      onClick={() => handleDownloadMasterGuide(selectedBook)}
                      className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow transition cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      <span>মাস্টার বুক PDF</span>
                    </button>
                    {selectedBook.downloadUrl && (
                      <a
                        href={selectedBook.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>পাবলিকেশন পোর্টাল</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Chapter list items */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                      অধ্যায়ভিত্তিক ডিজিটাল স্টাডি শিট ({selectedBook.chapters.length} টি অধ্যায়)
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      সাজ্জাদ আইসিটি ব্র্যান্ডেড PDF নোটস
                    </span>
                  </div>

                  {selectedBook.chapters.map((chapter) => {
                    const isDownloaded = downloadedChapters.includes(`${selectedBook.id}_ch${chapter.chapterNo}`);
                    const isLocked = currentStudent && currentStudent.admissionStatus === "Pending" && chapter.chapterNo > 2;
                    return (
                      <div
                        key={chapter.chapterNo}
                        id={`chapter-row-${selectedBook.id}-${chapter.chapterNo}`}
                        className={`bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                          isLocked 
                            ? "border-slate-200 dark:border-slate-800 opacity-80" 
                            : "border-slate-200 dark:border-slate-800 shadow-sm"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 text-xs font-black rounded ${
                              isLocked 
                                ? "bg-slate-200 dark:bg-slate-800 text-slate-500" 
                                : "bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-cyan-300"
                            }`}>
                              অধ্যায় {chapter.chapterNo}
                            </span>
                            <h5 className="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm flex items-center gap-1.5">
                              {chapter.title}
                              {isLocked && <Lock className="h-3.5 w-3.5 text-slate-400" />}
                            </h5>
                          </div>
                          
                          {/* Topics List Tags */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {chapter.topics.map((topic, i) => (
                              <span key={i} className="text-[10px] text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-800">
                                • {topic}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Interactive Chapter Controls */}
                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <button
                            id={`preview-ch-${selectedBook.id}-${chapter.chapterNo}`}
                            onClick={() => handlePreview(chapter)}
                            className="p-2 px-3 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>টপিকস</span>
                          </button>

                          {isLocked ? (
                            <button
                              disabled
                              className="p-2 px-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-not-allowed"
                              title="পোর্টাল থেকে কোর্স ফি পরিশোধ করে সম্পূর্ণ আনলক করুন"
                            >
                              <Lock className="h-3.5 w-3.5" />
                              <span>লকড (ফি বাকি)</span>
                            </button>
                          ) : (
                            <button
                              id={`download-ch-${selectedBook.id}-${chapter.chapterNo}`}
                              onClick={() => handleDownloadChapter(selectedBook.id, chapter.chapterNo)}
                              className={`p-2 px-3.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition ${
                                isDownloaded
                                  ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800"
                                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow"
                              }`}
                            >
                              {isDownloaded ? (
                                <>
                                  <CheckCircle className="h-3.5 w-3.5" />
                                  <span>সংরক্ষিত</span>
                                </>
                              ) : (
                                <>
                                  <Download className="h-3.5 w-3.5" />
                                  <span>PDF ডাউনলোড</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-500">
                <BookOpen className="h-12 w-12 mx-auto text-slate-400 mb-2" />
                লেখকদের তালিকা থেকে একটি বই নির্বাচন করুন।
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Chapter Topics Preview Modal */}
      {showPreviewModal && previewChapter && (
        <div id="preview-modal" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
            <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 p-6 text-white border-b border-slate-800">
              <span className="text-[10px] uppercase font-black tracking-widest text-cyan-400 block">{previewChapter.bookTitle}</span>
              <h4 className="text-lg font-black mt-1">অধ্যায় {previewChapter.chapterNo}: {previewChapter.title}</h4>
            </div>
            
            <div className="p-6 space-y-4">
              <h5 className="font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider">
                বোর্ড পরীক্ষার গুরুত্বপূর্ণ টপিকস ও বিশ্লেষণ:
              </h5>
              <div className="space-y-2">
                {previewChapter.topics.map((topic, i) => (
                  <div key={i} className="flex items-start gap-2.5 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="h-5 w-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-cyan-400 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-slate-900 dark:text-slate-100 text-xs font-bold">{topic}</p>
                      <p className="text-slate-500 text-[11px]">সৃজনশীল (CQ) ও বহুনির্বাচনি (MCQ) পরীক্ষায় সর্বাধিক জিজ্ঞাসিত বোর্ড প্রশ্ন।</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 p-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <span className="text-[11px] text-slate-500 font-medium">
                সাজ্জাদ আইসিটি কেয়ার • মুখস্থ নয়, লজিক্যাল এপ্রোচ
              </span>
              <button
                id="close-preview-modal"
                onClick={() => {
                  setShowPreviewModal(false);
                  setPreviewChapter(null);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
