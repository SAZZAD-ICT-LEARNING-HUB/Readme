import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Camera, 
  Video, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Calendar, 
  Award, 
  Heart, 
  Send, 
  Users, 
  Clock, 
  MessageSquare,
  Gift,
  Coffee,
  Maximize2,
  Flame,
  Share2,
  ChevronLeft,
  ChevronRight,
  Music,
  MessageCircle,
  TrendingUp,
  Volume1
} from "lucide-react";
import { FarewellMessage } from "../types";
import { subscribeToFarewellMessages, addFarewellMessage } from "../lib/firestoreService";
import BatchStudents from "./BatchStudents";

export default function FarewellMemories() {
  // Sub-page active batch tab state
  const [selectedBatch, setSelectedBatch] = useState<"HSC 26" | "HSC 25" | "HSC 24">("HSC 26");

  // HSC 26 Media Hub states
  const [hsc26MediaTab, setHsc26MediaTab] = useState<"photos" | "reels" | "storybook">("photos");
  const [photoSubAlbum, setPhotoSubAlbum] = useState<"All" | "Joy" | "Awards" | "Gifts">("All");

  // Reels (Short Videos) State
  const [activeReelIndex, setActiveReelIndex] = useState<number>(0);
  const [isReelPlaying, setIsReelPlaying] = useState<boolean>(true);
  const [isReelMuted, setIsReelMuted] = useState<boolean>(false);
  const [reelLikes, setReelLikes] = useState<number[]>([184, 245, 198, 312]);
  const [hasLikedReel, setHasLikedReel] = useState<boolean[]>([false, false, false, false]);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [reelCommentText, setReelCommentText] = useState<string>("");
  const [isCommentDrawerOpen, setIsCommentDrawerOpen] = useState<boolean>(false);
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);

  const [reelsComments, setReelsComments] = useState<{ [key: string]: { id: string; user: string; text: string; time: string }[] }>({
    "reel-1": [
      { id: "c1", user: "Zihan Ahmed", text: "Best farewell ceremony ever! Still miss Sazzad Sir's multiplexer board explanation! 😭🔥", time: "2h ago" },
      { id: "c2", user: "Tasnia Chowdhury", text: "The glass crest is already on my reading desk! Proud to be an HSC 26 candidate! 🎓💖", time: "4h ago" },
      { id: "c3", user: "Rahat Kabir", text: "Can we talk about the grand dinner? The food was superb! 🍗🎉", time: "1d ago" }
    ],
    "reel-2": [
      { id: "c4", user: "Nayeem Islam", text: "This glass crest is gorgeous! Truly motivates us to score 100/100 in the main board exam!", time: "1h ago" },
      { id: "c5", user: "Ayesha Siddiqua", text: "Receiving the award from Sazzad Sir was a dream come true! 🥺🎓", time: "5h ago" }
    ],
    "reel-3": [
      { id: "c6", user: "Fahim Shahriar", text: "Those master booklets are literally saving my C programming marks right now! Highly recommended!", time: "30m ago" },
      { id: "c7", user: "Saima Rahman", text: "Custom souvenirs were so thoughtful. Thank you Sazzad ICT Learning Hub! 🎁", time: "3h ago" }
    ],
    "reel-4": [
      { id: "c8", user: "Tanvir Hasan", text: "Sazzad Sir is the absolute best! His friendly teaching style is unmatched in Joypurhat! 🙌", time: "10m ago" },
      { id: "c9", user: "Nusrat Jahan", text: "A teacher who actually cares about our concepts rather than memorizing board questions. Thank you, Sir!", time: "1d ago" }
    ]
  });

  // Storybook State
  const [currentStoryIndex, setCurrentStoryIndex] = useState<number>(0);

  // Photo Gallery lightbox state
  const [selectedImage, setSelectedImage] = useState<{ src: string; title: string; desc: string } | null>(null);

  // Video player simulation state
  const [activeVideoIndex, setActiveVideoIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [simulatedProgress, setSimulatedProgress] = useState<number>(35);
  const [simulatedTime, setSimulatedTime] = useState<string>("01:14");

  // Memory Wall state
  const [messages, setMessages] = useState<FarewellMessage[]>([]);
  const [newName, setNewName] = useState<string>("");
  const [newBatch, setNewBatch] = useState<string>("HSC 26");
  const [newText, setNewText] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);

  // Gallery Photos grouped by batch
  const galleryPhotos = {
    "HSC 26": [
      {
        src: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg",
        title: "HSC '26 Batch Joy & Mentorship",
        desc: "Lead Instructor Md Sazzad Hossain inspiring college candidates on their milestone day at Sazzad ICT Learning HUB.",
        category: "Joy"
      },
      {
        src: "/assets/aistudio/logo_9a2cc00c.jpg",
        title: "Official Branded Study Kits",
        desc: "Specially crafted academic memory folders, ICT master booklets, and customized souvenirs arranged for our farewell batch.",
        category: "Gifts"
      },
      {
        src: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg",
        title: "Inspiring Recognition",
        desc: "Outstanding performers receiving awards and best-wishes envelopes from Lead Instructor & CEO Md Sazzad Hossain.",
        category: "Awards"
      },
      {
        src: "/assets/aistudio/WhatsApp_Image_2026-08-03_at_7.10.27_PM_2a8675d6.jpeg",
        title: "Alumni Direct Support QR",
        desc: "24/7 alumni mentorship & final-minute HSC ICT review tips on Boolean logic and loop execution via WhatsApp Business.",
        category: "Joy"
      }
    ],
    "HSC 25": [
      {
        src: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg",
        title: "HSC '25 Mentorship Highlight",
        desc: "Lead Instructor Md Sazzad Hossain celebrating our high-achieving 2025 batch after completing their final mock exams."
      },
      {
        src: "/assets/aistudio/logo_9a2cc00c.jpg",
        title: "HSC '25 Peer Coding Workshop",
        desc: "Collaborative coding sessions focusing on loop traces and board exam C programming patterns."
      },
      {
        src: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg",
        title: "Alumni Certification Day",
        desc: "Sazzad Sir presenting excellence badges and certificates to HSC '25 toppers for stellar academic records."
      },
      {
        src: "/assets/aistudio/logo_9a2cc00c.jpg",
        title: "Sazzad Sir's Logic Seminar",
        desc: "A special seminar simplifying multiplexers and demultiplexers for HSC '25 candidates before their board exams."
      }
    ],
    "HSC 24": [
      {
        src: "/assets/aistudio/logo_9a2cc00c.jpg",
        title: "Pioneer HSC '24 Batch",
        desc: "Our pioneer batch celebrating their record GPA 5.00 results and expressing deep gratitude to Sazzad ICT Learning HUB."
      },
      {
        src: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg",
        title: "HSC '24 University Prep Camp",
        desc: "Special sessions geared towards university admission exams, focusing on advanced logic gate simplification and networking."
      },
      {
        src: "/assets/aistudio/WhatsApp_Image_2026-08-03_at_7.10.27_PM_2a8675d6.jpeg",
        title: "HSC '24 Alumni Connect",
        desc: "Continuous guidance and celebration shared between Lead Instructor Sazzad Sir and our pioneer batch of students."
      }
    ]
  };

  // HSC 26 Short Video Reels details
  const hsc26Reels = [
    {
      id: "reel-1",
      title: "HSC '26: The Milestone Farewell 🌸",
      music: "Sazzad ICT Hub Anthem - Remixed Beats",
      image: "/assets/aistudio/logo_9a2cc00c.jpg",
      views: "1.2K",
      desc: "Celebrating our core memories, shared struggles with Boolean logic, and unmatched milestone moments! #HSC26 #Farewell #SazzadICTHub",
      mentorTip: "🌟 Sazzad Sir's Blessing: 'Keep your basics strong, avoid rote memorization, and your college exams will feel like child's play!'",
    },
    {
      id: "reel-2",
      title: "Recognition of Hard Work: Crest Awards 🏆",
      music: "Success & Motivation Theme - Loop Track",
      image: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg",
      views: "1.8K",
      desc: "Honor and prestige! Presenting the customized golden-embossed glass crests to our toppers of HSC 2026 Batch. You earned it! #Achievements #AcademicPremium",
      mentorTip: "💡 Sazzad Sir's Guideline: 'A crest is not just a trophy, it is a reminder that logical consistency wins over brief bursts of effort.'",
    },
    {
      id: "reel-3",
      title: "Special Academic Books & Gifts 🎁",
      music: "Chill Study Beats - Chapter Revision Wave",
      image: "/assets/aistudio/logo_9a2cc00c.jpg",
      views: "980",
      desc: "Unboxing premium guidebooks, handwritten logic sheets, and personalized souvenir portfolios given to all farewell students. #Gifts #ICTGuide",
      mentorTip: "📘 Resource Tip: 'Use the chapter outline guides to review MCQ tricks. The last minute speed-runs are inside!'",
    },
    {
      id: "reel-4",
      title: "Meet our Lead Instructor: Md Sazzad Hossain 🎓",
      music: "Inspiring Corporate - Leadership Soundtrack",
      image: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg",
      views: "2.4K",
      desc: "Transforming the fear of ICT into a passion for logic and computer science in Joypurhat. #Mentor #Inspire",
      mentorTip: "🤝 'I don't just teach for board exams; I teach every student as a conception basic builder of ICT.'",
    }
  ];

  // HSC 26 Storybook steps
  const hsc26Storybook = [
    {
      step: "01",
      title: "The Reception & Badges",
      image: "/assets/aistudio/logo_9a2cc00c.jpg",
      heading: "Welcoming our HSC '26 Stars",
      text: "The day started at 03:00 PM as candidates arrived at Sazzad ICT Learning HUB. They were warmly received with flower bouquets and customized academic memory badges, capturing their first beautiful smiles."
    },
    {
      step: "02",
      title: "Final Exam Strategy & Guidelines",
      image: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg",
      heading: "Masterclass Speeches & Guidelines",
      text: "At 03:30 PM, Lead Instructor Md Sazzad Hossain delivered an emotional yet high-value guideline session, mapping out MCQ elimination tricks, CQ answer layouts, and pathways for engineering admissions."
    },
    {
      step: "03",
      title: "The Crest & Souvenir Awarding",
      image: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg",
      heading: "Crests of Honor Distribution",
      text: "The highlight of the day! Outstanding candidates received gorgeous customized glittering glass crests and scholarship best-wishes envelopes directly from Sazzad Sir, honoring their rigorous efforts."
    },
    {
      step: "04",
      title: "Academic Master Booklets & Souvenirs",
      image: "/assets/aistudio/WhatsApp_Image_2026-08-03_at_7.10.27_PM_2a8675d6.jpeg",
      heading: "Unboxing the Sazzad ICT Kit",
      text: "Each departing student was presented with a Sazzad ICT Hub gift hamper, containing customized guide booklets, WhatsApp mentorship access, and souvenirs designed to ace their upcoming exams."
    }
  ];

  // Video Highlights Playlist
  const videoClips = [
    {
      title: "Sazzad Sir's Farewell Guidance",
      duration: "03:45",
      timeText: "01:15",
      initialProgress: 33,
      desc: "Lead Instructor Md Sazzad Hossain delivering a core motivational speech on bypassing memorization during the upcoming HSC exam and planning CSE/Engineering pathways.",
      thumbnail: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg"
    },
    {
      title: "Grand Crest & Gift Distribution",
      duration: "04:12",
      timeText: "02:40",
      initialProgress: 64,
      desc: "Capturing the emotional and high-energy moment when each student was honored with customized crests, certificates, and academic guidebooks.",
      thumbnail: "/assets/aistudio/logo_9a2cc00c.jpg"
    },
    {
      title: "Students' Emotional Memories",
      duration: "05:30",
      timeText: "00:45",
      initialProgress: 14,
      desc: "HSC 2026 candidates sharing their core academic journey highlights, logic lab memories, and how they conquered complex Boolean simplification.",
      thumbnail: "/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg"
    }
  ];

  // Program Activities Timeline
  const programActivities = [
    {
      time: "03:00 PM - 03:30 PM",
      title: "Welcome Reception & Seats",
      desc: "Welcoming HSC '26 batch students with flower bouquets and distributing customized memory badges.",
      icon: Users,
      color: "from-blue-500 to-indigo-500"
    },
    {
      time: "03:30 PM - 04:30 PM",
      title: "Exemplary Guidance & Motivation",
      desc: "Detailed discussion on exam strategies, time management, and roadmap to university admission by Sazzad Sir.",
      icon: Award,
      color: "from-cyan-500 to-teal-500"
    },
    {
      time: "04:30 PM - 05:30 PM",
      title: "Crests & Best Performer Awards",
      desc: "Awarding premium glass crests to meritorious achievers and certificate folders to all candidates.",
      icon: Gift,
      color: "from-amber-500 to-orange-500"
    },
    {
      time: "05:30 PM - 06:15 PM",
      title: "Memory Reflections & Cake Cutting",
      desc: "Students shared their transformational stories of learning ICT without cramming. Completed with cake cutting.",
      icon: Heart,
      color: "from-pink-500 to-rose-500"
    },
    {
      time: "06:15 PM Onward",
      title: "Grand Dinner & Photo Sessions",
      desc: "Delicious buffet dinner accompanied by music, laughter, and high-resolution photo sessions.",
      icon: Coffee,
      color: "from-purple-500 to-indigo-500"
    }
  ];

  // Simulated player active video change
  useEffect(() => {
    const video = videoClips[activeVideoIndex];
    setSimulatedProgress(video.initialProgress);
    setSimulatedTime(video.timeText);
  }, [activeVideoIndex]);

  // Simulated video playback effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setSimulatedProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
        
        // Update countdown time slightly
        setSimulatedTime(prev => {
          const parts = prev.split(":");
          let min = parseInt(parts[0]);
          let sec = parseInt(parts[1]) + 1;
          if (sec >= 60) {
            min += 1;
            sec = 0;
          }
          return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Subscribe to real-time memory wall messages
  useEffect(() => {
    const unsubscribe = subscribeToFarewellMessages((data) => {
      if (data.length === 0) {
        // If Firestore is empty, we will show some beautiful default seeds
        setMessages([
          {
            id: "seed-1",
            name: "Md Sazzad Hossain",
            batch: "CEO & Founder",
            text: "My warmest blessings to all my dear students of HSC '26 batch! You have mastered the C programs, logic gates, and web architectures brilliantly. Learn today, and lead Bangladesh tomorrow!",
            createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
          },
          {
            id: "seed-2",
            name: "Abir Hasan",
            batch: "HSC 26",
            text: "Sazzad Sir's diagrammatic logic gate representation made ICT my easiest subject. This farewell program was unforgettable, especially the glass crests and grand dinner!",
            createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
          },
          {
            id: "seed-3",
            name: "Tasnia Rahman",
            batch: "HSC 26",
            text: "Thank you Sazzad ICT HUB! The interactive logic lab and books store guided me for my academic exams. Wishing massive success to my batchmates!",
            createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
          }
        ]);
      } else {
        setMessages(data);
      }
    });
    return () => unsubscribe();
  }, []);

  // Post memory to wall
  const handlePostMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newText.trim()) return;

    setIsSubmitting(true);
    try {
      await addFarewellMessage({
        name: newName.trim(),
        batch: newBatch.trim() || "HSC 26",
        text: newText.trim()
      });
      setNewText("");
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to post message: ", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="farewell-page" className="bg-slate-950 text-white min-h-screen">
      
      {/* Banner Hero */}
      <section className="relative overflow-hidden py-24 border-b border-slate-900 bg-slate-950">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-gradient-to-r from-pink-500/10 to-indigo-500/10 border border-pink-500/20 rounded-full text-pink-400 text-xs sm:text-sm font-extrabold tracking-wider uppercase animate-pulse">
            <Sparkles className="h-4 w-4 text-pink-400" />
            Batch Celebrations & Student Actives
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none">
            Student Activities & <br />
            <span className="bg-gradient-to-r from-pink-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Farewell Memories
            </span>
          </h1>
          
          <p className="text-slate-300 text-base sm:text-xl max-w-3xl mx-auto leading-relaxed">
            Explore our rich high-school batch celebrations, custom crest awards, and wisdom guidance sessions from Sazzad ICT Learning HUB—the #1 Premier ICT Academy in Joypurhat.
          </p>
        </div>
      </section>

      {/* Main Section Content Wrapper */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-24">

        {/* Photo Gallery Grid */}
        <section id="farewell-photos" className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-900 pb-6">
            <div className="space-y-2">
              <span className="text-cyan-400 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                <Camera className="h-4 w-4" />
                Snapshot Album
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Farewell Photo Memories
              </h2>
              <p className="text-slate-400 text-sm max-w-md font-normal">
                Select from our benchmark academic batches to view detailed event logs and memorable photo frames.
              </p>
            </div>

            {/* Batch Selector Sub-Page Navigation */}
            <div className="flex bg-slate-900/90 border border-slate-800/80 p-1.5 rounded-2xl w-full md:w-auto self-start md:self-end justify-around md:justify-start gap-1 shadow-inner">
              {(["HSC 26", "HSC 25", "HSC 24"] as const).map((batch) => (
                <button
                  key={batch}
                  id={`batch-tab-btn-${batch.replace(" ", "-").toLowerCase()}`}
                  onClick={() => setSelectedBatch(batch)}
                  className={`px-5 py-2.5 text-xs sm:text-sm font-black rounded-xl transition-all duration-300 cursor-pointer ${
                    selectedBatch === batch
                      ? "bg-gradient-to-r from-pink-600 to-indigo-600 text-white shadow-lg shadow-pink-500/15"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                  }`}
                >
                  {batch} Batch
                </button>
              ))}
            </div>
          </div>

          {/* Sub-tabs navigation only for HSC 26 Batch */}
          {selectedBatch === "HSC 26" && (
            <div className="flex flex-wrap items-center justify-center gap-3 bg-slate-900/40 border border-slate-800/85 p-2 rounded-2xl max-w-xl mx-auto mb-10 shadow-lg">
              <button
                onClick={() => setHsc26MediaTab("photos")}
                className={`flex items-center gap-2 px-4.5 py-2.5 text-xs font-black rounded-xl transition cursor-pointer ${
                  hsc26MediaTab === "photos"
                    ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20"
                    : "text-slate-300 hover:bg-slate-800/60"
                }`}
              >
                <Camera className="h-4 w-4" />
                Photo Albums
              </button>
              <button
                onClick={() => setHsc26MediaTab("reels")}
                className={`flex items-center gap-2 px-4.5 py-2.5 text-xs font-black rounded-xl transition cursor-pointer ${
                  hsc26MediaTab === "reels"
                    ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md shadow-pink-500/20"
                    : "text-slate-300 hover:bg-slate-800/60"
                }`}
              >
                <Flame className="h-4 w-4 text-pink-400 fill-pink-400 animate-pulse" />
                Short Video Reels
              </button>
              <button
                onClick={() => setHsc26MediaTab("storybook")}
                className={`flex items-center gap-2 px-4.5 py-2.5 text-xs font-black rounded-xl transition cursor-pointer ${
                  hsc26MediaTab === "storybook"
                    ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/20"
                    : "text-slate-300 hover:bg-slate-800/60"
                }`}
              >
                <Award className="h-4 w-4" />
                Farewell Storybook
              </button>
            </div>
          )}

          {/* Display logic depending on active batch & active sub-tab */}
          {selectedBatch === "HSC 26" ? (
            <div>
              {/* PHOTO GALLERY SUB-TAB */}
              {hsc26MediaTab === "photos" && (
                <div className="space-y-6">
                  {/* Category filters inside HSC 26 Albums */}
                  <div className="flex flex-wrap gap-2.5 mb-8 justify-center sm:justify-start">
                    {([
                      { id: "All", label: "📁 All Memories" },
                      { id: "Joy", label: "🌸 Celebration Joy" },
                      { id: "Awards", label: "🏆 Crests & Rewards" },
                      { id: "Gifts", label: "🎁 Gift Souvenirs" }
                    ] as const).map((subTab) => (
                      <button
                        key={subTab.id}
                        onClick={() => setPhotoSubAlbum(subTab.id)}
                        className={`px-4 py-2 text-xs font-extrabold rounded-xl border transition cursor-pointer ${
                          photoSubAlbum === subTab.id
                            ? "bg-slate-800 border-cyan-500 text-cyan-400 shadow shadow-cyan-500/10"
                            : "bg-slate-900/40 border-slate-800/60 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                        }`}
                      >
                        {subTab.label}
                      </button>
                    ))}
                  </div>

                  {/* Dynamic Photo Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                    {galleryPhotos["HSC 26"]
                      .filter(photo => photoSubAlbum === "All" || photo.category === photoSubAlbum)
                      .map((photo, index) => (
                        <div 
                          key={`HSC-26-${index}`}
                          id={`photo-card-HSC-26-${index}`}
                          onClick={() => setSelectedImage(photo)}
                          className="group cursor-pointer bg-slate-900/40 border border-slate-800/60 rounded-3xl overflow-hidden hover:border-cyan-500/40 hover:shadow-2xl hover:shadow-cyan-500/5 transition-all duration-300 flex flex-col h-full animate-fade-in"
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                            <img 
                              src={photo.src} 
                              alt={photo.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-4">
                              <div className="p-2.5 bg-cyan-500 rounded-xl text-slate-950 font-black flex items-center justify-center shadow-lg">
                                <Maximize2 className="h-4 w-4" />
                              </div>
                            </div>
                          </div>
                          <div className="p-6 flex-grow space-y-2 flex flex-col justify-between">
                            <div className="space-y-2">
                              <span className="text-[10px] font-extrabold px-2.5 py-0.5 bg-slate-800 text-cyan-300 border border-slate-700 rounded-full w-fit block">
                                {photo.category} Category
                              </span>
                              <h3 className="font-black text-base sm:text-lg text-slate-100 group-hover:text-cyan-400 transition-colors">
                                {photo.title}
                              </h3>
                              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                                {photo.desc}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* REELS (SHORT VIDEOS) SUB-TAB */}
              {hsc26MediaTab === "reels" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Smartphone Mockup (Col 5) */}
                  <div className="lg:col-span-5 flex justify-center">
                    <div className="relative aspect-[9/16] w-full max-w-[340px] bg-slate-950 rounded-[44px] border-[10px] border-slate-900 overflow-hidden shadow-2xl shadow-indigo-500/5 ring-1 ring-slate-800/80 group">
                      
                      {/* Smartphone Top Notch/Punch hole */}
                      <div className="absolute top-3 inset-x-0 mx-auto w-24 h-5 bg-slate-900 rounded-full z-30 flex items-center justify-center">
                        <div className="w-2.5 h-2.5 bg-slate-950 rounded-full border border-slate-850" />
                      </div>

                      {/* Active Reel Image with Ken-burns effect */}
                      <div className="absolute inset-0 w-full h-full bg-slate-950 z-0 select-none">
                        <motion.img
                          key={activeReelIndex}
                          src={hsc26Reels[activeReelIndex].image}
                          alt={hsc26Reels[activeReelIndex].title}
                          className="w-full h-full object-cover filter brightness-[0.85] contrast-[1.05]"
                          initial={{ scale: 1.05 }}
                          animate={{ scale: isReelPlaying ? 1.15 : 1.05 }}
                          transition={{ duration: 8, ease: "linear", repeat: isReelPlaying ? Infinity : 0, repeatType: "reverse" }}
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Double tap gesture receiver */}
                      <div 
                        className="absolute inset-0 z-10 cursor-pointer"
                        onClick={(e) => {
                          // Custom double tap detection
                          if (e.detail === 2) {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const x = e.clientX - rect.left;
                            const y = e.clientY - rect.top;
                            
                            // Add heart particle
                            const heartId = Date.now();
                            setFloatingHearts(prev => [...prev, { id: heartId, x, y }]);
                            
                            // Increment likes count for active reel
                            const updatedLikes = [...reelLikes];
                            updatedLikes[activeReelIndex] += 1;
                            setReelLikes(updatedLikes);
                            
                            // Auto-clean heart particle
                            setTimeout(() => {
                              setFloatingHearts(prev => prev.filter(h => h.id !== heartId));
                            }, 1200);
                          } else {
                            // Single tap: toggle play/pause
                            setIsReelPlaying(!isReelPlaying);
                          }
                        }}
                      />

                      {/* Render Floating Hearts */}
                      <AnimatePresence>
                        {floatingHearts.map((heart) => (
                          <motion.div
                            key={heart.id}
                            initial={{ opacity: 1, scale: 0.8, x: heart.x - 20, y: heart.y - 20 }}
                            animate={{ opacity: 0, scale: 2.2, y: heart.y - 150, rotate: (Math.random() - 0.5) * 45 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="absolute z-30 pointer-events-none text-pink-500 drop-shadow-lg"
                          >
                            <Heart className="h-10 w-10 fill-pink-500 text-pink-500" />
                          </motion.div>
                        ))}
                      </AnimatePresence>

                      {/* Ambient Glow / Grid Pattern on Top */}
                      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80 pointer-events-none z-10" />

                      {/* Right Side Buttons Overlay */}
                      <div className="absolute right-3 bottom-24 z-20 flex flex-col gap-5 items-center">
                        
                        {/* Heart Button */}
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            const updatedLikes = [...reelLikes];
                            const updatedHasLiked = [...hasLikedReel];
                            
                            if (updatedHasLiked[activeReelIndex]) {
                              updatedLikes[activeReelIndex] -= 1;
                              updatedHasLiked[activeReelIndex] = false;
                            } else {
                              updatedLikes[activeReelIndex] += 1;
                              updatedHasLiked[activeReelIndex] = true;
                              
                              // Spawn a few floating hearts automatically!
                              const mockHearts = Array.from({ length: 3 }).map((_, i) => ({
                                id: Date.now() + i,
                                x: 120 + (Math.random() - 0.5) * 60,
                                y: 200 + (Math.random() - 0.5) * 60
                              }));
                              setFloatingHearts(prev => [...prev, ...mockHearts]);
                              mockHearts.forEach((mh) => {
                                setTimeout(() => {
                                  setFloatingHearts(prev => prev.filter(h => h.id !== mh.id));
                                }, 1200);
                              });
                            }
                            
                            setReelLikes(updatedLikes);
                            setHasLikedReel(updatedHasLiked);
                          }}
                          className="flex flex-col items-center gap-1 cursor-pointer group"
                        >
                          <div className="p-3 rounded-full bg-black/50 backdrop-blur-md border border-slate-800 hover:scale-110 active:scale-95 transition text-white">
                            <Heart className={`h-5 w-5 transition ${
                              hasLikedReel[activeReelIndex] 
                                ? "fill-pink-500 text-pink-500 scale-110" 
                                : "text-white group-hover:text-pink-400"
                            }`} />
                          </div>
                          <span className="text-[10px] font-black text-white font-mono drop-shadow-md">
                            {reelLikes[activeReelIndex]}
                          </span>
                        </button>

                        {/* Comments Toggle Button */}
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsCommentDrawerOpen(!isCommentDrawerOpen);
                          }}
                          className="flex flex-col items-center gap-1 cursor-pointer group"
                        >
                          <div className="p-3 rounded-full bg-black/50 backdrop-blur-md border border-slate-800 hover:scale-110 transition text-white">
                            <MessageCircle className="h-5 w-5 text-white group-hover:text-cyan-400" />
                          </div>
                          <span className="text-[10px] font-black text-white font-mono drop-shadow-md">
                            {reelsComments[hsc26Reels[activeReelIndex].id].length}
                          </span>
                        </button>

                        {/* Share Button */}
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setCopiedNotification(true);
                            navigator.clipboard.writeText(window.location.href);
                            setTimeout(() => setCopiedNotification(false), 2000);
                          }}
                          className="flex flex-col items-center gap-1 cursor-pointer group"
                        >
                          <div className="p-3 rounded-full bg-black/50 backdrop-blur-md border border-slate-800 hover:scale-110 transition text-white">
                            <Share2 className="h-5 w-5 text-white group-hover:text-indigo-400" />
                          </div>
                          <span className="text-[10px] font-black text-white font-mono drop-shadow-md">
                            Share
                          </span>
                        </button>

                      </div>

                      {/* Bottom Text Details overlay */}
                      <div className="absolute bottom-4 left-4 right-14 z-20 text-white space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-[9px] font-extrabold text-slate-950 shrink-0">
                            S
                          </div>
                          <span className="text-xs font-black tracking-tight drop-shadow">@sazzad_ict_hub</span>
                          <span className="px-1.5 py-0.5 bg-cyan-500 text-slate-950 text-[8px] font-black rounded uppercase">Verified</span>
                        </div>

                        <p className="text-[10px] text-slate-100 font-medium leading-relaxed drop-shadow-md line-clamp-2">
                          {hsc26Reels[activeReelIndex].desc}
                        </p>

                        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur px-2.5 py-1 rounded-full border border-slate-800/60 w-fit">
                          <Music className="h-3 w-3 text-cyan-400 shrink-0 animate-spin" style={{ animationDuration: '3s' }} />
                          <div className="w-24 overflow-hidden relative h-3">
                            <span className="text-[9px] font-mono font-bold text-slate-300 absolute whitespace-nowrap animate-pulse">
                              {hsc26Reels[activeReelIndex].music}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Play/Pause center flash indicator */}
                      {!isReelPlaying && (
                        <div className="absolute inset-0 m-auto h-12 w-12 bg-black/60 rounded-full flex items-center justify-center z-15 pointer-events-none">
                          <Play className="h-6 w-6 fill-white text-white ml-0.5" />
                        </div>
                      )}

                      {/* Custom Comments Slider Drawer (Inside the phone viewport) */}
                      <AnimatePresence>
                        {isCommentDrawerOpen && (
                          <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25 }}
                            className="absolute inset-x-0 bottom-0 h-[65%] bg-slate-950 border-t border-slate-800 z-30 rounded-t-3xl flex flex-col p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                              <span className="text-[10px] uppercase font-black text-slate-400">
                                Comments ({reelsComments[hsc26Reels[activeReelIndex].id].length})
                              </span>
                              <button 
                                onClick={() => setIsCommentDrawerOpen(false)}
                                className="text-xs font-bold text-slate-400 hover:text-white"
                              >
                                ✕
                              </button>
                            </div>

                            {/* Comments Scroller */}
                            <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
                              {reelsComments[hsc26Reels[activeReelIndex].id].map((comment) => (
                                <div key={comment.id} className="flex gap-2 items-start text-[10px]">
                                  <div className="h-5 w-5 rounded bg-gradient-to-br from-cyan-600 to-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[8px]">
                                    {comment.user.charAt(0)}
                                  </div>
                                  <div className="flex-1 bg-slate-900/60 p-2 rounded-lg border border-slate-800/40">
                                    <div className="flex items-center justify-between gap-1.5 mb-0.5">
                                      <span className="font-bold text-slate-200">{comment.user}</span>
                                      <span className="text-[8px] text-slate-500">{comment.time}</span>
                                    </div>
                                    <p className="text-slate-300 font-normal">{comment.text}</p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Comment Input Box */}
                            <form 
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!reelCommentText.trim()) return;
                                
                                const activeReelId = hsc26Reels[activeReelIndex].id;
                                const newCommentItem = {
                                  id: `comment-${Date.now()}`,
                                  user: "Guest Candidate",
                                  text: reelCommentText.trim(),
                                  time: "Just now"
                                };
                                
                                setReelsComments(prev => ({
                                  ...prev,
                                  [activeReelId]: [...prev[activeReelId], newCommentItem]
                                }));
                                setReelCommentText("");
                              }}
                              className="flex gap-1.5 items-center border-t border-slate-900 pt-2"
                            >
                              <input
                                type="text"
                                required
                                placeholder="Add a comment..."
                                value={reelCommentText}
                                onChange={(e) => setReelCommentText(e.target.value)}
                                className="flex-grow bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-[10px] text-white focus:outline-none focus:border-cyan-500"
                              />
                              <button 
                                type="submit"
                                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-2.5 py-1.5 rounded-lg font-black transition text-[10px]"
                              >
                                Send
                              </button>
                            </form>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Volume Toggle On top corner */}
                      <button 
                        onClick={() => setIsReelMuted(!isReelMuted)}
                        className="absolute top-4 left-4 z-20 p-2 bg-black/40 backdrop-blur rounded-full border border-slate-850 text-white cursor-pointer hover:scale-105"
                      >
                        {isReelMuted ? <VolumeX className="h-3 w-3" /> : <Volume1 className="h-3 w-3" />}
                      </button>

                      {/* Copied alert inside Phone */}
                      <AnimatePresence>
                        {copiedNotification && (
                          <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="absolute inset-x-4 top-16 z-40 bg-indigo-600/90 backdrop-blur text-white p-2 rounded-xl text-[10px] text-center font-bold"
                          >
                            Memory Link Copied!
                          </motion.div>
                        )}
                      </AnimatePresence>

                    </div>
                  </div>

                  {/* Right Playlist & Details (Col 7) */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* Intro Title */}
                    <div className="space-y-1">
                      <span className="text-pink-400 text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                        <Flame className="h-4 w-4" />
                        HSC '26 MEMORY REELS
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-white">
                        Experience Short Video Highlight Feed
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                        Double-tap the smartphone screen to express a live heart reaction, type custom review comments, and choose other video highlights from the playlist.
                      </p>
                    </div>

                    {/* Video clips playlist list */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {hsc26Reels.map((reel, index) => {
                        const isActive = activeReelIndex === index;
                        return (
                          <button
                            key={reel.id}
                            onClick={() => {
                              setActiveReelIndex(index);
                              setIsReelPlaying(true);
                              setIsCommentDrawerOpen(false);
                            }}
                            className={`text-left p-4 rounded-2xl border flex flex-col gap-3 transition-all cursor-pointer ${
                              isActive 
                                ? "bg-slate-900 border-pink-500/40 text-white shadow shadow-pink-500/5"
                                : "bg-slate-900/40 border-slate-800 hover:bg-slate-900/70 hover:border-slate-700"
                            }`}
                          >
                            <div className="flex items-center gap-3 w-full">
                              <div className="relative h-10 w-10 rounded-xl overflow-hidden bg-slate-950 shrink-0 border border-slate-800">
                                <img 
                                  src={reel.image} 
                                  alt="thumbnail" 
                                  className="w-full h-full object-cover filter brightness-[0.75]"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <Play className={`h-3.5 w-3.5 ${isActive ? "text-pink-400 fill-pink-400" : "text-slate-300"}`} />
                                </div>
                              </div>
                              <div className="min-w-0 flex-grow">
                                <span className="text-xs font-extrabold block truncate text-slate-100">
                                  {reel.title}
                                </span>
                                <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                                  {reel.views} views • {reelsComments[reel.id].length} comments
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Mentor's Advice Box */}
                    <div className="bg-gradient-to-r from-cyan-950/40 via-indigo-950/30 to-slate-950 border border-slate-800 p-5 rounded-2xl space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 rounded-xl overflow-hidden border border-cyan-400/50 shadow shrink-0">
                          <img
                            src="/assets/aistudio/WhatsApp_Image_2026-08-16_at_1.49.18_AM_7878a396.jpeg"
                            alt="Md Sazzad Hossain"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-white">Sazzad Sir's Active Wisdom</h4>
                          <p className="text-[9px] text-cyan-400 font-bold uppercase tracking-wider">Lead Instructor • BSc in CSE • Vibe Coding Expert</p>
                        </div>
                      </div>
                      <blockquote className="text-xs sm:text-sm text-slate-200 italic font-medium leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-900/60">
                        {hsc26Reels[activeReelIndex].mentorTip}
                      </blockquote>
                    </div>

                  </div>

                </div>
              )}

              {/* FAREWELL STORYBOOK SUB-TAB */}
              {hsc26MediaTab === "storybook" && (
                <div className="bg-slate-900/30 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div className="space-y-1">
                      <span className="text-indigo-400 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        MILESTONE MEMORY STORYBOOK
                      </span>
                      <h3 className="text-lg font-black text-white">
                        HSC '26 Day-of-Event Timeline Journal
                      </h3>
                    </div>
                    
                    {/* Progress dot indicators */}
                    <div className="flex items-center gap-2">
                      {hsc26Storybook.map((story, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentStoryIndex(i)}
                          className={`h-2.5 rounded-full transition-all cursor-pointer ${
                            currentStoryIndex === i ? "w-8 bg-indigo-500" : "w-2.5 bg-slate-800"
                          }`}
                          title={story.title}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Story Slide Panel */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center animate-fade-in">
                    
                    {/* Left Photo column */}
                    <div className="md:col-span-5 relative group">
                      <div className="aspect-video sm:aspect-square w-full rounded-2xl bg-slate-950 overflow-hidden border border-slate-800/80 shadow-lg relative">
                        <img 
                          src={hsc26Storybook[currentStoryIndex].image} 
                          alt={hsc26Storybook[currentStoryIndex].title}
                          className="w-full h-full object-cover group-hover:scale-102 transition duration-300"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Floating step marker */}
                        <div className="absolute top-4 left-4 p-2 bg-indigo-600/90 border border-indigo-500 text-white rounded-xl text-xs font-black shadow shadow-indigo-500/30">
                          Step {hsc26Storybook[currentStoryIndex].step}
                        </div>
                      </div>
                    </div>

                    {/* Right Description Column */}
                    <div className="md:col-span-7 space-y-5">
                      <span className="text-xs font-extrabold px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full">
                        {hsc26Storybook[currentStoryIndex].title}
                      </span>
                      
                      <div className="space-y-2">
                        <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-none">
                          {hsc26Storybook[currentStoryIndex].heading}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                          {hsc26Storybook[currentStoryIndex].text}
                        </p>
                      </div>

                      {/* Navigation controls */}
                      <div className="flex items-center gap-3 pt-4">
                        <button
                          disabled={currentStoryIndex === 0}
                          onClick={() => setCurrentStoryIndex(prev => Math.max(0, prev - 1))}
                          className="px-4 py-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 disabled:opacity-30 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Back
                        </button>
                        <button
                          disabled={currentStoryIndex === hsc26Storybook.length - 1}
                          onClick={() => setCurrentStoryIndex(prev => Math.min(hsc26Storybook.length - 1, prev + 1))}
                          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition"
                        >
                          Next
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                  </div>

                </div>
              )}
            </div>
          ) : (
            /* STANDARD PHOTO GRID FOR NON-HSC-26 BATCHES */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {galleryPhotos[selectedBatch].map((photo, index) => (
                <div 
                  key={`${selectedBatch}-${index}`}
                  id={`photo-card-${selectedBatch.replace(" ", "-")}-${index}`}
                  onClick={() => setSelectedImage(photo)}
                  className="group cursor-pointer bg-slate-900/40 border border-slate-800/60 rounded-3xl overflow-hidden hover:border-cyan-500/40 hover:shadow-2xl hover:shadow-cyan-500/5 transition-all duration-300 flex flex-col h-full"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                    <img 
                      src={photo.src} 
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-4">
                      <div className="p-2.5 bg-cyan-500 rounded-xl text-slate-950 font-black flex items-center justify-center shadow-lg">
                        <Maximize2 className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                  <div className="p-6 flex-grow space-y-2 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-[10px] font-extrabold px-2.5 py-0.5 bg-slate-800 text-cyan-300 border border-slate-700 rounded-full w-fit block">
                        {selectedBatch} Archive
                      </span>
                      <h3 className="font-black text-base sm:text-lg text-slate-100 group-hover:text-cyan-400 transition-colors">
                        {photo.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                        {photo.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Video memories interactive player */}
        <section id="farewell-videos" className="space-y-8">
          <div className="space-y-2">
            <span className="text-pink-400 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
              <Video className="h-4 w-4" />
              Interactive Video Reel
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Watch Farewell Highlights
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            
            {/* Left simulated player screen */}
            <div className="lg:col-span-8 flex flex-col space-y-4">
              <div 
                id="simulated-video-screen"
                className="relative aspect-video w-full rounded-2xl bg-slate-950 overflow-hidden border border-slate-800 shadow-2xl group"
              >
                {/* Active thumbnail */}
                <img 
                  src={videoClips[activeVideoIndex].thumbnail} 
                  alt="Video Thumbnail"
                  className="absolute inset-0 w-full h-full object-cover filter brightness-75 select-none"
                  referrerPolicy="no-referrer"
                />

                {/* Ambient glow during play */}
                {isPlaying && (
                  <div className="absolute inset-0 bg-cyan-500/5 mix-blend-color-dodge animate-pulse" />
                )}

                {/* Centered big play button when paused */}
                {!isPlaying && (
                  <button 
                    onClick={() => setIsPlaying(true)}
                    className="absolute inset-0 m-auto h-16 w-16 bg-pink-500 hover:bg-pink-400 text-slate-950 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition duration-300 cursor-pointer"
                  >
                    <Play className="h-8 w-8 fill-slate-950 ml-1" />
                  </button>
                )}

                {/* Sub-text Overlay when playing */}
                {isPlaying && (
                  <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur border border-slate-800 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                    <span className="font-bold text-slate-200">Streaming Memory Clip</span>
                  </div>
                )}

                {/* Simulated controls bar overlay */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-4 flex flex-col gap-3">
                  {/* Seek slider */}
                  <div className="relative w-full h-1 bg-slate-800 rounded-full overflow-hidden cursor-pointer">
                    <div 
                      className="absolute left-0 top-0 h-full bg-gradient-to-r from-pink-500 to-indigo-500 transition-all duration-300"
                      style={{ width: `${simulatedProgress}%` }}
                    />
                  </div>

                  {/* Playback action items */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="text-white hover:text-cyan-400 transition cursor-pointer"
                      >
                        {isPlaying ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
                      </button>

                      <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className="text-white hover:text-cyan-400 transition cursor-pointer"
                      >
                        {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                      </button>

                      <span className="text-xs font-mono text-slate-300">
                        {simulatedTime} / {videoClips[activeVideoIndex].duration}
                      </span>
                    </div>

                    <span className="text-[10px] sm:text-xs font-semibold bg-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-md border border-indigo-500/20">
                      Sazzad ICT Hub Media Feed
                    </span>
                  </div>
                </div>
              </div>

              {/* Clip description text */}
              <div className="space-y-1 p-1">
                <h3 className="font-extrabold text-lg sm:text-xl text-white">
                  {videoClips[activeVideoIndex].title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                  {videoClips[activeVideoIndex].desc}
                </p>
              </div>
            </div>

            {/* Right playlist menu */}
            <div className="lg:col-span-4 flex flex-col space-y-4 h-full justify-between">
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                  <Video className="h-3.5 w-3.5 text-pink-400" />
                  Select Memory Clip ({videoClips.length})
                </h4>
                
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {videoClips.map((clip, index) => {
                    const isActive = activeVideoIndex === index;
                    return (
                      <button
                        key={index}
                        id={`video-clip-btn-${index}`}
                        onClick={() => {
                          setActiveVideoIndex(index);
                          setIsPlaying(true);
                        }}
                        className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 transition-all duration-200 cursor-pointer ${
                          isActive 
                            ? "bg-slate-950 border-pink-500/40 text-white shadow-md shadow-pink-500/5"
                            : "bg-slate-950/40 border-slate-800 hover:bg-slate-950/75 hover:border-slate-700"
                        }`}
                      >
                        <div className="relative h-12 w-12 rounded-lg overflow-hidden shrink-0 bg-slate-950">
                          <img 
                            src={clip.thumbnail} 
                            alt="thumbnail" 
                            className="w-full h-full object-cover filter brightness-75"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Play className={`h-4 w-4 ${isActive ? "text-pink-400 fill-pink-400" : "text-white fill-white"}`} />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs sm:text-sm font-bold block truncate text-slate-100">
                            {clip.title}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                            Duration: {clip.duration}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slogan card */}
              <div className="bg-gradient-to-br from-indigo-950/40 to-slate-950 border border-slate-800/80 p-4 rounded-2xl space-y-2 shadow-inner">
                <p className="text-[11px] text-indigo-400 font-extrabold uppercase tracking-widest">
                  Memory Slogan
                </p>
                <p className="text-sm font-semibold italic text-slate-200 leading-snug">
                  "Classrooms might dissolve, but logic gates, algorithms, and teacher guidelines reside in our core forever."
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* Program Timeline */}
        <section id="farewell-timeline" className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 shadow-inner">
              <Calendar className="h-3.5 w-3.5" />
              Event Timeline
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Farewell Program Schedule & Activities
            </h2>
            <p className="text-slate-400 text-sm font-normal">
              A comprehensive overview of how Sazzad ICT Learning HUB organized the memorable HSC '26 farewell ceremony.
            </p>
          </div>

          <div className="max-w-4xl mx-auto relative pl-6 border-l-2 border-slate-800 space-y-10 py-2">
            {programActivities.map((act, index) => {
              const Icon = act.icon;
              return (
                <div 
                  key={index}
                  id={`timeline-item-${index}`}
                  className="relative space-y-2 group"
                >
                  {/* Absolute Timeline Dot */}
                  <div className="absolute -left-[35px] top-1.5 p-1.5 rounded-full bg-slate-950 border-2 border-slate-800 group-hover:border-cyan-400 transition-colors z-10">
                    <div className="h-2.5 w-2.5 rounded-full bg-slate-400 group-hover:bg-cyan-400 transition-colors" />
                  </div>

                  <div className="bg-slate-900/30 border border-slate-800/60 hover:border-slate-800 rounded-2xl p-5 sm:p-6 transition-colors duration-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-mono text-cyan-400 font-bold tracking-wider flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {act.time}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 w-fit">
                        Activity #{index + 1}
                      </span>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className={`p-2.5 rounded-xl bg-gradient-to-br ${act.color} text-slate-950 shrink-0`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-1 pt-0.5">
                        <h3 className="text-base sm:text-lg font-bold text-slate-100">
                          {act.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                          {act.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Real-time Memory Wall */}
        <section id="farewell-memory-wall" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-t border-slate-900 pt-16">
          
          {/* Left Form Block */}
          <div className="lg:col-span-5 space-y-6 bg-slate-900/40 border border-slate-800/80 p-6 sm:p-8 rounded-3xl">
            <div className="space-y-2">
              <span className="text-indigo-400 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4" />
                Live Guestbook
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight text-white">
                Post Your Wishing Message
              </h2>
              <p className="text-slate-400 text-xs leading-relaxed font-normal">
                Are you an HSC '26 candidate or a well-wisher? Sign our official Digital Guestbook and leave your blessings!
              </p>
            </div>

            <form onSubmit={handlePostMessage} className="space-y-4" id="farewell-post-form">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Your Full Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Fahim Ahmed" 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Your Identity/Batch</label>
                <select 
                  value={newBatch}
                  onChange={(e) => setNewBatch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-500/50 cursor-pointer"
                >
                  <option value="HSC 26">HSC 2026 Batch Candidate</option>
                  <option value="HSC 25 / Alumnus">HSC 2025 / Alumnus</option>
                  <option value="University Student">University Student</option>
                  <option value="Sazzad ICT Hub Teacher">Sazzad ICT Hub Instructor</option>
                  <option value="Well-wisher">Well-wisher</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Your Wishing Message / Memory Text</label>
                <textarea 
                  required
                  rows={4}
                  placeholder="Share your C coding memories, logic lab moments, or beautiful words..." 
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  maxLength={300}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 resize-none"
                />
                <div className="flex justify-end">
                  <span className="text-[10px] text-slate-600 font-mono">
                    {newText.length}/300 characters max
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-extrabold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-pink-500/10 cursor-pointer disabled:opacity-50 transition-all duration-300"
              >
                {isSubmitting ? (
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit to Live Memory Wall
                  </>
                )}
              </button>

              <AnimatePresence>
                {submitSuccess && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-xl text-center font-bold"
                  >
                    Successfully posted to our live cloud guestbook!
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>

          {/* Right Live Messages list */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-extrabold text-lg text-slate-200 flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-400" />
                Interactive Wishes ({messages.length})
              </h3>
              <span className="text-[10px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded font-bold">
                Cloud Sync Live
              </span>
            </div>

            <div className="space-y-4 max-h-[520px] overflow-y-auto pr-2" id="guestbook-messages-container">
              <AnimatePresence initial={false}>
                {messages.map((msg, idx) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.05, 1) }}
                    className="p-5 bg-slate-900/30 border border-slate-800/60 rounded-2xl space-y-3 relative overflow-hidden"
                  >
                    {/* User initial avatar */}
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center font-extrabold text-slate-100 shrink-0 text-sm">
                        {msg.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-xs sm:text-sm text-slate-100 truncate block">
                            {msg.name}
                          </span>
                          <span className="text-[9px] text-slate-500 shrink-0 font-mono">
                            {new Date(msg.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/15 px-1.5 py-0.5 rounded-md block w-fit">
                          {msg.batch}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal whitespace-pre-wrap pl-14">
                      "{msg.text}"
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

        </section>

        {/* Batch-wise student directory & Board achievements */}
        <BatchStudents />

      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <div 
            id="gallery-lightbox"
            className="fixed inset-0 bg-slate-950/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4 sm:p-8"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative"
            >
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 h-10 w-10 bg-slate-950/80 border border-slate-800 text-white rounded-full flex items-center justify-center hover:bg-slate-800 transition cursor-pointer z-10 font-bold"
              >
                ✕
              </button>

              <div className="aspect-video w-full bg-slate-950">
                <img 
                  src={selectedImage.src} 
                  alt={selectedImage.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="p-6 space-y-2 bg-slate-950 border-t border-slate-900">
                <h3 className="font-extrabold text-lg sm:text-xl text-cyan-400">
                  {selectedImage.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                  {selectedImage.desc}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
