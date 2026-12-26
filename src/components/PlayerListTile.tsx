'use client';

import React from 'react';
import { X } from 'lucide-react';
import { formatTimeOnly } from '@/lib/format';
import type { Player } from '@/lib/types';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #6366f1, #4f46e5)',
  'linear-gradient(135deg, #0ea5e9, #0284c7)',
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #f59e0b, #d97706)',
  'linear-gradient(135deg, #ec4899, #db2777)',
];

export default function PlayerListTile({
  player,
  index,
  isHost,
  isPlayerTheHost,
  onRemove,
}: {
  player: Player;
  index: number;
  isHost: boolean;
  isPlayerTheHost: boolean;
  onRemove?: () => void;
}) {
  const bg = isPlayerTheHost
    ? 'linear-gradient(135deg, #f8e8c6, #dfb76c, #b38838)'
    : AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];

  return (
    <div
      className={`flex items-center gap-3 rounded-[14px] border bg-[#111726] px-3.5 py-2.5 ${
        isPlayerTheHost
          ? 'border-[rgba(223,183,108,0.35)] shadow-[0_2px_10px_rgba(223,183,108,0.12)]'
          : 'border-[#1a2336]'
      }`}
    >
      <div
        className={`font-display flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-full text-[15px] font-extrabold ${
          isPlayerTheHost ? 'text-[#070a10]' : 'text-white'
        }`}
        style={{ background: bg }}
      >
        {player.name ? player.name[0].toUpperCase() : '?'}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="font-display truncate text-[14px] font-semibold text-[#f9fafb]">
            {player.name}
          </span>
          {isPlayerTheHost && (
            <span className="font-display shrink-0 rounded bg-[#dfb76c]/15 px-1.5 py-0.5 text-[9px] font-extrabold tracking-[0.5px] text-[#dfb76c]">
              HOST
            </span>
          )}
        </div>
        <div className="text-[11px] text-[#6b7a90]">
          Joined {formatTimeOnly(player.joinedAt)}
        </div>
      </div>

      <span
        className={`font-display rounded-md border bg-[#0a0f18] px-2 py-0.5 text-[11px] font-bold ${
          isPlayerTheHost
            ? 'border-[rgba(223,183,108,0.3)] text-[#f7e6c4]'
            : 'border-[#161e2e] text-[#c0cad8]'
        }`}
      >
        #{index + 1}
      </span>

      {isHost && onRemove && (
        <button
          type="button"
          onClick={onRemove}
          title={`Remove ${player.name}`}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ef4444]/12 text-[#ef4444] transition hover:bg-[#ef4444]/22"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
