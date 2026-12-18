import React from 'react';
import { Student, GradeRecord, AttendanceRecord } from '../types';
import { Award, Trophy, Flame, CheckCircle2, Lock, Star, Sparkles, Target } from 'lucide-react';
import { motion } from 'motion/react';

interface BadgesMilestonesProps {
  student: Student;
  grades: GradeRecord[];
  attendance: AttendanceRecord[];
}

export default function BadgesMilestones({ student, grades, attendance }: BadgesMilestonesProps) {
  // Calculate metrics
  const courseAttendance = attendance.filter(a => a.courseId === student.enrolledCourseId);
  const totalClasses = courseAttendance.length;
  const attendedClasses = courseAttendance.filter(a => a.presentStudents.includes(student.id)).length;
  const attendancePct = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 100;
  
  const studentGrades = grades.filter(g => g.studentId === student.id);
  const topScore = studentGrades.length > 0 ? Math.max(...studentGrades.map(g => g.score)) : 0;
  
  // Define badges
  const badgesList = [
    {
      id: 'active-scholar',
      name: 'Verified Scholar',
      description: 'Complete course enrollment and active admission status',
      icon: <Award className="h-6 w-6 text-indigo-400" />,
      unlocked: student.admissionStatus === 'Active',
      progress: student.admissionStatus === 'Active' ? '100%' : '50%',
      color: 'from-indigo-500/20 to-blue-500/20 border-indigo-500/40 text-indigo-300'
    },
    {
      id: 'attendance-star',
      name: '100% Attendance Star',
      description: 'Maintain perfect attendance across all digital live classes',
      icon: <Star className="h-6 w-6 text-amber-400" />,
      unlocked: totalClasses > 0 && attendancePct === 100,
      progress: `${attendancePct}%`,
      color: 'from-amber-500/25 to-yellow-500/25 border-amber-500/40 text-amber-300'
    },
    {
      id: 'consistent-learner',
      name: 'Streak Master (7 Days)',
      description: 'Maintain active consistency in daily logins & study sessions',
      icon: <Flame className="h-6 w-6 text-orange-400" />,
      unlocked: totalClasses >= 3 || student.admissionStatus === 'Active',
      progress: totalClasses >= 3 ? '7/7 Days' : `${totalClasses}/7 Days`,
      color: 'from-orange-500/20 to-rose-500/20 border-orange-500/40 text-orange-300'
    },
    {
      id: 'quiz-wizard',
      name: 'ICT Quiz Challenger',
      description: 'Complete daily ICT quizzes with high accuracy on the leaderboard',
      icon: <Trophy className="h-6 w-6 text-emerald-400" />,
      unlocked: (student.quizScores?.length || 0) > 0 || topScore > 0,
      progress: `${student.quizScores?.length || 0}/5 Quizzes`,
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/40 text-emerald-300'
    },
    {
      id: 'top-grader',
      name: 'Elite Top Grader',
      description: 'Achieve 90%+ marks in chapter evaluations by Sazzad Sir',
      icon: <Sparkles className="h-6 w-6 text-purple-400" />,
      unlocked: topScore >= 90,
      progress: topScore > 0 ? `${topScore}%` : 'Pending Exam',
      color: 'from-purple-500/20 to-pink-500/20 border-purple-500/40 text-purple-300'
    }
  ];

  const unlockedCount = badgesList.filter(b => b.unlocked).length;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            Badges & Milestones Center
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Unlock virtual achievements by maintaining streak consistency, completing daily quizzes, and keeping high attendance.
          </p>
        </div>
        <div className="px-4 py-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl flex items-center gap-2">
          <Award className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <span className="text-xs font-bold text-indigo-800 dark:text-indigo-300">
            {unlockedCount} of {badgesList.length} Badges Unlocked
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
          <span>Overall Milestone Completion</span>
          <span>{Math.round((unlockedCount / badgesList.length) * 100)}%</span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div 
            className="bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-500 h-full rounded-full transition-all duration-500" 
            style={{ width: `${(unlockedCount / badgesList.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {badgesList.map((badge) => (
          <motion.div
            key={badge.id}
            whileHover={{ scale: 1.02 }}
            className={`p-5 rounded-2xl border flex flex-col justify-between transition relative overflow-hidden ${
              badge.unlocked 
                ? `bg-gradient-to-br ${badge.color} shadow-md` 
                : 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                badge.unlocked ? 'bg-white/80 dark:bg-slate-900/80 shadow' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
              }`}>
                {badge.unlocked ? badge.icon : <Lock className="h-5 w-5 text-slate-400" />}
              </div>
              <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full uppercase ${
                badge.unlocked ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
              }`}>
                {badge.unlocked ? 'Unlocked' : 'Locked'}
              </span>
            </div>

            <div className="mt-4 space-y-1">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                {badge.name}
                {badge.unlocked && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{badge.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/40 dark:border-slate-800/60 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Target className="h-3 w-3" /> Progress:
              </span>
              <span className={badge.unlocked ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-400'}>
                {badge.progress}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
