import { Assignment } from "../types";

export const COURSE_ASSIGNMENTS: Record<string, Assignment[]> = {
  // HSC ICT courses (HSC 27, HSC 28, HSC ICT standard)
  "hsc-ict": [
    {
      id: "asg-hsc-1",
      courseId: "hsc-ict",
      chapterNo: 1,
      title: "Global & BD ICT Technologies CQ Analysis",
      topic: "Virtual Reality, AI Ethics, Biometrics & Cryosurgery in Bangladesh",
      description: "Analyze the real-world impact of AI in agriculture and medical telemedicine in Bangladesh. Solve 3 creative board questions (CQ) with structured logic.",
      dueDate: "2026-11-05",
      totalMarks: 25,
      passingMarks: 15,
      weightagePercent: 10,
      skills: ["CQ Analysis", "Emerging Tech", "Ethics"]
    },
    {
      id: "asg-hsc-2",
      courseId: "hsc-ict",
      chapterNo: 2,
      title: "Network Topologies & Transmission Media Case Study",
      topic: "Star, Mesh & Hybrid Topology Comparative Design for College Campus",
      description: "Design a high-reliability campus network topology with cost calculation, bandwidth estimation, and fiber-optic backbone selection.",
      dueDate: "2026-11-18",
      totalMarks: 25,
      passingMarks: 15,
      weightagePercent: 10,
      skills: ["Networking", "Fiber Optics", "Topology Design"]
    },
    {
      id: "asg-hsc-3",
      courseId: "hsc-ict",
      chapterNo: 3,
      title: "Number Systems & 2's Complement Arithmetic",
      topic: "Binary, Octal, Hex Conversions, BCD, ASCII & Subtraction via 2's Complement",
      description: "Perform 10 complex multi-base conversions and solve signed arithmetic problems using 8-bit & 16-bit register representations.",
      dueDate: "2026-11-30",
      totalMarks: 30,
      passingMarks: 20,
      weightagePercent: 15,
      skills: ["Number Systems", "2's Complement", "Code Systems"]
    },
    {
      id: "asg-hsc-4",
      courseId: "hsc-ict",
      chapterNo: 3,
      title: "Logic Gates & Boolean Algebra Circuit Optimization",
      topic: "Universal NAND/NOR Gates, De Morgan's Law Proof & Adder Circuits",
      description: "Design and simplify a 3-variable logic truth table using Boolean postulates and build Half Adder / Full Adder circuits with universal NAND gates.",
      dueDate: "2026-12-14",
      totalMarks: 35,
      passingMarks: 22,
      weightagePercent: 15,
      skills: ["Boolean Algebra", "Logic Gates", "Circuit Design"]
    },
    {
      id: "asg-hsc-5",
      courseId: "hsc-ict",
      chapterNo: 4,
      title: "HTML5 Responsive Web Structure & Interactive Form",
      topic: "Semantic Tags, Complex Tables with Rowspan/Colspan, Media & Form Submission",
      description: "Build a valid, semantic HTML document for a student admission portal including an academic results table, embedded media, and accessible input fields.",
      dueDate: "2026-12-28",
      totalMarks: 30,
      passingMarks: 20,
      weightagePercent: 15,
      skills: ["HTML5", "Semantic Web", "Form Construction"]
    },
    {
      id: "asg-hsc-6",
      courseId: "hsc-ict",
      chapterNo: 5,
      title: "C Programming: Flowchart Logic & Conditional Algorithms",
      topic: "Algorithm & Flowchart Construction, Nested If-Else, Switch Statements",
      description: "Write C programs to find leap years, quadratic roots, and calculate student grades with clear flowcharts and pseudocode documentation.",
      dueDate: "2027-01-12",
      totalMarks: 35,
      passingMarks: 22,
      weightagePercent: 15,
      skills: ["C Programming", "Algorithms", "Flowcharts"]
    },
    {
      id: "asg-hsc-7",
      courseId: "hsc-ict",
      chapterNo: 5,
      title: "C Programming: Loops, Arrays & Custom Functions",
      topic: "For/While Loop Series Summation, 1D/2D Array Processing, Prime Numbers",
      description: "Implement Fibonacci series calculation, matrix multiplication, and modular functions in standard C with compiler testing.",
      dueDate: "2027-01-26",
      totalMarks: 40,
      passingMarks: 25,
      weightagePercent: 15,
      skills: ["C Loops", "Arrays", "Functions"]
    },
    {
      id: "asg-hsc-8",
      courseId: "hsc-ict",
      chapterNo: 6,
      title: "Relational Database Management & SQL Queries",
      topic: "Primary/Foreign Keys, 1:N Relations, SQL SELECT, INSERT, UPDATE, JOINs",
      description: "Develop a relational database schema for a student registry, establish table relationships, and write 8 analytical SQL queries.",
      dueDate: "2027-02-10",
      totalMarks: 30,
      passingMarks: 20,
      weightagePercent: 10,
      skills: ["SQL", "Relational DB", "Schema Design"]
    }
  ],

  // Web & AI Course assignments
  "web-ai": [
    {
      id: "asg-web-1",
      courseId: "web-ai",
      chapterNo: 1,
      title: "Modern Semantic UI & Tailwind CSS Component Architecture",
      topic: "Responsive Flexbox/Grid layouts, zero-pill discipline, WCAG typography",
      description: "Develop a fully responsive SaaS dashboard header and navigation system adhering to modern typography hierarchy and dark-mode tokens.",
      dueDate: "2026-11-10",
      totalMarks: 30,
      passingMarks: 20,
      weightagePercent: 15,
      skills: ["Tailwind CSS", "Responsive Design", "Accessibility"]
    },
    {
      id: "asg-web-2",
      courseId: "web-ai",
      chapterNo: 2,
      title: "JavaScript ES6+ & Asynchronous State Handling",
      topic: "Promises, Async/Await, Array Methods, Event Bubbling & LocalStorage",
      description: "Build an interactive task planner with persistent offline storage, input debounce, and real-time validation without external libraries.",
      dueDate: "2026-11-25",
      totalMarks: 30,
      passingMarks: 20,
      weightagePercent: 15,
      skills: ["JavaScript", "Async/Await", "DOM Events"]
    },
    {
      id: "asg-web-3",
      courseId: "web-ai",
      chapterNo: 3,
      title: "React Component Hierarchy & State Management",
      topic: "Custom Hooks, Context API, Controlled Inputs & Optimistic Updates",
      description: "Construct an interactive multi-step student admission workflow with custom validation hooks and smooth transitions.",
      dueDate: "2026-12-10",
      totalMarks: 35,
      passingMarks: 22,
      weightagePercent: 20,
      skills: ["React", "Custom Hooks", "State Management"]
    },
    {
      id: "asg-web-4",
      courseId: "web-ai",
      chapterNo: 4,
      title: "Firebase Firestore CRUD & Security Rules Architecture",
      topic: "Firestore Collections, OnSnapshot Real-time Subscriptions & Security Rules",
      description: "Implement real-time sync with role-based Firestore security rules preventing unauthorized student score mutations.",
      dueDate: "2026-12-24",
      totalMarks: 40,
      passingMarks: 25,
      weightagePercent: 25,
      skills: ["Firebase", "Firestore", "Security Rules"]
    },
    {
      id: "asg-web-5",
      courseId: "web-ai",
      chapterNo: 5,
      title: "Gemini API Full-Stack Integration & AI Grounding",
      topic: "Google GenAI SDK, Structured JSON Outputs, Prompt Engineering & Proxy Routes",
      description: "Build an AI academic tutor that reviews student C programming homework and generates line-by-line feedback and optimization tips.",
      dueDate: "2027-01-15",
      totalMarks: 45,
      passingMarks: 28,
      weightagePercent: 25,
      skills: ["Gemini API", "AI Engineering", "Full-Stack"]
    }
  ]
};

// Aliases for batch course IDs
COURSE_ASSIGNMENTS["hsc-ict-27"] = COURSE_ASSIGNMENTS["hsc-ict"];
COURSE_ASSIGNMENTS["hsc-ict-28"] = COURSE_ASSIGNMENTS["hsc-ict"];
COURSE_ASSIGNMENTS["hsc-ict-26"] = COURSE_ASSIGNMENTS["hsc-ict"];

export function getAssignmentsForCourse(courseId?: string): Assignment[] {
  if (!courseId) return COURSE_ASSIGNMENTS["hsc-ict"];
  return COURSE_ASSIGNMENTS[courseId] || COURSE_ASSIGNMENTS["hsc-ict"];
}
