import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { HelpCircle, ChevronDown, Sparkles, BookOpen, CreditCard, Laptop, Award } from "lucide-react";

interface FAQItem {
  id: string;
  question: string;
  answer: React.ReactNode;
  category: "enrollment" | "classes" | "general";
  icon: React.ComponentType<{ className?: string }>;
}

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState<"all" | "enrollment" | "classes" | "general">("all");
  const [expandedId, setExpandedId] = useState<string | null>("enroll-1");

  const faqItems: FAQItem[] = [
    {
      id: "enroll-1",
      category: "enrollment",
      icon: CreditCard,
      question: "How can I enroll in a course at Sazzad ICT Learning HUB?",
      answer: (
        <span>
          Enrolling is direct and fast! Click on the <strong className="text-cyan-400 font-semibold">Course Catalog</strong> tab, browse our available programs (such as HSC ICT Academic, C Programming Masterclass, or Professional Web Development), and click the <strong>Enroll Now</strong> button. Complete the simple student registration form, and you will be instantly redirected to your personalized student dashboard.
        </span>
      ),
    },
    {
      id: "enroll-2",
      category: "enrollment",
      icon: CreditCard,
      question: "What payment systems are accepted for course fees?",
      answer: (
        <span className="space-y-2 block">
          <span>We support multiple payment channels to accommodate every student:</span>
          <span className="block pl-4 border-l-2 border-cyan-500/40 text-slate-300 mt-1">
            • <strong className="text-white">Mobile Wallets:</strong> You can send money directly to our official recipient number <strong className="text-cyan-300 font-black select-all px-1 bg-cyan-950/40 rounded border border-cyan-500/20">01725920977</strong> via <strong className="text-pink-400">bKash</strong>, <strong className="text-orange-400">Nagad</strong>, or <strong className="text-purple-400">Rocket</strong>.
          </span>
          <span className="block pl-4 border-l-2 border-cyan-500/40 text-slate-300 mt-1">
            • <strong className="text-white">SSLCommerz Gateway:</strong> You can initiate dynamic simulated secure transactions via SSLCommerz directly inside your student dashboard under your pending enrollment tab.
          </span>
        </span>
      ),
    },
    {
      id: "classes-1",
      category: "classes",
      icon: Laptop,
      question: "How are classes structured and how does the Interactive Logic Lab work?",
      answer: (
        <span>
          Our classes are structured visually so you learn with a <strong className="text-cyan-400 font-semibold">"Learn today. Lead tomorrow."</strong> logical model. Our customized, built-in <strong className="text-indigo-400 font-semibold">Interactive Logic Lab</strong> allows students to write and run C program algorithms, view detailed flowcharts, and solve boolean truth tables instantly in their browser with no code installs required.
        </span>
      ),
    },
    {
      id: "classes-2",
      category: "classes",
      icon: BookOpen,
      question: "Do I need to purchase external textbooks or guides?",
      answer: (
        <span>
          No additional purchases are necessary! Sazzad ICT Learning HUB features an integrated <strong className="text-cyan-400 font-semibold">Reference Book Store</strong>. Once admitted, you can view and read complete digital books and reference chapters written by prominent authors like Engr. Mujibur Rahman and Mahbubur Rahman directly through the app free of cost.
        </span>
      ),
    },
    {
      id: "general-1",
      category: "general",
      icon: HelpCircle,
      question: "Where is Sazzad ICT Learning HUB located?",
      answer: (
        <span>
          We are a premier hybrid learning institution! Our fully equipped physical learning lab is located in Bangladesh, while our robust digital ecosystem, real-time live classes, automated attendance engine, and programming laboratories serve students across the entire country 24/7 online.
        </span>
      ),
    },
    {
      id: "classes-3",
      category: "classes",
      icon: Award,
      question: "Will I receive an official certificate upon course completion?",
      answer: (
        <span>
          Absolutely! Upon completing all interactive classes, assignments, and passing the module test sheets inside your Student Portal, our system automatically issues a high-fidelity dynamic, secure verifiable completion certificate acknowledging your digital ICT excellence.
        </span>
      ),
    },
  ];

  const filteredItems = faqItems.filter(
    (item) => activeCategory === "all" || item.category === activeCategory
  );

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <section id="faq-section" className="py-20 bg-slate-900 text-white relative overflow-hidden border-t border-slate-800">
      {/* Visual background lights */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 shadow-inner">
            <Sparkles className="h-3.5 w-3.5" />
            Support Center
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Got questions about courses, admissions, fees, or our Interactive Labs? Find instant answers below.
          </p>
        </div>

        {/* Category Navigation Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10" id="faq-category-tabs">
          {(["all", "enrollment", "classes", "general"] as const).map((cat) => {
            const label = cat === "all" ? "All Questions" : cat === "enrollment" ? "Enrollment & Fees" : cat === "classes" ? "Classes & Lab" : "General";
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                id={`faq-tab-${cat}`}
                onClick={() => {
                  setActiveCategory(cat);
                  // Auto expand first matching element
                  const matched = faqItems.find(item => cat === "all" || item.category === cat);
                  if (matched) setExpandedId(matched.id);
                }}
                className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition duration-200 cursor-pointer ${
                  isActive
                    ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20"
                    : "bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/50"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Accordion Questions List */}
        <div className="space-y-4" id="faq-accordion">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => {
              const isExpanded = expandedId === item.id;
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.id}
                  layout="position"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                  id={`faq-item-card-${item.id}`}
                  className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                    isExpanded
                      ? "bg-slate-950/80 border-cyan-500/40 shadow-lg shadow-cyan-500/5"
                      : "bg-slate-950/30 hover:bg-slate-950/50 border-slate-800"
                  }`}
                >
                  <button
                    id={`faq-question-btn-${item.id}`}
                    onClick={() => toggleExpand(item.id)}
                    className="w-full text-left px-5 py-4 sm:py-5 flex items-start gap-4 cursor-pointer focus:outline-none"
                  >
                    <div className={`p-2.5 rounded-xl shrink-0 transition-colors ${
                      isExpanded ? "bg-cyan-500/15 text-cyan-400" : "bg-slate-900 text-slate-400"
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 pr-4 pt-1">
                      <span className="text-sm sm:text-base font-bold text-slate-100 block tracking-tight">
                        {item.question}
                      </span>
                    </div>
                    <div className="shrink-0 mt-1">
                      <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${
                        isExpanded ? "rotate-180 text-cyan-400" : ""
                      }`} />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={`faq-answer-block-${item.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                      >
                        <div className="px-5 pb-5 sm:pb-6 ml-14 text-xs sm:text-sm text-slate-300 leading-relaxed font-normal border-t border-slate-900/60 pt-4">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
