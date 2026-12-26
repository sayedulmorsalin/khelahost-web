'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Coins, Sparkles, Timer } from 'lucide-react';

interface WebRewardedAdModalProps {
  durationSeconds: number;
  rewardAmount: number;
  onFinish: (completed: boolean) => void;
}

export default function WebRewardedAdModal({
  durationSeconds,
  rewardAmount,
  onFinish,
}: WebRewardedAdModalProps) {
  const total = Math.max(1, durationSeconds);
  const [remaining, setRemaining] = useState(total);
  const completed = remaining <= 0;

  useEffect(() => {
    if (completed) return;
    const timer = setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [completed]);

  const progress = Math.min(100, Math.max(0, ((total - remaining) / total) * 100));

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sponsored Rewarded Ad"
    >
      <div className="animate-slide-up w-full max-w-[420px] rounded-[24px] border border-[rgba(223,183,108,0.4)] bg-[#0a0f18] p-5 shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md border border-[#2563eb]/35 bg-[#2563eb]/15 px-2 py-1 font-display text-[10px] font-extrabold tracking-[0.8px] text-[#38bdf8]">
            SPONSORED AD
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-display text-[11px] font-bold ${
              completed
                ? 'border-[#10b981]/45 bg-[#10b981]/15 text-[#10b981]'
                : 'border-[#dfb76c]/40 bg-[#dfb76c]/14 text-[#f7e6c4]'
            }`}
          >
            {completed ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Timer className="h-3.5 w-3.5" />
            )}
            {completed ? 'Reward Unlocked!' : `Reward in ${remaining}s`}
          </span>
        </div>

        {/* Sponsored creative */}
        <div className="luxury-wallet-hero mt-4 rounded-[18px] p-5 text-center">
          <div className="gold-icon-gradient mx-auto flex h-16 w-16 items-center justify-center rounded-full shadow-[0_0_24px_rgba(223,183,108,0.35)]">
            <Coins className="h-8 w-8 text-[#070a10]" />
          </div>
          <h3 className="font-display mt-3.5 text-[17px] font-extrabold text-white">
            KhelaHost VIP Partner Spotlight
          </h3>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#c0cad8]">
            Host custom esports rooms with automated password timers, live bracket
            fills, and verified 3-hour winner payouts.
          </p>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#05070b]">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                completed ? 'bg-[#10b981]' : 'bg-[#dfb76c]'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4">
          {completed ? (
            <button
              type="button"
              onClick={() => onFinish(true)}
              className="gold-gradient-bg font-display flex h-12 w-full items-center justify-center gap-2 rounded-[14px] text-[14px] font-extrabold text-[#070a10] transition hover:brightness-105"
            >
              <Sparkles className="h-4.5 w-4.5" />
              Collect +{rewardAmount} Coins
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onFinish(false)}
                className="flex-1 rounded-xl py-2.5 text-[12.5px] font-semibold text-[#6b7a90] transition hover:text-[#c0cad8]"
              >
                Close (No Reward)
              </button>
              <button
                type="button"
                disabled
                className="font-display flex-1 cursor-not-allowed rounded-xl border border-[#1a2336] bg-[#111726] py-2.5 text-[12.5px] font-bold text-[#c0cad8] opacity-80"
              >
                Wait {remaining}s...
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
