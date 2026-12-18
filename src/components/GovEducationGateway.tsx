import React, { useState } from "react";
import { 
  Landmark, ExternalLink, Search, ShieldCheck, FileText, 
  Award, Globe, CheckCircle2, BookOpen, Cpu, Sparkles, Filter, ChevronRight
} from "lucide-react";
import { BANGLADESH_GOV_PORTALS } from "../data/coursesAndBooks";
import { GovInstitutionPortal } from "../types";

export default function GovEducationGateway() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = [
    "All",
    "General Board",
    "Technical Board",
    "Madrasah Board",
    "Apex ICT Institution",
    "Government Ministry & Directorate",
    "Results & Admission"
  ];

  const filteredPortals = BANGLADESH_GOV_PORTALS.filter((portal) => {
    const matchesCategory = selectedCategory === "All" || portal.category === selectedCategory;
    const matchesSearch = 
      portal.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      portal.nameBn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      portal.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (portal.division && portal.division.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "General Board":
        return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
      case "Technical Board":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "Madrasah Board":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "Apex ICT Institution":
        return "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
      case "Government Ministry & Directorate":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "Results & Admission":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default:
        return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  return (
    <section id="gov-education-gateway-section" className="py-12 space-y-10">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-xs font-black uppercase tracking-wider text-emerald-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Official Bangladesh Government Education & ICT Network
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
            বাংলাদেশ সরকার অনুমোদিত <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">শিক্ষা বোর্ড ও আইসিটি ইনস্টিটিউশন পোর্টাল হাব</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            সাজ্জাদ আইসিটি লার্নিং হাবের সাথে সংযুক্ত ঢাকা শিক্ষা বোর্ড, রাজশাহী শিক্ষা বোর্ড (জয়পুরহাট অঞ্চল), সকল সাধারণ শিক্ষা বোর্ড, বাংলাদেশ কারিগরি শিক্ষা বোর্ড (বিটিইবি), বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড, বাংলাদেশ কম্পিউটার কাউন্সিল (বিসিসি), আইসিটি বিভাগ এবং এনসিটিবির অফিসিয়াল লিঙ্ক ও নোটিশ পোর্টাল।
          </p>
        </div>
      </div>

      {/* Highlights Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-white">৯টি সাধারণ শিক্ষা বোর্ড</div>
            <div className="text-[11px] text-slate-400">ঢাকা, রাজশাহী, চট্টগ্রাম সহ সব</div>
          </div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-white">কারিগরি ও মাদ্রাসা বোর্ড</div>
            <div className="text-[11px] text-slate-400">BTEB ও আলিম আইসিটি কারিকুলাম</div>
          </div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-white">বিসিসি ও আইসিটি বিভাগ</div>
            <div className="text-[11px] text-slate-400">বাংলাদেশ কম্পিউটার কাউন্সিল (BCC)</div>
          </div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-white">এনসিটিবি ও ফলাফল পোর্টাল</div>
            <div className="text-[11px] text-slate-400">ই-বুক ও বোর্ড রেজাল্ট আর্কাইভ</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="শিক্ষা বোর্ড বা সরকারি প্রতিষ্ঠানের নাম খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="text-xs font-semibold text-slate-400">
            মোট প্রতিষ্ঠান সংযুক্ত: <span className="text-cyan-400 font-bold">{filteredPortals.length}</span> টি
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg font-bold shrink-0 transition-all ${
                  isSelected
                    ? "bg-cyan-500 text-slate-950 shadow-md"
                    : "bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800"
                }`}
              >
                {cat === "All" ? "সকল সরকারি পোর্টাল" : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Portals Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPortals.map((portal) => (
          <div
            key={portal.id}
            className="p-6 bg-slate-900 border border-slate-800 rounded-3xl hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between group shadow-xl hover:shadow-cyan-500/5 relative overflow-hidden"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${getCategoryColor(portal.category)}`}>
                  {portal.badge}
                </span>
                {portal.established && (
                  <span className="text-[10px] text-slate-500 font-mono">
                    Est. {portal.established}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-base font-black text-white group-hover:text-cyan-400 transition-colors leading-snug">
                  {portal.nameEn}
                </h3>
                <p className="text-xs font-medium text-emerald-400 mt-0.5">
                  {portal.nameBn}
                </p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                {portal.shortDescription}
              </p>
            </div>

            <div className="pt-6 border-t border-slate-800/80 mt-6 space-y-3">
              {portal.division && (
                <div className="text-[11px] text-slate-500 font-medium">
                  এলাকা / এখতিয়ার: <span className="text-slate-300">{portal.division}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <a
                  href={portal.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-4 py-2.5 bg-cyan-500/10 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/30 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5"
                >
                  <span>অফিসিয়াল ওয়েবসাইট</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                {portal.noticeUrl && (
                  <a
                    href={portal.noticeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1"
                    title="নোটিশ বোর্ড দেখুন"
                  >
                    <FileText className="h-3.5 w-3.5 text-amber-400" />
                    <span>নোটিশ</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
