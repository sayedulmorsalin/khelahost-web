'use client';

import React, { useEffect, useState } from 'react';
import { Gamepad2, Trophy } from 'lucide-react';
import { padZero } from '@/lib/format';
import type { TournamentRoom } from '@/lib/types';

export default function CountdownWidget({ room }: { room: TournamentRoom }) {
  const isCompleted = room.status === 'completed';
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (isCompleted) return;
    const interval = setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (now >= room.startTime.getTime()) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [room.startTime, isCompleted]);

  const remainingMs = isCompleted
    ? 0
    : Math.max(0, room.startTime.getTime() - nowMs);

  const isStarted = remainingMs <= 0;
  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return (
    <div
      className={`rounded-[20px] px-5 py-4.5 ${
        isCompleted
          ? 'luxury-card-gold border-[#dfb76c]/60'
          : isStarted
            ? 'luxury-card border-[#10b981]/60'
            : 'luxury-card-gold'
      }`}
    >
      {/* Header strip */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              isCompleted
                ? 'bg-[#dfb76c] shadow-[0_0_8px_rgba(223,183,108,0.6)]'
                : isStarted
                  ? 'bg-[#10b981] shadow-[0_0_8px_rgba(16,185,129,0.6)]'
                  : 'bg-[#dfb76c] shadow-[0_0_8px_rgba(223,183,108,0.6)]'
            }`}
          />
          <span
            className={`font-display text-[12px] font-bold tracking-[1px] ${
              isCompleted
                ? 'text-[#f7e6c4]'
                : isStarted
                  ? 'text-[#10b981]'
                  : 'text-[#c0cad8]'
            }`}
          >
            {isCompleted
              ? 'MATCH COMPLETED'
              : isStarted
                ? 'MATCH IN PROGRESS'
                : 'MATCH COUNTDOWN'}
          </span>
        </div>
        <span
          className={`font-display rounded-md px-2 py-0.5 text-[10px] font-bold tracking-[0.5px] ${
            isCompleted
              ? 'bg-[#dfb76c]/15 text-[#f7e6c4]'
              : isStarted
                ? 'bg-[#10b981]/15 text-[#10b981]'
                : 'bg-[#dfb76c]/15 text-[#f7e6c4]'
          }`}
        >
          {isCompleted ? 'CONCLUDED' : isStarted ? 'LIVE' : 'UPCOMING'}
        </span>
      </div>

      {/* Body */}
      <div className="mt-4.5">
        {isCompleted ? (
          <div className="flex items-center justify-center gap-2.5 py-4">
            <Trophy className="h-7 w-7 text-[#dfb76c]" />
            <span className="font-display text-[18px] font-extrabold text-[#f9fafb]">
              Match Concluded
            </span>
          </div>
        ) : isStarted ? (
          <div className="flex items-center justify-center gap-2.5 py-4">
            <Gamepad2 className="h-7 w-7 text-[#10b981]" />
            <span className="font-display text-[18px] font-extrabold text-[#f9fafb]">
              Match Has Commenced
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <TimeUnit value={padZero(days)} label="DAYS" />
            <span className="font-display pb-5 text-[20px] font-bold text-[#6b7a90]">
              :
            </span>
            <TimeUnit value={padZero(hours)} label="HOURS" />
            <span className="font-display pb-5 text-[20px] font-bold text-[#6b7a90]">
              :
            </span>
            <TimeUnit value={padZero(minutes)} label="MINUTES" />
            <span className="font-display pb-5 text-[20px] font-bold text-[#6b7a90]">
              :
            </span>
            <TimeUnit value={padZero(seconds)} label="SECONDS" highlight />
          </div>
        )}
      </div>
    </div>
  );
}

function TimeUnit({
  value,
  label,
  highlight = false,
}: {
  value: string;
  label: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`font-display flex h-[52px] w-[56px] items-center justify-center rounded-xl border bg-[#111726] text-[22px] font-extrabold tracking-[-0.5px] sm:w-[62px] ${
          highlight
            ? 'border-[#dfb76c] text-[#dfb76c] shadow-[0_2px_12px_rgba(223,183,108,0.2)]'
            : 'border-[rgba(223,183,108,0.28)] text-[#f9fafb]'
        }`}
      >
        {value}
      </div>
      <span className="font-display mt-1.5 text-[9px] font-bold tracking-[0.8px] text-[#6b7a90]">
        {label}
      </span>
    </div>
  );
}
