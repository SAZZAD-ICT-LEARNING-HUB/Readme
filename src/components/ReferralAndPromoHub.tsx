import React, { useState } from 'react';
import { Student } from '../types';
import { Share2, Gift, Users, Copy, CheckCircle2, Tag, Percent, Sparkles, Award, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface ReferralAndPromoHubProps {
  student: Student;
}

export default function ReferralAndPromoHub({ student }: ReferralAndPromoHubProps) {
  const [copied, setCopied] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);

  // Generate unique referral link
  const referralCode = `SAZZAD-${student.rollNo || student.id.slice(0, 6).toUpperCase()}`;
  const referralLink = `https://sazzadict.top/admission?ref=${referralCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'SAZZAD2026' || code === 'HSC27DISCOUNT' || code === 'ICTHUB100') {
      setAppliedPromo(code);
      setDiscountAmount(1000); // 1,000 BDT discount
      setPromoInput('');
    } else if (code === 'VIP500' || code === 'PROMO500') {
      setAppliedPromo(code);
      setDiscountAmount(500); // 500 BDT discount
      setPromoInput('');
    } else {
      alert('Invalid or expired promo code. Try codes like HSC27DISCOUNT or SAZZAD2026.');
    }
  };

  // Simulated referral count
  const referralCount = (student.quizScores?.length || 0) > 2 ? 3 : 1;
  const earnedBadges = referralCount >= 3 ? 2 : 0;

  return (
    <div className="space-y-8">
      
      {/* Top Banner: Refer a Friend */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4">
            <span className="px-3.5 py-1.5 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-black uppercase tracking-wider rounded-full inline-flex items-center gap-1.5 shadow-inner">
              <Share2 className="h-4 w-4 text-cyan-400" />
              Refer a Friend & Earn Badges
            </span>

            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Bring Your Friends to <span className="bg-gradient-to-r from-cyan-400 to-teal-300 bg-clip-text text-transparent">Sazzad ICT HUB</span>
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Share your unique referral link with your classmates and peers. When they successfully register for HSC ICT Batches 27 or 28 using your link, you earn bonus digital badges and community ambassador standing!
            </p>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-2 max-w-xl">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Your Unique Referral Link:</span>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={referralLink} 
                  className="w-full bg-slate-950 border border-slate-800 px-3.5 py-2.5 rounded-xl text-xs font-mono text-cyan-300 select-all focus:outline-none" 
                />
                <button
                  onClick={handleCopyLink}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shrink-0 shadow-md"
                >
                  {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase">Referral Stats</span>
              <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-full">Active Ambassador</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center space-y-1">
                <Users className="h-5 w-5 text-cyan-400 mx-auto" />
                <span className="text-2xl font-black text-white">{referralCount}</span>
                <span className="text-[10px] text-slate-400 uppercase block font-bold">Friends Referred</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center space-y-1">
                <Award className="h-5 w-5 text-amber-400 mx-auto" />
                <span className="text-2xl font-black text-amber-300">{earnedBadges}</span>
                <span className="text-[10px] text-slate-400 uppercase block font-bold">Badges Earned</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 text-center">
              💡 Tip: Share directly on WhatsApp or Messenger to get faster peer registrations!
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Section: Promo Code & Fee Reduction System */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold">
            <Tag className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Promo Codes & Fee Reduction System</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">Apply special promotional vouchers to reduce your monthly or course admission fees.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          
          {/* Apply Promo Form */}
          <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Percent className="h-4 w-4 text-emerald-500" />
              Apply Discount Voucher
            </h4>

            <form onSubmit={handleApplyPromo} className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Promo Code (e.g. HSC27DISCOUNT)"
                  value={promoInput}
                  onChange={e => setPromoInput(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-xl text-xs font-mono uppercase text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition shadow-md shrink-0"
                >
                  Apply Code
                </button>
              </div>
            </form>

            {appliedPromo ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
                  <CheckCircle2 className="h-4 w-4" />
                  Promo Code Applied: {appliedPromo} (-{discountAmount} BDT)
                </div>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-300">
                  Your course fee has been reduced by {discountAmount} BDT. Present this voucher during payment checkout.
                </p>
              </div>
            ) : (
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 rounded-xl text-xs text-indigo-800 dark:text-indigo-300 space-y-1">
                <span className="font-bold block">💡 Available Active Vouchers:</span>
                <p>• <strong className="font-mono">HSC27DISCOUNT</strong> (-1,000 BDT for HSC Batch '27)</p>
                <p>• <strong className="font-mono">SAZZAD2026</strong> (-1,000 BDT General Special Offer)</p>
              </div>
            )}
          </div>

          {/* Student Promotional Reward Guidelines */}
          <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Gift className="h-4 w-4 text-indigo-500" />
              Earn More Student Rewards
            </h4>
            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <strong className="text-slate-900 dark:text-white block">1. Perfect Attendance Reward</strong>
                <p>Students who maintain 100% attendance for 3 consecutive months automatically unlock a 500 BDT tuition reduction.</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <strong className="text-slate-900 dark:text-white block">2. Quiz Leaderboard Voucher</strong>
                <p>Top 3 rankers on the daily ICT Quiz leaderboard receive exclusive VIP discount vouchers every month.</p>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
