import { Course, CourseChapter, Book, ClassSchedule, GovInstitutionPortal } from "../types";

export const HSC_ICT_CHAPTERS: CourseChapter[] = [
  {
    chapterNo: 1,
    title: "ICT: World & Bangladesh Perspective",
    bnTitle: "তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত",
    summary: "Global village infrastructure, emerging technologies, and ICT ethics.",
    topics: [
      {
        id: "ch1-global-village",
        title: "Concept of Global Village & Communication Elements",
        bnTitle: "বিশ্বগ্রাম ধারণা ও উপাদানসমূহ",
        subtopics: [
          "Hardware, Software, Connectivity, Data & Human Capacity",
          "E-Learning, Telemedicine, E-Governance & Outsourcing"
        ]
      },
      {
        id: "ch1-emerging-tech",
        title: "Virtual Reality, AI, Robotics & Cryosurgery",
        bnTitle: "ভার্চুয়াল রিয়েলিটি, কৃত্রিম বুদ্ধিমত্তা, রোবোটিক্স ও ক্রায়োসার্জারি",
        subtopics: [
          "VR Immersion Components & Medical Simulation",
          "AI Decision Systems, Expert Systems & Robotics Actuators",
          "Cryosurgery Liquid Nitrogen Tissue Treatment"
        ]
      },
      {
        id: "ch1-bio-nano",
        title: "Biometrics, Bioinformatics, Genetic Engineering & Nanotechnology",
        bnTitle: "বায়োমেট্রিক্স, বায়োইনফরমেটিক্স, জেনেটিক ইঞ্জিনিয়ারিং ও ন্যানোটেকনোলজি",
        subtopics: [
          "Fingerprint, Iris, Retina & DNA Behavioral/Physiological Recognition",
          "Recombinant DNA & Top-down / Bottom-up Nanofabrication",
          "ICT Ethics, Plagiarism & Cyber Security Laws"
        ]
      }
    ]
  },
  {
    chapterNo: 2,
    title: "Communication Systems & Networking",
    bnTitle: "কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং",
    summary: "Data transmission, wired/wireless media, topologies, and cloud computing.",
    topics: [
      {
        id: "ch2-transmission",
        title: "Data Communication Concept, Bandwidth & Transmission Modes",
        bnTitle: "ডেটা কমিউনিকেশন, ব্যান্ডউইথ ও ট্রান্সমিশন মোড",
        subtopics: [
          "Simplex, Half-Duplex & Full-Duplex Communication",
          "Synchronous, Asynchronous & Isochronous Methods",
          "Narrowband, Voiceband & Broadband Speeds"
        ]
      },
      {
        id: "ch2-media",
        title: "Guided & Unguided Transmission Media",
        bnTitle: "তারযুক্ত (গাইডেড) ও তারবিহীন (আনগাইডেড) মাধ্যম",
        subtopics: [
          "Twisted Pair, Coaxial & Optical Fiber (Total Internal Reflection)",
          "Radio Wave, Microwave (Terrestrial/Satellite) & Infrared",
          "Wi-Fi (802.11), Bluetooth (802.15), WiMAX (802.16) & 4G/5G"
        ]
      },
      {
        id: "ch2-topologies",
        title: "Network Devices, Topologies & Cloud Computing",
        bnTitle: "নেটওয়ার্ক ডিভাইস, টপোলজি ও ক্লাউড কম্পিউটিং",
        subtopics: [
          "Hub, Switch, Router, Gateway & NIC",
          "Bus, Ring, Star, Tree, Mesh & Hybrid Topologies",
          "IaaS, PaaS, SaaS & Public/Private/Hybrid Cloud Models"
        ]
      }
    ]
  },
  {
    chapterNo: 3,
    title: "Number Systems & Digital Devices",
    bnTitle: "সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস",
    summary: "Positional number bases, signed numbers with 2's complement, codes, and logic gates.",
    topics: [
      {
        id: "ch3-number-systems",
        title: "Number System History, Radix & Positional Types",
        bnTitle: "সংখ্যা পদ্ধতির ধারণা, বেজ ও প্রকারভেদ",
        subtopics: [
          "Non-positional vs Positional Number Systems",
          "Decimal (Base 10), Binary (Base 2), Octal (Base 8) & Hexadecimal (Base 16)"
        ]
      },
      {
        id: "ch3-conversions",
        title: "Inter-Base Conversions & Binary Arithmetic",
        bnTitle: "সংখ্যা পদ্ধতির পারস্পরিক রূপান্তর ও বাইনারি যোগ-বিয়োগ",
        subtopics: [
          "Decimal to Binary/Octal/Hex (Integer & Fraction)",
          "3-Bit Binary-Octal & 4-Bit Binary-Hexadecimal Grouping",
          "Direct Binary Addition & Subtraction Rules"
        ]
      },
      {
        id: "ch3-signed-number",
        title: "Signed Number & Concept of 2's Complement",
        bnTitle: "চিহ্নযুক্ত সংখ্যা (Signed Number) ও ২-এর পরিপূরক ধারণা",
        conceptSummary:
          "Computers store positive and negative numbers inside fixed 8-bit or 16-bit registers using a Sign Bit (MSB: 0 = +, 1 = -). Among the three signed number representations — Sign-Magnitude, 1's Complement, and 2's Complement — 2's Complement (1's Complement + 1) eliminates the double-zero problem and lets CPU adders perform subtraction directly via addition: A - B = A + (-B).",
        interactiveConcept: "twos-complement",
        subtopics: [
          "Sign Bit (MSB): 0 for Positive (+), 1 for Negative (-) in 8-bit / 16-bit Registers",
          "Sign-Magnitude Form (প্রকৃত মান গঠন) & Dual-Zero Limitation (+0 vs -0)",
          "1's Complement Form (১-এর পরিপূরক): Bitwise Inversion (0 ↔ 1)",
          "Concept of 2's Complement (২-এর পরিপূরক): 1's Complement + 1 & Signed Subtraction (যোগের মাধ্যমে বিয়োগ)"
        ]
      },
      {
        id: "ch3-codes",
        title: "Alphanumeric & Weighted Codes",
        bnTitle: "বিভিন্ন কোড (BCD, ASCII, Unicode)",
        subtopics: [
          "BCD (8421) vs Pure Binary Comparison",
          "ASCII-7 / ASCII-8 & Universal Unicode UTF-8/16 (Bangla Support)"
        ]
      },
      {
        id: "ch3-logic-gates",
        title: "Boolean Algebra, Logic Gates & Combinational Circuits",
        bnTitle: "বুলিয়ান অ্যালজেবরা, লজিক গেট ও ডিজিটাল সার্কিট",
        subtopics: [
          "De Morgan's Theorems & Boolean Expression Simplification",
          "Basic Gates (AND, OR, NOT) & Universal Gates (NAND, NOR)",
          "Encoder, Decoder, Half Adder, Full Adder & Flip-Flop Registers"
        ]
      }
    ]
  },
  {
    chapterNo: 4,
    title: "Web Design & HTML",
    bnTitle: "ওয়েব ডিজাইন পরিচিতি ও HTML",
    summary: "Website structures, domains, hosting, and complete semantic HTML coding.",
    topics: [
      {
        id: "ch4-web-structure",
        title: "Website Architecture, IP, Domain, URL & Hosting",
        bnTitle: "ওয়েবসাইট কাঠামো, ডোমেইন নাম ও হোস্টিং",
        subtopics: [
          "Static vs Dynamic Websites & Client-Server Architecture",
          "Tree, Linear, Network & Hybrid Website Structures",
          "HTML5 Document Skeleton: <!DOCTYPE html>, <html>, <head>, <body>"
        ]
      },
      {
        id: "ch4-formatting-lists",
        title: "Text Formatting, Hyperlinks, Images & Lists",
        bnTitle: "টেক্সট ফরম্যাটিং, হাইপারলিংক, ইমেজ ও লিস্ট ট্যাগ",
        subtopics: [
          "Formatting Tags: <b>, <i>, <u>, <sup>, <sub>, <font>",
          "Ordered (<ol>), Unordered (<ul>) & Nested Lists",
          "<a> Hyperlink (href, target) & <img> (src, alt, width, height)"
        ]
      },
      {
        id: "ch4-tables-forms",
        title: "Complex HTML Tables & Interactive Forms",
        bnTitle: "HTML টেবিল (rowspan, colspan) ও ফর্ম ডিজাইন",
        subtopics: [
          "<table>, <tr>, <th>, <td> with border, cellspacing & cellpadding",
          "Board CQ Rowspan & Colspan Merging Techniques",
          "<form>, <input>, <select> & Publishing to Live Server"
        ]
      }
    ]
  },
  {
    chapterNo: 5,
    title: "Programming Language (C)",
    bnTitle: "প্রোগ্রামিং ভাষা (সি প্রোগ্রামিং)",
    summary: "Algorithms, flowcharts, C syntax, conditional branching, loops, arrays & functions.",
    topics: [
      {
        id: "ch5-algo-flowchart",
        title: "Program Design, Algorithms & Flowcharts",
        bnTitle: "অ্যালগরিদম ও ফ্লোচার্ট অঙ্কন",
        subtopics: [
          "Generations of Programming Languages & Translator Programs (Compiler/Interpreter)",
          "Step-by-step Algorithm Drafting & Standard Flowchart Symbols"
        ]
      },
      {
        id: "ch5-c-basics",
        title: "C Structure, Data Types, Variables & Operators",
        bnTitle: "সি প্রোগ্রামের গঠন, ডেটা টাইপ ও অপারেটর",
        subtopics: [
          "#include <stdio.h>, main(), printf() & scanf() Format Specifiers",
          "int, float, double, char & Arithmetic/Relational/Logical Operators"
        ]
      },
      {
        id: "ch5-control-arrays",
        title: "Conditional Statements, Loops, Arrays & Functions",
        bnTitle: "কন্ডিশনাল স্টেটমেন্ট, লুপ, অ্যারে ও ফাংশন",
        subtopics: [
          "if-else, nested if-else & switch-case (Leap Year, Largest Number, Grading)",
          "for, while & do-while Loops (Series Sum, Factorial, Prime, GCD)",
          "1D Arrays, String Basics & User-Defined Functions"
        ]
      }
    ]
  },
  {
    chapterNo: 6,
    title: "Database Management System (DBMS)",
    bnTitle: "ডেটাবেজ ম্যানেজমেন্ট সিস্টেম",
    summary: "Relational tables, keys, cardinality, SQL queries, and database security.",
    topics: [
      {
        id: "ch6-rdbms-keys",
        title: "Database Hierarchy, Keys & Table Relationships",
        bnTitle: "ডেটাবেজের ধারণা, কী (Key) ও রিলেশনশিপ",
        subtopics: [
          "Bit -> Byte -> Field -> Record -> Table -> Database",
          "Primary Key, Composite Primary Key & Foreign Key",
          "1:1, 1:M, M:1 & M:M Relationships + Sorting & Indexing"
        ]
      },
      {
        id: "ch6-sql",
        title: "SQL Commands (DDL & DML) & Normalization",
        bnTitle: "SQL কুয়েরি ও নরমালাইজেশন",
        subtopics: [
          "CREATE TABLE, ALTER, DROP (DDL)",
          "SELECT, WHERE, ORDER BY, INSERT, UPDATE, DELETE (DML)",
          "Database Security, Cryptography & Encryption"
        ]
      }
    ]
  }
];

export const WEB_AI_CHAPTERS: CourseChapter[] = [
  {
    chapterNo: 1,
    title: "Modern Frontend Architecture (HTML5, Tailwind & Responsive UI)",
    bnTitle: "মডার্ন ফ্রন্টএন্ড ডিজাইন (HTML5 ও Tailwind CSS)",
    summary: "Semantic layouts, flexbox/grid mastery, and mobile-first styling.",
    topics: [
      {
        id: "web-mod1-html-css",
        title: "Semantic HTML5 & Utility-First Tailwind CSS",
        subtopics: [
          "Flexbox, CSS Grid & Responsive Breakpoints",
          "Design Systems, Typography & Accessible Contrast"
        ]
      }
    ]
  },
  {
    chapterNo: 2,
    title: "TypeScript, React & AI-Assisted Vibe Coding",
    bnTitle: "টাইপস্ক্রিপ্ট, রিয়্যাক্ট ও এআই কোডিং ওয়ার্কফ্লো",
    summary: "Component engineering, state hooks, and prompt-driven rapid prototyping.",
    topics: [
      {
        id: "web-mod2-react",
        title: "React Hooks, TypeScript Interfaces & AI Pair Programming",
        subtopics: [
          "Component Composition, Props & State Management",
          "Prompt Engineering for Clean Full-Stack Architecture"
        ]
      }
    ]
  },
  {
    chapterNo: 3,
    title: "Cloud Databases, Auth & Production Deployment",
    bnTitle: "ক্লাউড ডেটাবেজ (Firestore/SQL) ও ডিপ্লয়মেন্ট",
    summary: "Persisting live user data, authentication, and shipping production apps.",
    topics: [
      {
        id: "web-mod3-deploy",
        title: "Firestore Real-Time Sync, REST APIs & Hosting",
        subtopics: [
          "Real-time CRUD Operations & Security Rules",
          "Freelancing Portfolio & Client Delivery Checklist"
        ]
      }
    ]
  }
];

export const COURSES: Course[] = [
  {
    id: "hsc-ict-27",
    programNumber: "Program-1",
    admissionStatus: "Admission On-going",
    badge: "Admission On-going",
    title: "HSC-27 ICT Full Revision & Model Test for Best Preparation Program",
    category: "Academic",
    syllabus: "Chapters 1 to 6 Complete Board Syllabus Rapid Revision + CQ/MCQ Board Cracking & Model Tests",
    fee: 3000,
    description: "Dedicated revision and model test program crafted specifically for HSC 2027 candidates aiming for A+. Features rapid chapter-by-chapter concept brushups, 10-year board Creative Question (CQ) solving hacks, shortcut MCQ drills, and realistic timed board-standard model tests with zero memorization.",
    features: [
      "Program-1: Specially designed for HSC '27 candidates",
      "Admission On-going — Secure your seat today",
      "Rapid Chapter 1 to 6 Full Board Revision with high-yield focus",
      "Weekly Creative Question (CQ) Solving & Board Standard Model Tests",
      "MCQ Shortcut Techniques & 10-Year Test Paper Analysis",
      "Personalized exam evaluation, mistake breakdown & rank lists"
    ],
    hscYears: ["HSC 27"],
    batches: ["Batch 2027"],
    chapters: HSC_ICT_CHAPTERS,
    outline: [
      {
        month: "Phase 1",
        topic: "Chapters 1 & 2 Rapid Fire Revision + MCQ Shortcuts",
        details: [
          "World & Bangladesh Perspective + Communication Systems key CQ patterns",
          "VR, AI, Robotics, Biometrics, and transmission media board questions",
          "MCQ speed hacks & 100-question diagnostic test"
        ]
      },
      {
        month: "Phase 2",
        topic: "Chapter 3 Number Systems, Signed Numbers (2's Complement) & Logic Gates",
        details: [
          "Binary, Octal, Hex conversions & Signed Number 2's Complement board problems",
          "Logic gate simplification, truth table proofs, and universal gates",
          "CQ analysis of Encoder, Decoder, Adder and Flip-flops"
        ]
      },
      {
        month: "Phase 3",
        topic: "Chapter 4 HTML & Web Design Coding Tests",
        details: [
          "Real-time table construction, nested lists, image formatting & links",
          "Board CQ HTML code generation without syntax flaws",
          "Form inputs, CSS integration basics and timed code tests"
        ]
      },
      {
        month: "Phase 4",
        topic: "Chapter 5 C Programming Logic, Dry-runs & Algorithm Tracing",
        details: [
          "Looping constructs (for, while, do-while) and conditional branching CQs",
          "Array manipulation, series sum calculations, and prime number algorithms",
          "Writing error-free C code under board exam time constraints"
        ]
      },
      {
        month: "Phase 5",
        topic: "Chapter 6 DBMS & SQL Query Solving Challenges",
        details: [
          "Primary, foreign, and candidate keys identification",
          "SELECT, UPDATE, INSERT, DELETE queries and table relationships",
          "Database security and normal forms CQ cracking"
        ]
      },
      {
        month: "Phase 6",
        topic: "Board Standard Model Tests & Final Revision Drill",
        details: [
          "Comprehensive 50-mark CQ + 25-mark MCQ simulated board exams",
          "OMR sheet practice, time distribution and answer structuring hacks",
          "One-on-one mistake analysis and personalized score improvement"
        ]
      }
    ]
  },
  {
    id: "hsc-ict-28",
    programNumber: "Program-2",
    admissionStatus: "Admission On-going",
    badge: "Admission On-going",
    title: "HSC-28 Full Course with Concept Clarification Method",
    category: "Academic",
    syllabus: "Chapters 1 to 6 Complete Syllabus (HTML, C Programming, Digital Logic, SQL Database, Networking)",
    fee: 4500,
    description: "Complete foundational academic program for HSC 2028 candidates powered by Md. Sazzad Hossain's Concept Clarification Method. Build rock-solid logical foundations from absolute scratch so you understand every concept, code snippet, and logic circuit without rote memorization.",
    features: [
      "Program-2: Designed specifically for HSC '28 candidates",
      "Admission On-going — Start early with crystal-clear logic",
      "Sazzad's Concept Clarification Method: deep intuitive logic over memorization",
      "Interactive live programming in C and HTML from absolute ground up",
      "Chapter-wise colored concept notes, writer's reference PDFs & worksheets",
      "Regular chapter assessments, diagnostic quizzes & teacher assistance"
    ],
    hscYears: ["HSC 28"],
    batches: ["Batch 2028"],
    chapters: HSC_ICT_CHAPTERS,
    outline: [
      {
        month: "Part 1",
        topic: "Chapter 1: ICT World & Bangladesh Tech Foundations",
        details: [
          "Deep dive into VR, AI, Robotics, Cryosurgery, Biometrics & Nanotechnology",
          "Global networking ethics, cyber security awareness & societal impacts",
          "Interactive quiz, concept mind-maps and lecture notes distribution"
        ]
      },
      {
        month: "Part 2",
        topic: "Chapter 2: Communication Systems & Modern Networking",
        details: [
          "Data transmission modes (simplex, duplex) and transmission media",
          "Optical fiber fundamentals, wireless protocols (Wi-Fi, Bluetooth, 5G)",
          "Network topologies (Star, Mesh, Ring, Tree) and IP addressing architecture"
        ]
      },
      {
        month: "Part 3",
        topic: "Chapter 3: Number Systems, Signed Numbers (2's Complement) & Logic Gates",
        details: [
          "Intuitive base conversions (Decimal, Binary, Octal, Hexadecimal)",
          "Signed Number concept: Sign-Magnitude, 1's & 2's Complement + code systems (ASCII, Unicode)",
          "Boolean algebra, truth tables, and universal gate implementations"
        ]
      },
      {
        month: "Part 4",
        topic: "Chapter 4: Hands-on HTML Web Design & Architecture",
        details: [
          "Understanding web structure, client-server models, and domain/hosting",
          "Coding clean HTML tables, nested lists, images, and hyperlinks",
          "Hands-on web page project creation in interactive code lab"
        ]
      },
      {
        month: "Part 5",
        topic: "Chapter 5: C Programming Logic Building Blocks",
        details: [
          "Algorithm formulation and flowchart design with zero fear",
          "C syntax: variables, data types, condition checks (if-else, switch)",
          "Loops (for, while), 1D arrays, and writing clean structured algorithms"
        ]
      },
      {
        month: "Part 6",
        topic: "Chapter 6: Relational DBMS & SQL Mastery",
        details: [
          "Database concepts, tables, primary/foreign keys & ER relationships",
          "Writing SQL queries: SELECT, WHERE, ORDER BY, INSERT, UPDATE",
          "Foundational board CQ solving and chapter review tests"
        ]
      }
    ]
  },
  {
    id: "hsc-ict-26",
    title: "HSC 2026 Academic Premium ICT",
    category: "Academic",
    syllabus: "Chapters 1 to 6 (C programming, HTML codes, SQL DB, Boolean algebra & Gate analysis)",
    fee: 5000,
    description: "Complete preparation for HSC 2026 ICT board exam with zero memorization. Ideal for candidates who want to master C Programming and Database Management from basic to advanced.",
    features: [
      "Full board syllabus targeted for HSC '26 candidates",
      "C Programming and Boolean logic built from absolute scratch",
      "Weekly creative question (CQ) solving tests & review",
      "Smart lecture notes & standard reference book PDFs"
    ],
    hscYears: ["HSC 26"],
    batches: ["Batch 2026"],
    chapters: HSC_ICT_CHAPTERS
  },
  {
    id: "web-ai",
    title: "Web Design & Development using AI",
    category: "Technical",
    syllabus: "HTML5, CSS3, Tailwind CSS, JavaScript, React, AI Coding Companions & Full-stack Deployments",
    fee: 5000,
    duration: "4 Months (Practical Based)",
    description: "Learn professional web design and modern development. Supercharge your coding workflow using state-of-the-art AI design tools to build responsive web apps.",
    features: [
      "Modern React & Tailwind workflow",
      "Integrating AI engines in development processes",
      "Bespoke landing page construction",
      "Full-stack database integrations (Firestore/SQL)",
      "Freelancing guideline & portfolio creation"
    ],
    hscYears: ["HSC 27", "HSC 28", "HSC 26"],
    batches: ["Batch 2027", "Batch 2028", "Batch 2026"],
    chapters: WEB_AI_CHAPTERS
  }
];

export const BOOKS: Book[] = [
  {
    id: "mujibur-ict",
    title: "উচ্চ মাধ্যমিক তথ্য ও যোগাযোগ প্রযুক্তি (HSC ICT Comprehensive)",
    writer: "প্রকৌশলী মোঃ মুজিবুর রহমান (Engr. Md. Mujibur Rahman)",
    publication: "প্রকাশনী ও গবেষণা পরিষদ (NCTB অনুমোদিত)",
    editionYear: "২০২৬-২০২৮ সংশোধিত সংস্করণ (Revised Curriculum)",
    isNctbApproved: true,
    syllabusCategory: "Author Reference Guide",
    totalChapters: 6,
    downloadCount: 4280,
    downloadUrl: "https://nctb.gov.bd/site/page/hsc-ict-mujibur",
    description: "HSC শিক্ষার্থীদের সবচেয়ে জনপ্রিয় ও নির্ভুল পাঠ্য বই। বোর্ডের সৃজনশীল প্রশ্ন ও ব্যবহারিক পরীক্ষার জন্য প্রখ্যাত শিক্ষক ও প্রকৌশলী মুজিবুর রহমান স্যারের বিশদ বিশ্লেষণ।",
    chapters: [
      {
        chapterNo: 1,
        title: "তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ভার্চুয়াল রিয়েলিটি (VR)", "আর্টিফিশিয়াল ইন্টেলিজেন্স (AI)", "রোবোটিক্স", "ক্রায়োসার্জারি", "বায়োমেট্রিক্স ও বায়োইনফরমেটিক্স", "ন্যানোটেকনোলজি"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 2,
        title: "কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ডেটা ট্রান্সমিশন মোড ও মেথড", "অপটিক্যাল ফাইবার", "ওয়্যারলেস মাধ্যম (Wi-Fi, Bluetooth)", "নেটওয়ার্ক টপোলজি (Star, Mesh, Ring)", "ক্লাউড কম্পিউটিং"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 3,
        title: "সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস (Number Systems & Digital Logic)",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["বাইনারি, অক্টাল, হেক্সাডেসিমেল রূপান্তর", "১ ও ২-এর পরিপূরক বিয়োগ পদ্ধতি", "বুলিয়ান অ্যালজেবরা ও ডিমরগ্যান উপপাদ্য", "মৌলিক ও সর্বজনীন লজিক গেট", "এনকোডার, ডিকোডার, অ্যাডার ও ফ্লিপ-ফ্লপ"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 4,
        title: "ওয়েব ডিজাইন পরিচিতি ও HTML",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ওয়েব সাইট কাঠামো ও ডোমেইন হোস্টিং", "HTML ট্যাগ, অ্যাট্রিবিউট ও এলিমেন্ট", "টেবিল ও নেস্টেড লিস্ট তৈরি", "হাইপারলিংক ও ছবি যুক্তকরণ", "এইচটিএমএল ফর্ম ডিজাইন"],
        boardExamImportance: "Very High"
      },
      {
        chapterNo: 5,
        title: "প্রোগ্রামিং ভাষা (C Programming Language)",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["অ্যালগরিদম ও ফ্লোচার্ট অঙ্কন", "সি প্রোগ্রামিং ডেটা টাইপ ও ভ্যারিয়েবল", "শর্তযুক্ত ব্রাঞ্চিং (if-else, switch-case)", "লুপ গঠন (for, while, do-while)", "অ্যারে এবং ফাংশন ব্যবহারের নিয়ম"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 6,
        title: "ডেটাবেজ ম্যানেজমেন্ট সিস্টেম (DBMS & SQL)",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["RDBMS ধারণা ও ফিল্ড/রেকর্ড", "প্রাইমারি কি, কম্পোজিট কি ও ফরেন কি", "SQL কুয়েরি (SELECT, INSERT, UPDATE, DELETE)", "টেবিল রিলেশনশিপ ও নরমালাইজেশন", "ডেটাবেজ নিরাপত্তা ও এনক্রিপশন"],
        boardExamImportance: "Very High"
      }
    ]
  },
  {
    id: "mahbubur-ict",
    title: "সিস্টেম আইসিটি টেক্সট ও সহায়িকা (System HSC ICT Comprehensive)",
    writer: "প্রকৌশলী মোঃ মাহবুবুর রহমান (Engr. Md. Mahbubur Rahman)",
    publication: "সিস্টেম পাবলিকেশন্স (System Publications)",
    editionYear: "২০২৬-২০২৭ বোর্ড স্পেশাল সংস্করণ",
    isNctbApproved: true,
    syllabusCategory: "Author Reference Guide",
    totalChapters: 6,
    downloadCount: 3890,
    downloadUrl: "https://nctb.gov.bd/site/page/hsc-ict-mahbubur",
    description: "প্রকৌশলী মাহবুবুর রহমান স্যারের যুগান্তকারী বই, যাতে সি প্রোগ্রামিং অ্যালগরিদম ও এসকিউএল ডাটাবেজের নিখুঁত ড্রায়-রান সমাধান দেওয়া আছে।",
    chapters: [
      {
        chapterNo: 1,
        title: "তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["গ্লোবাল ভিলেজের উপাদান", "ক্রায়োসার্জারি ও চিকিৎসায় তথ্যপ্রযুক্তি", "জেনেটিক ইঞ্জিনিয়ারিং ও বায়োমেট্রিক্স", "সাইবার ক্রাইম ও হ্যাকিং প্রতিরোধ"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 2,
        title: "কমিউনিকেশন সিস্টেম ও কম্পিউটার নেটওয়ার্ক",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ব্যান্ডউইথ (Narrow, Voice, Broad)", "কো-অ্যাক্সিয়াল ও টুইস্টেড পেয়ার ক্যাবল", "সেলুলার ফোন নেটওয়ার্ক প্রজন্ম (4G/5G)", "আইপি অ্যাড্রেস ও সাবনেটিং"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 3,
        title: "সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["সংখ্যা পদ্ধতির রূপান্তর টেকনিক", "২-এর পরিপূরক যোগ ও বিয়োগের জটিল সমস্যা", "লজিক গেটের সত্যক সারণী প্রমাণ", "হাফ অ্যাডার দিয়ে ফুল অ্যাডার বাস্তবায়ন"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 4,
        title: "এইচটিএমএল ও ওয়েব পেজ ডিজাইন",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["এইচটিএমএল কোড সিনট্যাক্স", "টেবিলে rowspan ও colspan সমাধান", "চিত্র সংযোগ ও অ্যাবসলিউট পাথ", "ওয়েব পাবলিশিং ধাপসমূহ"],
        boardExamImportance: "Very High"
      },
      {
        chapterNo: 5,
        title: "সি প্রোগ্রামিং ও উন্নত অ্যালগরিদম",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ধারার যোগফল নির্ণয়ের সি প্রোগ্রাম", "মৌলিক সংখ্যা যাচাই অ্যালগরিদম", "লিপ ইয়ার এবং ত্রিভুজের ক্ষেত্রফল", "১-ডি ও ২-ডি অ্যারে বিশ্লেষণ"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 6,
        title: "রিলেশনাল ডেটাবেজ ম্যানেজমেন্ট সিস্টেম (SQL)",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ডেটা টেবিল রিলেশন (1:1, 1:N, N:M)", "এসকিউএল ক্লজ (WHERE, ORDER BY, GROUP BY)", "রিলেশন তৈরি ও ফিল্ড টাইপ নির্বাচন", "ডেটাবেজ অ্যাডমিনিস্ট্রেশন"],
        boardExamImportance: "Very High"
      }
    ]
  },
  {
    id: "lecture-ict",
    title: "লেকচার এইচএসসি আইসিটি টেস্ট পেপার ও সহায়ক গ্রন্থ (Lecture ICT Test Papers)",
    writer: "লেকচার বিষয়ভিত্তিক বিশেষজ্ঞ শিক্ষক প্যানেল (Lecture Editorial Board)",
    publication: "লেকচার পাবলিকেশন্স লিমিটেড (Lecture Publications Ltd.)",
    editionYear: "২০২৬-২০২৮ সর্বাধুনিক বোর্ড সংস্করণ",
    isNctbApproved: true,
    syllabusCategory: "Publication Test Paper",
    totalChapters: 6,
    downloadCount: 5120,
    downloadUrl: "https://lecture.com.bd",
    description: "দেশের শীর্ষস্থানীয় প্রকাশনা লেকচার পাবলিকেশন্সের টেস্ট পেপার ও বোর্ড সৃজনশীল প্রশ্নব্যাংক। বিগত ১০ বছরের ঢাকা, রাজশাহী সহ সকল বোর্ডের প্রশ্নোত্তর সংকলন।",
    chapters: [
      {
        chapterNo: 1,
        title: "বিশ্ব ও বাংলাদেশ প্রেক্ষিত - বোর্ড সিকিউ ও এমসিকিউ ব্যাংক",
        pdfUrl: "https://lecture.com.bd",
        topics: ["বোর্ড স্ট্যান্ডার্ড ১০০% কমন সৃজনশীল উদ্দীপক", "বিগত বছরের এমসিকিউ সমাধান", "শীর্ষ কলেজের টেস্ট পরীক্ষার প্রশ্নপত্র"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 2,
        title: "কমিউনিকেশন সিস্টেম ও নেটওয়ার্কিং - বোর্ড প্রশ্নব্যাংক",
        pdfUrl: "https://lecture.com.bd",
        topics: ["টপোলজি তুলনামূলক বোর্ড প্রশ্ন", "ট্রান্সমিশন মিডিয়া সম্পর্কিত উদ্দীপক", "হটস্পট ও ওয়াইম্যাক্স ব্যাখ্যা"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 3,
        title: "সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস - ১০ বছরের সমাধান",
        pdfUrl: "https://lecture.com.bd",
        topics: ["২-এর পরিপূরকের সকল বোর্ড প্রশ্ন ও শর্টকাট", "লজিক গেট রূপান্তর সৃজনশীল ব্যাংক", "অ্যাডার ও এনকোডারের ট্রুথ টেবিল প্রমাণ"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 4,
        title: "ওয়েব ডিজাইন ও HTML - বোর্ড কোডিং এক্সারসাইজ",
        pdfUrl: "https://lecture.com.bd",
        topics: ["বোর্ড উদ্দীপকে দেওয়া টেবিল কোড তৈরি", "নেস্টেড হাইপারলিংক কাঠামো", "ত্রুটি চিহ্নিতকরণ ও সংশোধন"],
        boardExamImportance: "Very High"
      },
      {
        chapterNo: 5,
        title: "সি প্রোগ্রামিং - বোর্ড স্ট্যান্ডার্ড প্রোগ্রাম ও ট্রেসিং",
        pdfUrl: "https://lecture.com.bd",
        topics: ["বোর্ড পরীক্ষায় আসা লুপ ও কন্ডিশন কোড", "ড্রায়-রান চার্ট তৈরি", "আউটপুট নির্ণয় করার প্রশ্নাবলী"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 6,
        title: "ডেটাবেজ ম্যানেজমেন্ট ও SQL - সিকিউ ও প্র্যাকটিস",
        pdfUrl: "https://lecture.com.bd",
        topics: ["এসকিউএল কুয়েরি সিনট্যাক্স বোর্ড প্রশ্ন", "রিলেশনশিপ ও প্রাইমারি কি উদ্দীপক", "কুয়েরি টেবিল আউটপুট ব্যাখ্যা"],
        boardExamImportance: "Very High"
      }
    ]
  },
  {
    id: "akshara-patra-ict",
    title: "অক্ষরপত্র তথ্য ও যোগাযোগ প্রযুক্তি (Akshara Patra HSC ICT)",
    writer: "মোহাম্মদ নাছির উদ্দিন ও মো: রুহুল আমিন (Akshara Patra Authors)",
    publication: "অক্ষরপত্র প্রকাশনী (Akshara Patra Prakashani)",
    editionYear: "২০২৬-২০২৭ এনসিটিবি অনুমোদিত সংস্করণ",
    isNctbApproved: true,
    syllabusCategory: "Author Reference Guide",
    totalChapters: 6,
    downloadCount: 3450,
    downloadUrl: "https://aksharapatra.com",
    description: "অক্ষরপত্র প্রকাশনীর সুবিন্যস্ত তথ্যবহুল পাঠ্যবই। স্পষ্ট সারসংক্ষেপ, চিত্রবহুল লজিক ডায়াগ্রাম এবং নিখুঁত সি ল্যাঙ্গুয়েজ অ্যালগরিদম ব্যাখ্যা।",
    chapters: [
      {
        chapterNo: 1,
        title: "তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত",
        pdfUrl: "https://aksharapatra.com",
        topics: ["গবেষণায় ভার্চুয়াল রিয়েলিটি", "বায়োমেট্রিক্সের নির্ভুলতা ও শনাক্তকরণ", "স্মার্ট বাংলাদেশ ভিশন ও আইসিটি"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 2,
        title: "কমিউনিকেশন সিস্টেম ও নেটওয়ার্ক",
        pdfUrl: "https://aksharapatra.com",
        topics: ["মডুলেশন ও ডিমডুলেশন", "স্যাটেলাইট ও মাইক্রোওয়েভ যোগাযোগ", "ওয়াই-ফাই ও ব্লুটুথ প্রোটোকল"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 3,
        title: "সংখ্যা পদ্ধতি ও ডিজিটাল লজিক সার্কিট",
        pdfUrl: "https://aksharapatra.com",
        topics: ["চিহ্নযুক্ত সংখ্যা ও ২-এর পরিপূরক", "সর্বজনীন গেট দিয়ে এক্স-অর ও এক্স-নর বাস্তবায়ন", "রেজিস্টার ও কাউন্টার সার্কিট"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 4,
        title: "এইচটিএমএল ওয়েব ডেভেলপমেন্ট",
        pdfUrl: "https://aksharapatra.com",
        topics: ["HTML5 বেসিক স্ট্রাকচার", "ফরমেটিং ও ফন্ট ট্যাগ", "ইমেজ ও ভিডিও এমবেডিং টেকনিক"],
        boardExamImportance: "Very High"
      },
      {
        chapterNo: 5,
        title: "সি প্রোগ্রামিং লজিক ডেভেলপমেন্ট",
        pdfUrl: "https://aksharapatra.com",
        topics: ["ভেরিয়েবল ও কনস্ট্যান্ট ডিক্লারেশন", "ইউজার ডিফাইন্ড ফাংশন", "লুপ ট্র্যাকিং ও ইনফিনিট লুপ ডিবাগিং"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 6,
        title: "ডেটাবেজ ও কোয়েরি ল্যাঙ্গুয়েজ",
        pdfUrl: "https://aksharapatra.com",
        topics: ["১ম, ২য় ও ৩য় স্বাভাবিকীকরণ (1NF, 2NF, 3NF)", "রিলেশনাল ইনটিগ্রিটি", "ডাটা টাইপ ও ফিল্ড প্রোপার্টিজ"],
        boardExamImportance: "Very High"
      }
    ]
  },
  {
    id: "nctb-board",
    title: "এনসিটিবি উচ্চ মাধ্যমিক তথ্য ও যোগাযোগ প্রযুক্তি মূল পাঠ্যবই (Official NCTB Textbook)",
    writer: "জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB Author Panel)",
    publication: "জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি, বাংলাদেশ)",
    editionYear: "২০২৬-২০২৮ শিক্ষাবর্ষের আবশ্যিক সংস্করণ",
    isNctbApproved: true,
    syllabusCategory: "Board Textbook",
    totalChapters: 6,
    downloadCount: 7850,
    downloadUrl: "https://nctb.gov.bd",
    description: "গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের শিক্ষা মন্ত্রণালয় অনুমোদিত উচ্চ মাধ্যমিকের একমাত্র অফিসিয়াল পাঠ্যপুস্তক। সকল শিক্ষা বোর্ডের পরীক্ষার মূল ভিত্তি।",
    chapters: [
      {
        chapterNo: 1,
        title: "তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ভার্চুয়াল রিয়েলিটি", "কৃত্রিম বুদ্ধিমত্তা", "রোবোটিক্স", "ক্রায়োসার্জারি", "মহাকাশ অভিযান ও তথ্যপ্রযুক্তি"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 2,
        title: "কমিউনিকেশন সিস্টেম ও নেটওয়ার্কিং",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ডেটা কমিউনিকেশনের উপাদান", "মাধ্যম (গাইডেড ও আনগাইডেড)", "ওয়্যারলেস কমিউনিকেশন ও টপোলজি"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 3,
        title: "সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["সংখ্যা পদ্ধতির রূপান্তর", "বাইনারি যোগ-বিয়োগ ও পরিপূরক", "বুলিয়ান উপপাদ্য ও ডিজিটাল লজিক গেট"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 4,
        title: "ওয়েব ডিজাইন পরিচিতি এবং এইচটিএমএল",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ওয়েব পেজের কাঠামো", "HTML ট্যাগ ও উপাদান", "টেবিল ও হাইপারলিংক তৈরি"],
        boardExamImportance: "Very High"
      },
      {
        chapterNo: 5,
        title: "প্রোগ্রামিং ভাষা (সি ল্যাঙ্গুয়েজ)",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["প্রোগ্রাম তৈরির ধাপসমূহ", "অ্যালগরিদম ও ফ্লোচার্ট", "সি ভাষার গঠন ও কন্ট্রোল স্টেটমেন্ট"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 6,
        title: "ডেটাবেজ ম্যানেজমেন্ট সিস্টেম",
        pdfUrl: "https://nctb.gov.bd",
        topics: ["ডেটাবেজের উপাদান", "রিলেশনশিপ ও কুয়েরি", "ডেটাবেজ সিকিউরিটি"],
        boardExamImportance: "Very High"
      }
    ]
  },
  {
    id: "panjeree-ict",
    title: "পাঞ্জেরী এইচএসসি আইসিটি মেড ইজি (Panjeree HSC ICT Made Easy)",
    writer: "পাঞ্জেরী একাডেমি প্যানেল (Panjeree Academic Panel)",
    publication: "পাঞ্জেরী পাবলিকেশন্স লি: (Panjeree Publications Ltd.)",
    editionYear: "২০২৬-২০২৮ বোর্ড সলিউশন ও টপ কলেজ সিলেকশন",
    isNctbApproved: true,
    syllabusCategory: "Publication Test Paper",
    totalChapters: 6,
    downloadCount: 3910,
    downloadUrl: "https://panjeree.com",
    description: "অধ্যায়ভিত্তিক বিগত বছরের বোর্ড ও ক্যাডেট কলেজ টেস্ট প্রশ্নের পূর্ণাঙ্গ সমাধান। সহজ ও সংক্ষিপ্ত নিয়মে পূর্ণ মার্কস অর্জনের বিশেষ গাইডলাইন।",
    chapters: [
      {
        chapterNo: 1,
        title: "বিশ্ব ও বাংলাদেশ প্রেক্ষিত - মেড ইজি অধ্যায়ভিত্তিক প্রশ্ন",
        pdfUrl: "https://panjeree.com",
        topics: ["জ্ঞান ও অনুধাবনমূলক নিশ্চিত কমন প্রশ্ন", "ক্যাডেট কলেজ সৃজনশীল প্রশ্ন ও উত্তর"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 2,
        title: "কমিউনিকেশন সিস্টেম ও নেটওয়ার্কিং মেড ইজি",
        pdfUrl: "https://panjeree.com",
        topics: ["নেটওয়ার্ক টপোলজি সিকিউ উত্তর কৌশল", "মিডিয়া সিলেকশন সমস্যা সমাধান"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 3,
        title: "সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস সলভার",
        pdfUrl: "https://panjeree.com",
        topics: ["২-এর পরিপূরক পার্থক্য নির্ণয়ের শর্টকাট মেথড", "বুলিয়ান সরলীকরণ প্র্যাকটিস সেট"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 4,
        title: "এইচটিএমএল ও ওয়েব পেজ মেড ইজি",
        pdfUrl: "https://panjeree.com",
        topics: ["এইচটিএমএল কোডিংয়ের বোর্ড প্রশ্নের নির্ভুল সমাধান", "টেবিল ও ফরম্যাটিং প্রশ্নব্যাংক"],
        boardExamImportance: "Very High"
      },
      {
        chapterNo: 5,
        title: "সি প্রোগ্রামিং ল্যাঙ্গুয়েজ মেড ইজি",
        pdfUrl: "https://panjeree.com",
        topics: ["সি প্রোগ্রামিং অ্যালগরিদম ও কোড গাইড", "ধারার যোগফল ও ফ্যাক্টোরিয়াল কোডিং"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 6,
        title: "ডেটাবেজ ও এসকিউএল কুয়েরি মেড ইজি",
        pdfUrl: "https://panjeree.com",
        topics: ["এসকিউএল কুয়েরি প্র্যাকটিস ওয়ার্কবুক", "রিলেশনাল মডেল সমস্যা সমাধান"],
        boardExamImportance: "Very High"
      }
    ]
  },
  {
    id: "joykoly-ict",
    title: "আইসিটি বিচিত্রা (ICT Bichitra - Joykoly Academic & Admission)",
    writer: "জয়কলি আইসিটি টিম ও ইঞ্জিনিয়ার্স ফোরাম (Joykoly Engineers Team)",
    publication: "জয়কলি পাবলিকেশন্স (Joykoly Publications)",
    editionYear: "২০২৬-২০২৭ একাডেমি ও ভর্তি প্রস্তুতি সংস্করণ",
    isNctbApproved: true,
    syllabusCategory: "Specialized Practice",
    totalChapters: 6,
    downloadCount: 3180,
    downloadUrl: "https://joykoly.com",
    description: "এইচএসসি পরীক্ষা এবং বিশ্ববিদ্যালয় ভর্তি পরীক্ষার জন্য আইসিটি বিষয়ের শীর্ষ স্পেশালাইজড বুক। শর্টকাট এমসিকিউ হ্যাকস ও কনসেপ্ট ক্লিয়ারিং গাইড।",
    chapters: [
      {
        chapterNo: 1,
        title: "তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত স্পেশাল",
        pdfUrl: "https://joykoly.com",
        topics: ["১০০% নিশ্চিত এমসিকিউ ট্রিকস", "বিশ্ব ও বাংলাদেশ প্রযুক্তি অর্জন ও সাল"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 2,
        title: "কমিউনিকেশন ও নেটওয়ার্কিং শর্টকাট",
        pdfUrl: "https://joykoly.com",
        topics: ["ব্যান্ডউইথ হিসেব করার কৌশল", "তারবিহীন যোগাযোগ ফ্রিকোয়েন্সি চার্ট"],
        boardExamImportance: "High"
      },
      {
        chapterNo: 3,
        title: "সংখ্যা পদ্ধতি ও ডিজিটাল লজিক শর্টকাট ট্রিকস",
        pdfUrl: "https://joykoly.com",
        topics: ["১০ সেকেন্ডে বেইজ রূপান্তরের গোপন কৌশল", "২-এর পরিপূরক ও ওভারফ্লো দ্রুত সমাধান"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 4,
        title: "এইচটিএমএল ও ওয়েব ডিজাইন বুলেটিন",
        pdfUrl: "https://joykoly.com",
        topics: ["এইচটিএমএল ট্যাগ লিস্ট ও ফাংশন", "বোর্ড পরীক্ষায় কমন ফরম্যাটিং ট্যাগ"],
        boardExamImportance: "Very High"
      },
      {
        chapterNo: 5,
        title: "সি প্রোগ্রামিং মাস্টার বুক",
        pdfUrl: "https://joykoly.com",
        topics: ["লুপ আউটপুট নির্ণয় করার সুপারহ্যাকস", "অ্যারে ইন্ডেক্সিং দ্রুত ক্যালকুলেশন"],
        boardExamImportance: "Critical"
      },
      {
        chapterNo: 6,
        title: "ডেটাবেজ ও এসকিউএল এক্সপার্ট হ্যান্ডবুক",
        pdfUrl: "https://joykoly.com",
        topics: ["এসকিউএল কমান্ড একনজরে", "প্রাইমারি কি শনাক্তকরণ টেকনিক"],
        boardExamImportance: "Very High"
      }
    ]
  }
];

export const BANGLADESH_GOV_PORTALS: GovInstitutionPortal[] = [
  // 1. General Education Boards (All 9 General Secondary and Higher Secondary Boards)
  {
    id: "dhaka-board",
    nameEn: "Higher Secondary Education Board, Dhaka, Bangladesh",
    nameBn: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, ঢাকা",
    category: "General Board",
    websiteUrl: "https://dhakaeducationboard.gov.bd",
    noticeUrl: "https://dhakaeducationboard.gov.bd/site/notices",
    syllabusUrl: "https://dhakaeducationboard.gov.bd",
    division: "Dhaka Division",
    established: "1921",
    shortDescription: "Official website for HSC/SSC curriculum, registration, examination circulars, center lists and result verification for Dhaka Education Board.",
    badge: "Official General Board",
    iconType: "board"
  },
  {
    id: "rajshahi-board",
    nameEn: "Higher Secondary and Secondary Education Board, Rajshahi",
    nameBn: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, রাজশাহী",
    category: "General Board",
    websiteUrl: "https://rajshahieducationboard.gov.bd",
    noticeUrl: "https://rajshahieducationboard.gov.bd/notice",
    syllabusUrl: "https://rajshahieducationboard.gov.bd",
    division: "Rajshahi Division (Joypurhat District Parent Board)",
    established: "1961",
    shortDescription: "Parent education board for Joypurhat, Rajshahi, Bogura, Pabna, Naogaon, Natore, Chapainawabganj, and Sirajganj districts. Official academic circulars and result publishing.",
    badge: "Joypurhat Parent Board",
    iconType: "board"
  },
  {
    id: "chattogram-board",
    nameEn: "Board of Intermediate and Secondary Education, Chattogram",
    nameBn: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, চট্টগ্রাম",
    category: "General Board",
    websiteUrl: "https://bise-ctg.gov.bd",
    noticeUrl: "https://bise-ctg.gov.bd",
    syllabusUrl: "https://bise-ctg.gov.bd",
    division: "Chattogram Division",
    established: "1995",
    shortDescription: "Serving Chattogram, Cox's Bazar, Rangamati, Khagrachhari, and Bandarban for HSC and SSC examination governance and academic administration.",
    badge: "Official General Board",
    iconType: "board"
  },
  {
    id: "cumilla-board",
    nameEn: "Board of Intermediate and Secondary Education, Cumilla",
    nameBn: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, কুমিল্লা",
    category: "General Board",
    websiteUrl: "https://comillaboard.portal.gov.bd",
    noticeUrl: "https://comillaboard.portal.gov.bd",
    syllabusUrl: "https://comillaboard.portal.gov.bd",
    division: "Cumilla Division",
    established: "1962",
    shortDescription: "Governs educational institutions in Cumilla, Noakhali, Feni, Brahmanbaria, Chandpur, and Lakshmipur districts.",
    badge: "Official General Board",
    iconType: "board"
  },
  {
    id: "jashore-board",
    nameEn: "Board of Intermediate and Secondary Education, Jashore",
    nameBn: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, যশোর",
    category: "General Board",
    websiteUrl: "https://www.jashoreboard.gov.bd",
    noticeUrl: "https://www.jashoreboard.gov.bd",
    syllabusUrl: "https://www.jashoreboard.gov.bd",
    division: "Khulna Division",
    established: "1963",
    shortDescription: "Pioneer education board in south-western Bangladesh providing online student services, registration, and examination results.",
    badge: "Official General Board",
    iconType: "board"
  },
  {
    id: "barishal-board",
    nameEn: "Board of Intermediate and Secondary Education, Barishal",
    nameBn: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, বরিশাল",
    category: "General Board",
    websiteUrl: "https://barisalboard.portal.gov.bd",
    noticeUrl: "https://barisalboard.portal.gov.bd",
    syllabusUrl: "https://barisalboard.portal.gov.bd",
    division: "Barishal Division",
    established: "1999",
    shortDescription: "Administering HSC and SSC academic programs across all coastal southern districts of Barishal division.",
    badge: "Official General Board",
    iconType: "board"
  },
  {
    id: "sylhet-board",
    nameEn: "Board of Intermediate and Secondary Education, Sylhet",
    nameBn: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, সিলেট",
    category: "General Board",
    websiteUrl: "https://sylhetboard.gov.bd",
    noticeUrl: "https://sylhetboard.gov.bd",
    syllabusUrl: "https://sylhetboard.gov.bd",
    division: "Sylhet Division",
    established: "1999",
    shortDescription: "Conducts HSC, SSC exams and academic monitoring for Sylhet, Moulvibazar, Habiganj, and Sunamganj districts.",
    badge: "Official General Board",
    iconType: "board"
  },
  {
    id: "dinajpur-board",
    nameEn: "Board of Intermediate and Secondary Education, Dinajpur",
    nameBn: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, দিনাজপুর",
    category: "General Board",
    websiteUrl: "https://dinajpuroboard.portal.gov.bd",
    noticeUrl: "https://dinajpuroboard.portal.gov.bd",
    syllabusUrl: "https://dinajpuroboard.portal.gov.bd",
    division: "Rangpur Division",
    established: "2006",
    shortDescription: "Administers secondary and higher secondary colleges and schools across all 8 northern districts of Rangpur division.",
    badge: "Official General Board",
    iconType: "board"
  },
  {
    id: "mymensingh-board",
    nameEn: "Board of Intermediate and Secondary Education, Mymensingh",
    nameBn: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, ময়মনসিংহ",
    category: "General Board",
    websiteUrl: "https://mymensingheducationboard.gov.bd",
    noticeUrl: "https://mymensingheducationboard.gov.bd",
    syllabusUrl: "https://mymensingheducationboard.gov.bd",
    division: "Mymensingh Division",
    established: "2017",
    shortDescription: "The latest general education board of Bangladesh, managing HSC and SSC exams for Mymensingh, Netrokona, Jamalpur, and Sherpur.",
    badge: "Official General Board",
    iconType: "board"
  },

  // 2. Specialized National Technical & Madrasah Boards
  {
    id: "bteb",
    nameEn: "Bangladesh Technical Education Board (BTEB)",
    nameBn: "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (বিটিইবি)",
    category: "Technical Board",
    websiteUrl: "https://bteb.gov.bd",
    noticeUrl: "https://bteb.gov.bd/site/view/notices",
    syllabusUrl: "https://bteb.gov.bd/site/page/curriculum",
    division: "National Technical Board",
    established: "1967",
    shortDescription: "National statutory body governing technical and vocational education (HSC Vocational, Diploma in Engineering, National Skills Certifications).",
    badge: "Govt Technical Body",
    iconType: "tech"
  },
  {
    id: "bmeb",
    nameEn: "Bangladesh Madrasah Education Board (BMEB)",
    nameBn: "বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড",
    category: "Madrasah Board",
    websiteUrl: "https://bmeb.gov.bd",
    noticeUrl: "https://bmeb.gov.bd/site/view/notices",
    syllabusUrl: "https://bmeb.gov.bd",
    division: "National Madrasah Board",
    established: "1978",
    shortDescription: "Autonomous statutory board responsible for regulating and conducting Alim (HSC equivalent with mandatory ICT subject) and Dakhil examinations in Bangladesh.",
    badge: "Govt Madrasah Body",
    iconType: "madrasah"
  },

  // 3. Apex ICT & Government Technology Institutions
  {
    id: "bcc",
    nameEn: "Bangladesh Computer Council (BCC)",
    nameBn: "বাংলাদেশ কম্পিউটার কাউন্সিল (বিসিসি)",
    category: "Apex ICT Institution",
    websiteUrl: "https://bcc.gov.bd",
    noticeUrl: "https://bcc.gov.bd/site/view/notices",
    syllabusUrl: "https://bcc.gov.bd/site/page/training",
    division: "National ICT Apex Body",
    established: "1990",
    shortDescription: "Statutory apex body under the ICT Division of Bangladesh promoting IT education, national data center infrastructure, cyber security, and technological capacity building.",
    badge: "Apex National ICT Body",
    iconType: "bcc"
  },
  {
    id: "ictd",
    nameEn: "Information and Communication Technology Division (ICTD)",
    nameBn: "তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ, গণপ্রজাতন্ত্রী বাংলাদেশ সরকার",
    category: "Apex ICT Institution",
    websiteUrl: "https://ictd.gov.bd",
    noticeUrl: "https://ictd.gov.bd/site/view/notices",
    syllabusUrl: "https://ictd.gov.bd",
    division: "Ministry of Posts, Telecommunications & IT",
    established: "2011",
    shortDescription: "The principal ministry division formulating national ICT policies, digital governance initiatives, smart generation skill training, and student tech innovations.",
    badge: "Ministry Division",
    iconType: "ministry"
  },
  {
    id: "nctb",
    nameEn: "National Curriculum and Textbook Board (NCTB)",
    nameBn: "জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)",
    category: "Government Ministry & Directorate",
    websiteUrl: "https://nctb.gov.bd",
    noticeUrl: "https://nctb.gov.bd/site/view/notices",
    syllabusUrl: "https://nctb.gov.bd/site/page/hsc-textbooks",
    division: "Autonomous Statutory Organization",
    established: "1954",
    shortDescription: "Government textbook authority developing and publishing official HSC ICT curriculum textbooks, syllabus revisions, and e-learning digital books for Bangladesh.",
    badge: "National Curriculum Body",
    iconType: "ministry"
  },
  {
    id: "dshe",
    nameEn: "Directorate of Secondary and Higher Education (DSHE)",
    nameBn: "মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)",
    category: "Government Ministry & Directorate",
    websiteUrl: "https://dshe.gov.bd",
    noticeUrl: "https://dshe.gov.bd/site/view/notices",
    syllabusUrl: "https://dshe.gov.bd",
    division: "Ministry of Education",
    established: "1983",
    shortDescription: "Governing secondary colleges and higher educational institutions, issuing academic calendars, teacher development guidelines, and scholarship circulars.",
    badge: "National Directorate",
    iconType: "ministry"
  },
  {
    id: "moedu",
    nameEn: "Ministry of Education, People's Republic of Bangladesh",
    nameBn: "শিক্ষা মন্ত্রণালয়, গণপ্রজাতন্ত্রী বাংলাদেশ সরকার",
    category: "Government Ministry & Directorate",
    websiteUrl: "https://moedu.gov.bd",
    noticeUrl: "https://moedu.gov.bd/site/view/notices",
    syllabusUrl: "https://moedu.gov.bd",
    division: "Government of Bangladesh",
    established: "1971",
    shortDescription: "Apex national ministry responsible for planning, policy development, education reform, and academic excellence across Bangladesh.",
    badge: "Apex Ministry",
    iconType: "ministry"
  },
  {
    id: "xiclassadmission",
    nameEn: "XI Class Online College Admission System",
    nameBn: "একাদশ শ্রেণিতে অনলাইন কলেজ ভর্তি পোর্টাল",
    category: "Results & Admission",
    websiteUrl: "https://xiclassadmission.gov.bd",
    noticeUrl: "https://xiclassadmission.gov.bd",
    syllabusUrl: "https://xiclassadmission.gov.bd",
    division: "Ministry of Education & Dhaka Board",
    established: "2015",
    shortDescription: "Official centralized national gateway for applying, merit lists, quota verification, and college admissions in Class XI for all education boards in Bangladesh.",
    badge: "Official XI Admission",
    iconType: "results"
  },
  {
    id: "eboardresults",
    nameEn: "Official Education Board Results Archive & Web Verification",
    nameBn: "শিক্ষা বোর্ড পরীক্ষার ফলাফল ও সনদ যাচাই পোর্টাল",
    category: "Results & Admission",
    websiteUrl: "https://eboardresults.com",
    noticeUrl: "http://www.educationboardresults.gov.bd",
    syllabusUrl: "https://eboardresults.com",
    division: "Inter-Board Coordination Committee",
    established: "2009",
    shortDescription: "Instant web-based official results and marksheet retrieval for HSC, Alim, HSC Vocational, and SSC for all Bangladeshi education boards.",
    badge: "Official Result Portal",
    iconType: "results"
  }
];

export const INITIAL_SCHEDULES: ClassSchedule[] = [
  {
    id: "sched-1",
    courseId: "hsc-ict",
    topic: "Introduction to C Programming: Simple Variables and Arithmetic Logic",
    date: "2026-07-18",
    time: "19:00",
    status: "Upcoming",
    meetingLink: "https://meet.google.com/abc-defg-hij"
  },
  {
    id: "sched-2",
    courseId: "web-ai",
    topic: "Responsive Web Layouts using Tailwind CSS Grid & Flexbox",
    date: "2026-07-19",
    time: "20:00",
    status: "Upcoming",
    meetingLink: "https://meet.google.com/xyz-uvwx-yz"
  },
  {
    id: "sched-3",
    courseId: "hsc-ict",
    topic: "Join online class by schedule.",
    date: "2026-07-16",
    time: "15:00",
    status: "Live",
    meetingLink: "https://meet.google.com/ict-live-session"
  }
];
