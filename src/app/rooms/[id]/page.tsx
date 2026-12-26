'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  DoorClosed,
  Edit3,
  Eye,
  EyeOff,
  Gamepad2,
  Gavel,
  Hash,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
  Timer,
  Trophy,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { InsufficientCoinsError } from '@/lib/coinService';
import { formatMonthDay, formatTimeOnly, toDateTimeLocalValue } from '@/lib/format';
import {
  closeRoom,
  completeMatch,
  joinRoomWithCoins,
  removePlayerFromRoom,
  resumeMatch,
  revealCredentialsImmediately,
  subscribeRoom,
  updateRoomCredentials,
  updateRoomStatus,
} from '@/lib/roomService';
import {
  canClaimDailyReward,
  getClaimDeadline,
  getEffectiveEntryCost,
  remainingAdsToday,
  roomHasCredentials,
  type Player,
  type TournamentRoom,
} from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import AppFrame from '@/components/AppFrame';
import GameIcon from '@/components/GameIcon';
import CountdownWidget from '@/components/CountdownWidget';
import ClaimWindowTimer from '@/components/ClaimWindowTimer';
import RoomInfoCard from '@/components/RoomInfoCard';
import PlayerListTile from '@/components/PlayerListTile';
import WinnerClaimsSection from '@/components/WinnerClaimsSection';
import AuthRequiredModal from '@/components/AuthRequiredModal';

function RoomContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const docId = params.id;
  const hostHint = searchParams.get('host') === '1';

  const {
    user,
    isGuest,
    wallet,
    showToast,
    claimDailyBonus,
    watchAdForCoins,
    claimingDaily,
    watchingAd,
  } = useAuth();

  const [room, setRoom] = useState<TournamentRoom | null>(null);
  const [loadedDocId, setLoadedDocId] = useState<string | null>(null);
  const [authPrompt, setAuthPrompt] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<
    null | 'close' | 'complete' | 'reveal' | { type: 'leave'; player: Player }
  >(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    const unsub = subscribeRoom(
      docId,
      (nextRoom) => {
        setRoom(nextRoom);
        setLoadedDocId(docId);
      },
      () => setLoadedDocId(docId)
    );
    return () => unsub();
  }, [docId]);

  const loading = loadedDocId !== docId;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05070b]">
        <Loader2 className="h-7 w-7 animate-spin text-[#dfb76c]" />
      </div>
    );
  }

  const uid = user?.uid ?? '';
  const isHost = Boolean(room && (room.hostId === uid || hostHint));
  const registeredPlayer = room?.players.find((p) => p.uid === uid) ?? null;
  const isParticipant = Boolean(registeredPlayer);

  if (!room || (room.status === 'closed' && !isHost && !isParticipant)) {
    return (
      <AppFrame>
        <div className="flex min-h-screen flex-col items-center justify-center px-8 text-center">
          <span className="flex h-22 w-22 items-center justify-center rounded-full bg-[#ef4444]/12 text-[#ef4444]">
            <DoorClosed className="h-11 w-11" />
          </span>
          <h1 className="font-display mt-4.5 text-[22px] font-bold text-[#f9fafb]">
            Room Closed
          </h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#c0cad8]">
            This tournament room has concluded or was closed by the host.
          </p>
          <Link
            href="/"
            className="gold-gradient-bg font-display mt-6 rounded-xl px-6 py-2.5 text-[14px] font-bold text-[#070a10]"
          >
            Back to Home
          </Link>
        </div>
      </AppFrame>
    );
  }

  const hasAccess = isHost || isParticipant;
  const entryCost = getEffectiveEntryCost(room);
  const isStarted = room.status === 'started';
  const isCompleted = room.status === 'completed';
  const isClosed = room.status === 'closed';
  const isFull = room.players.length >= room.maxPlayers;
  const deadline = getClaimDeadline(room);

  const statusTone = isStarted
    ? 'text-[#10b981] bg-[#10b981]/15'
    : isCompleted
      ? 'text-[#dfb76c] bg-[#dfb76c]/15'
      : isClosed
        ? 'text-[#ef4444] bg-[#ef4444]/15'
        : 'text-[#f7e6c4] bg-[#dfb76c]/15';
  const statusDot = isStarted
    ? 'bg-[#10b981]'
    : isCompleted
      ? 'bg-[#dfb76c]'
      : isClosed
        ? 'bg-[#ef4444]'
        : 'bg-[#f7e6c4]';

  function handleJoinClick() {
    if (isGuest) {
      setAuthPrompt(true);
    } else {
      setJoinOpen(true);
    }
  }

  async function handleConfirmAction() {
    if (!room || !confirmDialog) return;
    setConfirmBusy(true);
    try {
      if (confirmDialog === 'close') {
        await closeRoom(room.id);
        setConfirmDialog(null);
        router.replace('/');
      } else if (confirmDialog === 'complete') {
        await completeMatch(room.id);
        setConfirmDialog(null);
        showToast(
          'Match marked completed! Winner claims are now open.',
          'success'
        );
      } else if (confirmDialog === 'reveal') {
        await revealCredentialsImmediately(room.id);
        setConfirmDialog(null);
        showToast('Credentials revealed to all players!', 'success');
      } else if (confirmDialog.type === 'leave') {
        await removePlayerFromRoom(room.id, confirmDialog.player.uid);
        setConfirmDialog(null);
        showToast('You left the tournament slot.', 'error');
      }
    } catch (err) {
      showToast(
        `Action failed: ${err instanceof Error ? err.message : String(err)}`,
        'error'
      );
    } finally {
      setConfirmBusy(false);
    }
  }

  async function handleKick(player: Player) {
    if (!room) return;
    try {
      await removePlayerFromRoom(room.id, player.uid);
      showToast(`${player.name} removed from room.`, 'error');
    } catch (err) {
      showToast(
        `Failed to remove player: ${err instanceof Error ? err.message : String(err)}`,
        'error'
      );
    }
  }

  return (
    <AppFrame>
      <div className="animate-fade-in min-h-screen pb-12">
        {/* Header Bar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#161e2e] bg-[#0a0f18]/95 px-4 py-3 backdrop-blur-md">
          <Link
            href="/"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[rgba(223,183,108,0.28)] bg-[#111726] text-[#f9fafb]"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <GameIcon game={room.game} size={40} radius={10} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h1 className="font-display truncate text-[16px] font-bold text-[#f9fafb]">
                {room.name}
              </h1>
              {isHost && (
                <span className="font-display shrink-0 rounded-md border border-[#dfb76c]/45 bg-[#dfb76c]/18 px-1.5 py-0.5 text-[9px] font-extrabold tracking-[0.8px] text-[#f7e6c4]">
                  VIP HOST
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#6b7a90]">{room.game}</p>
          </div>
          <span
            className={`font-display inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-bold tracking-[0.5px] ${statusTone}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />
            {isStarted
              ? 'LIVE'
              : isCompleted
                ? 'COMPLETED'
                : isClosed
                  ? 'CLOSED'
                  : 'SCHEDULED'}
          </span>
        </header>

        {/* Body */}
        <div className="space-y-4 px-5 pt-4">
          <CountdownWidget room={room} />

          {/* Match Completed Banner */}
          {isCompleted && (
            <div className="rounded-2xl border border-[#dfb76c]/60 bg-gradient-to-br from-[#dfb76c]/22 to-[#0a0f18] p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#dfb76c]/20 text-[#dfb76c]">
                  <Trophy className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="font-display text-[14px] font-extrabold tracking-[0.8px] text-[#f7e6c4]">
                    MATCH COMPLETED
                  </h2>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#c0cad8]">
                    Winners have 3 hours from match completion to upload their
                    victory screenshot &amp; payment phone number.
                  </p>
                </div>
              </div>
              {deadline && (
                <div className="mt-3">
                  <ClaimWindowTimer deadline={deadline} />
                </div>
              )}
            </div>
          )}

          {/* Winner Claims Section */}
          {(isCompleted || isStarted || isClosed) && (
            <WinnerClaimsSection room={room} uid={uid} isHost={isHost} />
          )}

          {/* Room Credentials Pass */}
          <RoomInfoCard
            room={room}
            isHost={isHost}
            hasAccess={hasAccess}
            accessCost={entryCost}
            onUnlockAccess={!hasAccess ? handleJoinClick : undefined}
            onEditCredentials={isHost ? () => setEditOpen(true) : undefined}
            onRevealNow={isHost ? () => setConfirmDialog('reveal') : undefined}
          />

          {/* Info Metrics Grid */}
          <div className="luxury-card grid grid-cols-3 divide-x divide-[#161e2e] rounded-2xl p-4">
            <InfoCell
              icon={<Users className="h-4.5 w-4.5 text-[#f7e6c4]" />}
              label="Capacity"
              value={`${room.players.length} / ${room.maxPlayers}`}
            />
            <InfoCell
              icon={<Calendar className="h-4.5 w-4.5 text-[#dfb76c]" />}
              label="Match Date"
              value={formatMonthDay(room.startTime)}
            />
            <InfoCell
              icon={<Clock className="h-4.5 w-4.5 text-[#10b981]" />}
              label="Kickoff"
              value={formatTimeOnly(room.startTime)}
            />
          </div>

          {/* Prize Purse */}
          {room.prizePool && (
            <div className="flex items-center gap-4 rounded-[18px] border border-[#dfb76c]/45 bg-gradient-to-br from-[#1b2436] to-[#0f1524] p-4.5 shadow-[0_4px_18px_rgba(223,183,108,0.12)]">
              <div className="gold-icon-gradient flex h-12.5 w-12.5 shrink-0 items-center justify-center rounded-[14px] text-[#0a0e18] shadow-[0_3px_10px_rgba(223,183,108,0.3)]">
                <Award className="h-6.5 w-6.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[10px] font-extrabold tracking-[1.2px] text-[#7a5f26]">
                  OFFICIAL PRIZE PURSE
                </div>
                <div className="font-display mt-0.5 text-[22px] leading-tight font-black text-[#f7e6c4]">
                  {room.prizePool}
                </div>
              </div>
            </div>
          )}

          {/* Rules */}
          {room.rules && (
            <div className="luxury-card rounded-2xl p-4.5">
              <div className="flex items-center gap-2">
                <Gavel className="h-4 w-4 text-[#f7e6c4]" />
                <h2 className="font-display text-[12px] font-bold tracking-[0.8px] text-[#f9fafb]">
                  RULES &amp; MATCH GUIDELINES
                </h2>
              </div>
              <p className="mt-2.5 whitespace-pre-line text-[13px] leading-relaxed text-[#c0cad8]">
                {room.rules}
              </p>
            </div>
          )}

          {/* Player Roster */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4.5 w-4.5 text-[#f7e6c4]" />
                <h2 className="font-display text-[13px] font-bold tracking-[1px] text-[#f9fafb]">
                  ROSTER
                </h2>
              </div>
              <span className="font-display rounded-lg bg-[#111726] px-2 py-0.5 text-[11px] font-semibold text-[#c0cad8]">
                {room.players.length} / {room.maxPlayers} slots
              </span>
            </div>

            {room.players.length === 0 ? (
              <div className="luxury-card flex flex-col items-center rounded-[14px] p-6 text-center">
                <UserPlus className="h-7 w-7 text-[#6b7a90]" />
                <p className="mt-2 text-[13px] text-[#6b7a90]">
                  No players joined yet. Share room to invite friends!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {room.players.map((player, idx) => (
                  <PlayerListTile
                    key={player.uid || idx}
                    player={player}
                    index={idx}
                    isHost={isHost}
                    isPlayerTheHost={player.uid === room.hostId}
                    onRemove={
                      isHost && player.uid !== uid
                        ? () => handleKick(player)
                        : undefined
                    }
                  />
                ))}
              </div>
            )}
          </section>

          {/* Participant Controls */}
          {!isHost && (
            <section className="pt-1">
              {registeredPlayer ? (
                <div className="luxury-card flex items-center gap-3 rounded-2xl border-[#10b981]/55 px-4 py-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#10b981]/15 text-[#10b981]">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-[13px] font-extrabold tracking-[0.5px] text-[#10b981]">
                      YOU ARE REGISTERED
                    </div>
                    <div className="truncate text-[12px] text-[#c0cad8]">
                      Slot confirmed as &quot;{registeredPlayer.name}&quot;
                    </div>
                  </div>
                  {!isCompleted && !isClosed && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDialog({
                          type: 'leave',
                          player: registeredPlayer,
                        })
                      }
                      className="font-display shrink-0 text-[12px] font-bold text-[#ef4444] hover:underline"
                    >
                      Leave Slot
                    </button>
                  )}
                </div>
              ) : isCompleted || isClosed ? (
                <div className="luxury-card flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 font-display text-[13px] font-bold text-[#6b7a90]">
                  <Lock className="h-4.5 w-4.5" />
                  {isClosed
                    ? 'Registration Closed (Room Closed)'
                    : 'Registration Closed (Match Completed)'}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isFull}
                  onClick={handleJoinClick}
                  className={`font-display flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] text-[15px] font-extrabold transition ${
                    isFull
                      ? 'cursor-not-allowed bg-[#111726] text-[#6b7a90]'
                      : 'gold-gradient-bg text-[#070a10] hover:brightness-105'
                  }`}
                >
                  {isFull ? (
                    <>
                      <Ban className="h-4.5 w-4.5" />
                      Slots Full
                    </>
                  ) : isGuest ? (
                    <>
                      <LogIn className="h-4.5 w-4.5" />
                      Sign In to Join • {entryCost} Coins
                    </>
                  ) : (
                    <>
                      <Coins className="h-4.5 w-4.5" />
                      Unlock &amp; Join • {entryCost} Coins
                    </>
                  )}
                </button>
              )}
            </section>
          )}

          {/* Host Controls */}
          {isHost && (
            <section className="space-y-2.5 pt-1">
              {!isCompleted && (
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="font-display flex w-full items-center justify-center gap-2 rounded-xl border border-[#dfb76c] py-3.5 text-[13px] font-bold text-[#dfb76c] transition hover:bg-[#dfb76c]/10"
                >
                  {roomHasCredentials(room) ? (
                    <Edit3 className="h-4 w-4" />
                  ) : (
                    <KeyRound className="h-4 w-4" />
                  )}
                  {roomHasCredentials(room)
                    ? 'Edit Room ID & Password'
                    : 'Set Room ID & Password'}
                </button>
              )}

              {isStarted && (
                <button
                  type="button"
                  onClick={() => setConfirmDialog('complete')}
                  className="gold-gradient-bg font-display flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-[13.5px] font-extrabold text-black transition hover:brightness-105"
                >
                  <Trophy className="h-4.5 w-4.5" />
                  Complete Match &amp; Open Winner Claims
                </button>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                {!isCompleted ? (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await updateRoomStatus(
                          room.id,
                          isStarted ? 'waiting' : 'started'
                        );
                      } catch (err) {
                        showToast(
                          `Failed to update status: ${err instanceof Error ? err.message : String(err)}`,
                          'error'
                        );
                      }
                    }}
                    className="font-display flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#dfb76c] text-[13px] font-bold text-[#070a10] hover:brightness-105"
                  >
                    {isStarted ? (
                      <>
                        <Pause className="h-4 w-4" />
                        Pause Match
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        Start Match
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await resumeMatch(room.id);
                      } catch (err) {
                        showToast(
                          `Failed to resume match: ${err instanceof Error ? err.message : String(err)}`,
                          'error'
                        );
                      }
                    }}
                    className="font-display flex h-12 items-center justify-center gap-1.5 rounded-xl border border-[#1a2336] text-[13px] font-bold text-[#c0cad8] hover:bg-[#111726]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Resume Match
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setConfirmDialog('close')}
                  className="font-display flex h-12 items-center justify-center gap-1.5 rounded-xl border border-[#ef4444] text-[13px] font-bold text-[#ef4444] hover:bg-[#ef4444]/10"
                >
                  <X className="h-4 w-4" />
                  Close Room
                </button>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Auth prompt for guests */}
      <AuthRequiredModal
        open={authPrompt}
        title="Sign In Required to Join"
        message={`Joining and unlocking Room ID & Password for "${room.name}" requires a signed-in account (${entryCost} Coins).\n\nGuest mode is read-only for browsing. Create an account to receive +${AppConstants.signupBonusCoins} Welcome Coins!`}
        onClose={() => setAuthPrompt(false)}
      />

      {/* Join Room Dialog */}
      {joinOpen && user && !isGuest && (
        <JoinRoomDialog
          room={room}
          entryCost={entryCost}
          walletCoins={wallet?.coins ?? null}
          canDaily={wallet ? canClaimDailyReward(wallet) : false}
          adsLeft={wallet ? remainingAdsToday(wallet) : 0}
          earning={claimingDaily || watchingAd}
          onClaimDaily={claimDailyBonus}
          onWatchAd={watchAdForCoins}
          onClose={() => setJoinOpen(false)}
          onJoined={(name) => {
            setJoinOpen(false);
            showToast(
              `Unlocked access & joined as "${name}"! (-${entryCost} Coins)`,
              'success'
            );
          }}
        />
      )}

      {/* Edit Credentials Sheet */}
      {editOpen && (
        <EditCredentialsModal
          room={room}
          onClose={() => setEditOpen(false)}
          onSaved={() => {
            setEditOpen(false);
            showToast('Room credentials & reveal timer saved!', 'success');
          }}
        />
      )}

      {/* Confirmation Dialog */}
      {confirmDialog && (
        <div
          className="fixed inset-0 z-[92] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-slide-up w-full max-w-[410px] rounded-[18px] border border-[#1a2336] bg-[#0a0f18] p-6 shadow-2xl">
            <h3 className="font-display text-[17px] font-bold text-[#f9fafb]">
              {confirmDialog === 'close'
                ? 'Close Tournament?'
                : confirmDialog === 'complete'
                  ? 'Complete Match?'
                  : confirmDialog === 'reveal'
                    ? 'Reveal Credentials Now?'
                    : 'Leave Tournament Slot?'}
            </h3>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#c0cad8]">
              {confirmDialog === 'close'
                ? 'This will permanently close the room for all registered players.'
                : confirmDialog === 'complete'
                  ? 'This will conclude the game. Participants can then upload their winner victory screenshot and phone number to claim the prize.'
                  : confirmDialog === 'reveal'
                    ? 'This will immediately unlock the Room ID and Password for all participants.'
                    : `You will give up your slot and lose access to the Room ID & Password. Entry coins (${entryCost} Coins) are non-refundable.`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmDialog(null)}
                className="font-display rounded-xl px-4 py-2 text-[13px] font-semibold text-[#6b7a90]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={handleConfirmAction}
                className={`font-display inline-flex min-w-[120px] items-center justify-center rounded-[10px] px-4 py-2 text-[13px] font-bold ${
                  confirmDialog === 'complete'
                    ? 'bg-[#dfb76c] text-black'
                    : confirmDialog === 'reveal'
                      ? 'bg-[#10b981] text-white'
                      : 'bg-[#ef4444] text-white'
                }`}
              >
                {confirmBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : confirmDialog === 'close' ? (
                  'Close Room'
                ) : confirmDialog === 'complete' ? (
                  'Complete Match'
                ) : confirmDialog === 'reveal' ? (
                  'Reveal Now'
                ) : (
                  'Leave Slot'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppFrame>
  );
}

function InfoCell({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col items-center px-1 text-center">
      {icon}
      <span className="font-display mt-1.5 text-[13px] font-bold text-[#f9fafb]">
        {value}
      </span>
      <span className="mt-0.5 text-[10px] text-[#6b7a90]">{label}</span>
    </div>
  );
}

function JoinRoomDialog({
  room,
  entryCost,
  walletCoins,
  canDaily,
  adsLeft,
  earning,
  onClaimDaily,
  onWatchAd,
  onClose,
  onJoined,
}: {
  room: TournamentRoom;
  entryCost: number;
  walletCoins: number | null;
  canDaily: boolean;
  adsLeft: number;
  earning: boolean;
  onClaimDaily: () => void;
  onWatchAd: () => void;
  onClose: () => void;
  onJoined: (name: string) => void;
}) {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName?.trim() || '');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const hasEnough = walletCoins === null || walletCoins >= entryCost;

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorText('Please enter your gamer tag');
      return;
    }
    if (!user || user.isAnonymous) {
      setErrorText('Please sign in with an email account first');
      return;
    }

    setSubmitting(true);
    setErrorText(null);
    try {
      await joinRoomWithCoins(
        room.id,
        {
          uid: user.uid,
          name: trimmed,
          joinedAt: new Date(),
        },
        {
          entryCost,
          displayName: user.displayName || trimmed,
          email: user.email,
        }
      );
      onJoined(trimmed);
    } catch (err) {
      if (err instanceof InsufficientCoinsError) {
        setErrorText(
          `Need ${err.missing} more Coins (Balance: ${err.available}/${err.requiredCoins}).`
        );
      } else {
        setErrorText(err instanceof Error ? err.message : String(err));
      }
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[92] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-slide-up w-full max-w-[430px] rounded-[20px] border border-[rgba(223,183,108,0.35)] bg-[#0a0f18] p-6 shadow-2xl">
        <h3 className="font-display text-[18px] font-bold text-[#f9fafb]">
          Join {room.name}
        </h3>

        {/* Balance banner */}
        <div
          className={`mt-3.5 rounded-xl border bg-[#111726] p-3 ${
            walletCoins !== null && !hasEnough
              ? 'border-[#ef4444]/40'
              : 'border-[#dfb76c]/40'
          }`}
        >
          <div className="flex items-center gap-2 text-[12px] font-bold text-[#f9fafb]">
            <Coins
              className={`h-4 w-4 shrink-0 ${
                walletCoins !== null && !hasEnough
                  ? 'text-[#ef4444]'
                  : 'text-[#dfb76c]'
              }`}
            />
            <span>
              {walletCoins === null
                ? `Entry Fee: ${entryCost} Coins`
                : `Balance: ${walletCoins} Coins • Fee: ${entryCost} Coins`}
            </span>
          </div>

          {walletCoins !== null && !hasEnough && (
            <div className="mt-2">
              <p className="text-[11.5px] font-semibold text-[#ef4444]">
                Need {entryCost - walletCoins} more Coins to unlock room access.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {canDaily && (
                  <button
                    type="button"
                    disabled={earning}
                    onClick={onClaimDaily}
                    className="font-display inline-flex items-center gap-1 rounded-lg bg-[#dfb76c] px-2.5 py-1.5 text-[11px] font-extrabold text-[#070a10]"
                  >
                    <Calendar className="h-3 w-3" />
                    Daily +{AppConstants.dailyLoginReward}
                  </button>
                )}
                {adsLeft > 0 && (
                  <button
                    type="button"
                    disabled={earning}
                    onClick={onWatchAd}
                    className="font-display inline-flex items-center gap-1 rounded-lg border border-[#38bdf8] px-2.5 py-1.5 text-[11px] font-bold text-[#38bdf8]"
                  >
                    <PlayCircle className="h-3 w-3" />
                    Ad +{AppConstants.watchAdReward}
                  </button>
                )}
                <Link
                  href="/wallet"
                  className="font-display text-[11.5px] font-extrabold text-[#f7e6c4] hover:underline"
                >
                  Wallet
                </Link>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleJoin} className="mt-4 space-y-3">
          <p className="text-[13px] text-[#c0cad8]">
            Enter your in-game nickname or gamer tag:
          </p>
          <div className="relative">
            <Gamepad2 className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrorText(null);
              }}
              disabled={submitting}
              placeholder="e.g. ProGamer99"
              className={`luxury-input pl-11 ${
                errorText ? 'luxury-input-error' : ''
              }`}
            />
          </div>
          {errorText && (
            <p className="text-[12px] font-medium text-[#ef4444]">{errorText}</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="font-display rounded-xl px-4 py-2.5 text-[13px] font-semibold text-[#6b7a90]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || (walletCoins !== null && !hasEnough)}
              className="gold-gradient-bg font-display inline-flex min-w-[160px] items-center justify-center rounded-[10px] px-4 py-2.5 text-[13px] font-extrabold text-[#070a10] disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                `Pay ${entryCost} Coins & Join`
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditCredentialsModal({
  room,
  onClose,
  onSaved,
}: {
  room: TournamentRoom;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useAuth();
  const [roomId, setRoomId] = useState(room.roomId);
  const [roomPassword, setRoomPassword] = useState(room.roomPassword);
  const [obscure, setObscure] = useState(true);
  const [saving, setSaving] = useState(false);

  const initialMode = (() => {
    if (!room.credentialsVisibleAt) return 'immediate';
    const diffMin = Math.round(
      (room.startTime.getTime() - room.credentialsVisibleAt.getTime()) / 60000
    );
    if (diffMin === 15) return '15min';
    if (diffMin === 30) return '30min';
    return 'custom';
  })();

  const [timerMode, setTimerMode] = useState<
    'immediate' | '15min' | '30min' | 'custom'
  >(initialMode);
  const [customRevealInput, setCustomRevealInput] = useState(
    room.credentialsVisibleAt
      ? toDateTimeLocalValue(room.credentialsVisibleAt)
      : ''
  );

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    let targetReveal: Date | null = null;
    if (timerMode === '15min') {
      targetReveal = new Date(room.startTime.getTime() - 15 * 60 * 1000);
    } else if (timerMode === '30min') {
      targetReveal = new Date(room.startTime.getTime() - 30 * 60 * 1000);
    } else if (timerMode === 'custom' && customRevealInput) {
      targetReveal = new Date(customRevealInput);
    }

    setSaving(true);
    try {
      await updateRoomCredentials(room.id, {
        roomId,
        roomPassword,
        credentialsVisibleAt: targetReveal,
        clearTimer: timerMode === 'immediate',
      });
      onSaved();
    } catch (err) {
      showToast(
        `Failed to save credentials: ${err instanceof Error ? err.message : String(err)}`,
        'error'
      );
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-slide-up w-full max-w-[480px] rounded-t-[24px] border border-[#1a2336] bg-[#0a0f18] px-5 pt-4 pb-6 shadow-2xl sm:rounded-[24px]">
        <div className="mx-auto h-1 w-10 rounded-full bg-[#161e2e] sm:hidden" />

        <div className="mt-3 flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#dfb76c]/15 text-[#f7e6c4]">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-[17px] font-bold text-[#f9fafb]">
              Room Credentials &amp; Timer
            </h3>
            <p className="text-[12px] text-[#6b7a90]">
              Update in-game room credentials &amp; automated reveal
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-3.5">
          <div className="relative">
            <Hash className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              disabled={saving}
              placeholder="Enter room ID"
              className="luxury-input pl-11"
            />
          </div>

          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#dfb76c]" />
            <input
              type={obscure ? 'password' : 'text'}
              value={roomPassword}
              onChange={(e) => setRoomPassword(e.target.value)}
              disabled={saving}
              placeholder="Enter room password"
              className="luxury-input pl-11 pr-11"
            />
            <button
              type="button"
              onClick={() => setObscure((v) => !v)}
              className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[#6b7a90]"
            >
              {obscure ? <Eye className="h-4.5 w-4.5" /> : <EyeOff className="h-4.5 w-4.5" />}
            </button>
          </div>

          <div className="pt-1">
            <div className="font-display mb-2 text-[11px] font-bold tracking-[0.8px] text-[#6b7a90]">
              WHEN CAN PLAYERS VIEW THESE CREDENTIALS?
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['immediate', 'Immediately', Zap],
                  ['15min', '15m Before Start', Timer],
                  ['30min', '30m Before Start', Timer],
                  ['custom', 'Custom Timer', Calendar],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTimerMode(key)}
                  className={`font-display inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-2 text-[12px] ${
                    timerMode === key
                      ? 'border-[#dfb76c] bg-[#dfb76c]/15 font-bold text-white'
                      : 'border-[#1a2336] bg-[#111726] font-semibold text-[#c0cad8]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {timerMode === 'custom' && (
              <input
                type="datetime-local"
                value={customRevealInput}
                onChange={(e) => setCustomRevealInput(e.target.value)}
                className="luxury-input mt-3"
              />
            )}
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="font-display flex-1 rounded-xl border border-[#1a2336] py-3 text-[13px] font-semibold text-[#6b7a90]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="gold-gradient-bg font-display flex flex-[2] items-center justify-center rounded-xl py-3 text-[14px] font-extrabold text-[#070a10]"
            >
              {saving ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
              ) : (
                'Save Credentials'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function RoomPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#05070b]">
          <Loader2 className="h-7 w-7 animate-spin text-[#dfb76c]" />
        </div>
      }
    >
      <RoomContent />
    </Suspense>
  );
}
