'use client';

import React, { useEffect, useState } from 'react';
import { AlarmClock, Lock, Timer, TimerOff } from 'lucide-react';
import { padZero } from '@/lib/format';

interface ClaimWindowTimerProps {
  deadline: Date;
  compact?: boolean;
  onExpired?: () => void;
}

export default function ClaimWindowTimer({
  deadline,
  compact = false,
  onExpired,
}: ClaimWindowTimerProps) {
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, deadline.getTime() - Date.now())
  );

  useEffect(() => {
    let notified = false;
    const update = () => {
      const diff = deadline.getTime() - Date.now();
      if (diff <= 0) {
        setRemainingMs(0);
        if (!notified) {
          notified = true;
          onExpired?.();
        }
        return false;
      }
      setRemainingMs(diff);
      return true;
    };

    if (!update()) return;
    const interval = setInterval(() => {
      if (!update()) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline, onExpired]);

  const isExpired = remainingMs <= 0;
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-display text-[11px] font-bold ${
          isExpired
            ? 'border-[#ef4444]/35 bg-[#ef4444]/14 text-[#ef4444]'
            : 'border-[#dfb76c]/35 bg-[#dfb76c]/14 text-[#f7e6c4]'
        }`}
      >
        {isExpired ? (
          <TimerOff className="h-3.5 w-3.5" />
        ) : (
          <Timer className="h-3.5 w-3.5 text-[#dfb76c]" />
        )}
        {isExpired
          ? 'Closed'
          : `${padZero(hours)}h ${padZero(minutes)}m ${padZero(seconds)}s`}
      </span>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 ${
        isExpired
          ? 'border-[#ef4444]/40 bg-[#ef4444]/12'
          : 'border-[#dfb76c]/40 bg-[#dfb76c]/12'
      }`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isExpired
            ? 'bg-[#ef4444]/20 text-[#ef4444]'
            : 'bg-[#dfb76c]/20 text-[#dfb76c]'
        }`}
      >
        {isExpired ? (
          <Lock className="h-4 w-4" />
        ) : (
          <AlarmClock className="h-4 w-4" />
        )}
      </span>
      <div>
        <div
          className={`font-display text-[10px] font-extrabold tracking-[0.6px] ${
            isExpired ? 'text-[#ef4444]' : 'text-[#f7e6c4]'
          }`}
        >
          {isExpired ? 'DEADLINE EXPIRED' : '3-HOUR SUBMISSION WINDOW'}
        </div>
        <div className="font-display text-[13px] font-bold text-white">
          {isExpired
            ? 'Submissions are now closed'
            : `${padZero(hours)}h ${padZero(minutes)}m ${padZero(seconds)}s remaining`}
        </div>
      </div>
    </div>
  );
}
