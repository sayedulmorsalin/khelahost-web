'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Hash,
  Hourglass,
  KeyRound,
  Lock,
  Share2,
  Timer,
} from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { formatInviteDate, formatTimeCommaDate, padZero } from '@/lib/format';
import { copyToClipboard, shareText } from '@/lib/shareHelper';
import { roomHasCredentials, type TournamentRoom } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';

interface RoomInfoCardProps {
  room: TournamentRoom;
  isHost: boolean;
  hasAccess: boolean;
  accessCost: number;
  onUnlockAccess?: () => void;
  onEditCredentials?: () => void;
  onRevealNow?: () => void;
}

export default function RoomInfoCard({
  room,
  isHost,
  hasAccess,
  accessCost,
  onUnlockAccess,
  onEditCredentials,
  onRevealNow,
}: RoomInfoCardProps) {
  const { showToast } = useAuth();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [obscurePassword, setObscurePassword] = useState(true);

  useEffect(() => {
    const target = room.credentialsVisibleAt;
    if (!target) return;
    const interval = setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (now >= target.getTime()) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [room.credentialsVisibleAt]);

  const remainingMs = room.credentialsVisibleAt
    ? Math.max(0, room.credentialsVisibleAt.getTime() - nowMs)
    : 0;

  const canView = isHost || hasAccess;
  const hasCreds = roomHasCredentials(room);
  const isLockedByTimer = remainingMs > 0;
  const isMatchOver = room.status === 'completed' || room.status === 'closed';
  const isFull = room.players.length >= room.maxPlayers;

  const totalSec = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  async function handleCopy(text: string, label: string) {
    const ok = await copyToClipboard(text);
    if (ok) showToast(`${label} copied to clipboard`, 'success');
  }

  function handleShare() {
    const dateStr = formatInviteDate(room.startTime);
    const invite =
      `🎮 Join my ${room.game} Tournament!\n\n` +
      `🏆 Tournament: ${room.name}\n` +
      `🚪 Room ID: ${room.roomId || 'Pending'}\n` +
      `🔑 Password: ${room.roomPassword || 'Pending'}\n` +
      `🕐 Starts: ${dateStr}\n` +
      `💰 Prize: ${room.prizePool || 'TBD'}\n\n` +
      `Use KhelaHost app or visit ${AppConstants.websiteUrl} to join!`;

    shareText({
      title: 'KhelaHost Tournament Invite',
      text: invite,
      onCopied: () =>
        showToast('Room invite copied to clipboard to share!', 'info'),
    });
  }

  const amberMode = !canView || !hasCreds || isLockedByTimer;

  return (
    <div
      className={`rounded-[20px] p-5 ${
        amberMode ? 'luxury-card border-[#dfb76c]/55' : 'luxury-card'
      }`}
    >
      {/* Top title row */}
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#dfb76c]/15 text-[#dfb76c]">
          {!canView ? (
            <Lock className="h-4 w-4" />
          ) : !hasCreds ? (
            <Hourglass className="h-4 w-4" />
          ) : isLockedByTimer ? (
            <Timer className="h-4 w-4" />
          ) : (
            <KeyRound className="h-4 w-4" />
          )}
        </span>
        <span className="font-display text-[13px] font-bold tracking-[1px] text-[#f7e6c4]">
          ROOM CREDENTIALS
        </span>

        {isHost && onEditCredentials && (
          <button
            type="button"
            onClick={onEditCredentials}
            className="font-display ml-auto inline-flex items-center gap-1 rounded-lg border border-[#dfb76c]/30 bg-[#dfb76c]/15 px-2.5 py-1 text-[12px] font-bold text-[#f7e6c4] hover:bg-[#dfb76c]/22"
          >
            <Edit3 className="h-3 w-3" />
            {hasCreds ? 'Edit' : 'Set Now'}
          </button>
        )}
      </div>

      <div className="mt-4">
        {!canView ? (
          <div className="rounded-2xl border border-[#dfb76c]/35 bg-[#111726] p-5 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#dfb76c]/14 text-[#dfb76c]">
              <Lock className="h-6 w-6" />
            </span>
            <h3 className="font-display mt-3 text-[15.5px] font-extrabold text-[#f9fafb]">
              Tournament Access Locked
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#c0cad8]">
              {isMatchOver
                ? 'Registration for this tournament has closed.'
                : isFull
                  ? `All ${room.maxPlayers} player slots are full.`
                  : `Spend ${accessCost} Coins to register your slot and unlock the in-game Room ID & Password.`}
            </p>
            {!isMatchOver && !isFull && onUnlockAccess && (
              <button
                type="button"
                onClick={onUnlockAccess}
                className="gold-gradient-bg font-display mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-extrabold text-[#070a10] hover:brightness-105"
              >
                <Coins className="h-4.5 w-4.5" />
                Unlock &amp; Join • {accessCost} Coins
              </button>
            )}
          </div>
        ) : !hasCreds ? (
          <div className="rounded-[14px] border border-[#dfb76c]/25 bg-[#111726] p-5 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#dfb76c]/12 text-[#dfb76c]">
              <Hourglass className="h-5.5 w-5.5" />
            </span>
            <h3 className="font-display mt-2.5 text-[15px] font-bold text-[#f7e6c4]">
              {isHost ? 'Room ID & Password Not Set' : 'Credentials Pending'}
            </h3>
            <p className="mt-1 text-[12px] leading-relaxed text-[#c0cad8]">
              {isHost
                ? 'You chose to set credentials later. Players see them as pending until you add them.'
                : 'The tournament host will set the in-game Room ID and Password before match kickoff.'}
            </p>
            {isHost && onEditCredentials && (
              <button
                type="button"
                onClick={onEditCredentials}
                className="gold-gradient-bg font-display mt-3.5 rounded-[10px] px-5 py-2.5 text-[13px] font-bold text-[#070a10]"
              >
                Set In-Game Room Details
              </button>
            )}
          </div>
        ) : isLockedByTimer && !isHost ? (
          <div className="rounded-2xl border border-[#dfb76c]/35 bg-[#111726] p-4.5 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dfb76c]/15 text-[#dfb76c]">
                <Lock className="h-4 w-4" />
              </span>
              <div className="text-left">
                <div className="font-display text-[14px] font-bold text-[#dfb76c]">
                  Credentials Auto-Unlock Timer
                </div>
                <div className="text-[11px] text-[#6b7a90]">
                  Protected until host scheduled reveal time
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5">
              <DigitBox value={padZero(hours)} label="HOURS" />
              <span className="font-display pb-4 text-[20px] font-extrabold text-[#dfb76c]">
                :
              </span>
              <DigitBox value={padZero(minutes)} label="MINS" />
              <span className="font-display pb-4 text-[20px] font-extrabold text-[#dfb76c]">
                :
              </span>
              <DigitBox value={padZero(seconds)} label="SECS" />
            </div>

            {room.credentialsVisibleAt && (
              <p className="mt-3 text-[11px] text-[#6b7a90]">
                Unlocks automatically at{' '}
                {formatTimeCommaDate(room.credentialsVisibleAt)}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Host lock status banner */}
            {isHost && isLockedByTimer && room.credentialsVisibleAt && (
              <div className="mb-3 flex items-center gap-2.5 rounded-[10px] border border-[#dfb76c]/30 bg-[#dfb76c]/10 p-3">
                <Timer className="h-4.5 w-4.5 shrink-0 text-[#dfb76c]" />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[12px] font-bold text-[#dfb76c]">
                    Hidden from players until{' '}
                    {formatTimeCommaDate(room.credentialsVisibleAt)}
                  </div>
                  <div className="text-[11px] text-[#6b7a90]">
                    Only you can view this right now.
                  </div>
                </div>
                {onRevealNow && (
                  <button
                    type="button"
                    onClick={onRevealNow}
                    className="font-display shrink-0 rounded-lg px-2 py-1 text-[12px] font-bold text-[#10b981] hover:bg-[#10b981]/12"
                  >
                    Reveal Now
                  </button>
                )}
              </div>
            )}

            {isHost && !isLockedByTimer && hasCreds && (
              <div className="mb-3 flex items-center gap-2 rounded-[10px] border border-[#10b981]/25 bg-[#10b981]/8 px-3 py-2 text-[12px] font-medium text-[#10b981]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Visible to all registered players
              </div>
            )}

            {/* Room ID */}
            <div className="flex items-center gap-3 rounded-[14px] border border-[#1a2336] bg-[#111726] px-3.5 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#dfb76c]/12 text-[#f7e6c4]">
                <Hash className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-[#6b7a90]">In-Game Room ID</div>
                <div className="font-display truncate text-[16px] font-bold text-[#f9fafb]">
                  {room.roomId || 'Not set'}
                </div>
              </div>
              {room.roomId && (
                <button
                  type="button"
                  onClick={() => handleCopy(room.roomId, 'Room ID')}
                  className="rounded-lg p-2 text-[#f7e6c4] hover:bg-[#182236]"
                  title="Copy Room ID"
                >
                  <Copy className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Room Password */}
            <div className="flex items-center gap-3 rounded-[14px] border border-[#1a2336] bg-[#111726] px-3.5 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#dfb76c]/12 text-[#dfb76c]">
                <Lock className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-[#6b7a90]">Room Password</div>
                <div className="font-display truncate text-[16px] font-bold text-[#f9fafb]">
                  {!room.roomPassword
                    ? 'None'
                    : obscurePassword
                      ? '••••••••'
                      : room.roomPassword}
                </div>
              </div>
              {room.roomPassword && (
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setObscurePassword((v) => !v)}
                    className="rounded-lg p-2 text-[#6b7a90] hover:bg-[#182236] hover:text-[#f9fafb]"
                    title={obscurePassword ? 'Show Password' : 'Hide Password'}
                  >
                    {obscurePassword ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(room.roomPassword, 'Password')}
                    className="rounded-lg p-2 text-[#dfb76c] hover:bg-[#182236]"
                    title="Copy Password"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="pt-2">
              <div className="my-2 h-px bg-[#161e2e]" />
              <button
                type="button"
                onClick={handleShare}
                className="font-display flex w-full items-center justify-center gap-2 rounded-xl border border-[rgba(223,183,108,0.28)] py-3 text-[13px] font-bold text-[#f9fafb] transition hover:bg-[#111726]"
              >
                <Share2 className="h-4.5 w-4.5 text-[#f7e6c4]" />
                Share Room Details
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DigitBox({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="font-display flex h-11 w-[52px] items-center justify-center rounded-[10px] border border-[#dfb76c]/30 bg-[#0a0f18] text-[20px] font-extrabold text-[#dfb76c]">
        {value}
      </div>
      <span className="font-display mt-1 text-[9px] font-bold text-[#6b7a90]">
        {label}
      </span>
    </div>
  );
}
