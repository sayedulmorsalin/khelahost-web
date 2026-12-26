'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  Calendar,
  Clock,
  Coins,
  Eye,
  EyeOff,
  Gamepad2,
  Hash,
  Info,
  KeyRound,
  Loader2,
  Lock,
  PlayCircle,
  Timer,
  Trophy,
  User as UserIcon,
  Users,
  Zap,
} from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { auth } from '@/lib/firebase';
import { InsufficientCoinsError } from '@/lib/coinService';
import { createRoomWithCoins } from '@/lib/roomService';
import { formatTimeCommaDate, toDateTimeLocalValue } from '@/lib/format';
import { canClaimDailyReward, remainingAdsToday } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import AppFrame from '@/components/AppFrame';
import GameIcon from '@/components/GameIcon';

type TimerMode = 'immediate' | '15min' | '30min' | 'custom';

export default function HostPage() {
  const router = useRouter();
  const {
    user,
    authLoading,
    isGuest,
    wallet,
    showToast,
    claimDailyBonus,
    watchAdForCoins,
    claimingDaily,
    watchingAd,
  } = useAuth();

  const [hostNameOverride, setHostNameOverride] = useState<string | null>(null);
  const [roomName, setRoomName] = useState('');
  const [selectedGame, setSelectedGame] = useState<string>(AppConstants.games[0]);
  const [startTimeInput, setStartTimeInput] = useState(() =>
    toDateTimeLocalValue(new Date(Date.now() + 60 * 60 * 1000))
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [giveLater, setGiveLater] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [obscurePassword, setObscurePassword] = useState(true);
  const [revealMode, setRevealMode] = useState<TimerMode>('immediate');
  const [customRevealInput, setCustomRevealInput] = useState('');
  const [maxPlayers, setMaxPlayers] = useState('100');
  const [prizePool, setPrizePool] = useState('');
  const [rules, setRules] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [shortfallInfo, setShortfallInfo] = useState<{
    available: number;
    requiredCoins: number;
    missing: number;
  } | null>(null);

  const hostName = hostNameOverride ?? user?.displayName ?? '';

  useEffect(() => {
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05070b]">
        <Loader2 className="h-7 w-7 animate-spin text-[#dfb76c]" />
      </div>
    );
  }

  if (isGuest || !user) {
    return (
      <AppFrame>
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <Lock className="h-13 w-13 text-[#dfb76c]" />
          <h1 className="font-display mt-4 text-[20px] font-extrabold text-[#f9fafb]">
            Sign In Required to Host
          </h1>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[#c0cad8]">
            To host tournaments and manage room credentials, please sign in or
            create a free account (+{AppConstants.signupBonusCoins} Welcome
            Coins).
          </p>
          <button
            type="button"
            onClick={async () => {
              await signOut(auth);
              router.push('/');
            }}
            className="gold-gradient-bg font-display mt-5 rounded-[14px] px-6 py-3 text-[14px] font-extrabold text-[#070a10]"
          >
            Sign In / Create Account
          </button>
          <Link
            href="/"
            className="mt-3 text-[13px] font-semibold text-[#6b7a90] hover:text-[#c0cad8]"
          >
            Back
          </Link>
        </div>
      </AppFrame>
    );
  }

  const parsedStart = startTimeInput ? new Date(startTimeInput) : null;
  const parsedCustomReveal = customRevealInput
    ? new Date(customRevealInput)
    : null;

  function getCalculatedRevealTime(): Date | null {
    if (revealMode === '15min') {
      return parsedStart
        ? new Date(parsedStart.getTime() - 15 * 60 * 1000)
        : null;
    }
    if (revealMode === '30min') {
      return parsedStart
        ? new Date(parsedStart.getTime() - 30 * 60 * 1000)
        : null;
    }
    if (revealMode === 'custom') {
      return parsedCustomReveal;
    }
    return null;
  }

  function getTimerExplanation(): string {
    if (revealMode === 'immediate') {
      return 'Room credentials will be visible to registered players as soon as they are saved.';
    }
    if (revealMode === '15min') {
      if (!parsedStart || Number.isNaN(parsedStart.getTime())) {
        return 'Will reveal 15 min before match kickoff.';
      }
      const t = new Date(parsedStart.getTime() - 15 * 60 * 1000);
      return `Hidden until 15m before match: ${formatTimeCommaDate(t)}`;
    }
    if (revealMode === '30min') {
      if (!parsedStart || Number.isNaN(parsedStart.getTime())) {
        return 'Will reveal 30 min before match kickoff.';
      }
      const t = new Date(parsedStart.getTime() - 30 * 60 * 1000);
      return `Hidden until 30m before match: ${formatTimeCommaDate(t)}`;
    }
    if (!parsedCustomReveal || Number.isNaN(parsedCustomReveal.getTime())) {
      return 'Pick a custom release date & time below.';
    }
    return `Hidden until: ${formatTimeCommaDate(parsedCustomReveal)}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!hostName.trim()) {
      showToast('Please enter your display name.', 'error');
      return;
    }
    if (!roomName.trim()) {
      showToast('Please enter tournament title.', 'error');
      return;
    }
    if (!parsedStart || Number.isNaN(parsedStart.getTime())) {
      showToast('Please set a match kickoff time.', 'error');
      return;
    }
    if (parsedStart.getTime() <= nowMs) {
      showToast('Start time must be in the future.', 'error');
      return;
    }

    const cap = Number.parseInt(maxPlayers.trim(), 10);
    if (!Number.isFinite(cap) || cap < 2 || cap > 100) {
      showToast('Max players must be a number between 2 and 100.', 'error');
      return;
    }

    if (!giveLater) {
      if (!roomId.trim()) {
        showToast('Please enter in-game room ID or enable "Set Later".', 'error');
        return;
      }
      if (!roomPassword.trim()) {
        showToast('Please enter room password or enable "Set Later".', 'error');
        return;
      }
    }

    if (revealMode === 'custom') {
      if (!parsedCustomReveal || Number.isNaN(parsedCustomReveal.getTime())) {
        showToast(
          'Please pick a custom time for revealing room credentials.',
          'error'
        );
        return;
      }
      if (parsedCustomReveal.getTime() <= nowMs) {
        showToast('Reveal time must be in the future.', 'error');
        return;
      }
      if (parsedCustomReveal.getTime() > parsedStart.getTime()) {
        showToast('Reveal time cannot be after the match start time.', 'error');
        return;
      }
    }

    setSubmitting(true);
    try {
      const createdId = await createRoomWithCoins({
        name: roomName.trim(),
        game: selectedGame,
        roomId: giveLater ? '' : roomId.trim(),
        roomPassword: giveLater ? '' : roomPassword.trim(),
        maxPlayers: cap,
        prizePool: prizePool.trim() || null,
        rules: rules.trim() || null,
        startTime: parsedStart,
        hostId: user.uid,
        hostDisplayName: hostName.trim(),
        hostEmail: user.email,
        credentialsVisibleAt: getCalculatedRevealTime(),
      });
      router.replace(`/rooms/${createdId}?host=1`);
    } catch (err) {
      if (err instanceof InsufficientCoinsError) {
        setShortfallInfo({
          available: err.available,
          requiredCoins: err.requiredCoins,
          missing: err.missing,
        });
      } else {
        showToast(
          `Failed to create room: ${err instanceof Error ? err.message : String(err)}`,
          'error'
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  const coins = wallet?.coins ?? 0;
  const hasEnough = coins >= AppConstants.hostTournamentCost;
  const canDaily = wallet ? canClaimDailyReward(wallet) : false;
  const adsLeft = wallet ? remainingAdsToday(wallet) : 0;
  const busyEarning = claimingDaily || watchingAd;

  return (
    <AppFrame>
      <div className="animate-fade-in min-h-screen pb-12">
        {/* Header */}
        <header className="flex items-center gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl border border-[rgba(223,183,108,0.28)] bg-[#0a0f18] text-[#f9fafb] hover:border-[#dfb76c]"
            aria-label="Back to Home"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </Link>
          <div>
            <h1 className="font-display text-[18px] font-extrabold tracking-[-0.3px] text-[#f9fafb]">
              Host Tournament
            </h1>
            <p className="text-[12px] text-[#7a5f26]">
              Launch your official executive match room
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 pt-2" noValidate>
          {/* Host Coin Balance Banner */}
          <div
            className={`luxury-card rounded-2xl p-3.5 ${
              !wallet
                ? 'border-[#dfb76c]/40'
                : hasEnough
                  ? 'border-[#10b981]/45'
                  : 'border-[#dfb76c]/55'
            }`}
          >
            <div className="flex items-center gap-2">
              <Coins
                className={`h-4.5 w-4.5 shrink-0 ${
                  !wallet
                    ? 'text-[#dfb76c]'
                    : hasEnough
                      ? 'text-[#10b981]'
                      : 'text-[#dfb76c]'
                }`}
              />
              <span className="font-display flex-1 text-[12.5px] font-bold text-[#f9fafb]">
                {!wallet
                  ? 'Checking wallet balance...'
                  : hasEnough
                    ? `Balance: ${coins} Coins • Fee: ${AppConstants.hostTournamentCost} Coins`
                    : `Balance: ${coins} Coins (Need ${AppConstants.hostTournamentCost - coins} more to host)`}
              </span>
              <Link
                href="/wallet"
                className="font-display text-[12px] font-extrabold text-[#f7e6c4] hover:underline"
              >
                Wallet
              </Link>
            </div>

            {wallet && !hasEnough && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {canDaily && (
                  <button
                    type="button"
                    disabled={busyEarning}
                    onClick={claimDailyBonus}
                    className="font-display inline-flex items-center gap-1.5 rounded-[10px] bg-[#dfb76c] px-3 py-1.5 text-[11.5px] font-extrabold text-[#070a10] disabled:opacity-50"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Daily +{AppConstants.dailyLoginReward}
                  </button>
                )}
                {adsLeft > 0 && (
                  <button
                    type="button"
                    disabled={busyEarning}
                    onClick={watchAdForCoins}
                    className="font-display inline-flex items-center gap-1.5 rounded-[10px] border border-[#38bdf8] px-3 py-1.5 text-[11.5px] font-bold text-[#38bdf8] disabled:opacity-50"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    Watch Ad +{AppConstants.watchAdReward} ({adsLeft}/
                    {AppConstants.maxDailyAdWatches})
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Section 1: Match Information */}
          <SectionCard
            title="MATCH INFORMATION"
            icon={<Gamepad2 className="h-4 w-4 text-[#dfb76c]" />}
          >
            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Your Host Display Name
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
                <input
                  type="text"
                  value={hostName}
                  onChange={(e) => setHostNameOverride(e.target.value)}
                  placeholder="How players will see the host"
                  className="luxury-input pl-11"
                />
              </div>
            </div>

            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Tournament / Room Name
              </label>
              <div className="relative">
                <Trophy className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
                <input
                  type="text"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="e.g. Sunday Night Battle Royale"
                  className="luxury-input pl-11"
                />
              </div>
            </div>

            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Esports Title / Game
              </label>
              <div className="flex items-center gap-3 rounded-[14px] border border-[#161e2e] bg-[#111726] px-3.5 py-2.5">
                <GameIcon game={selectedGame} size={26} radius={6} />
                <select
                  value={selectedGame}
                  onChange={(e) => setSelectedGame(e.target.value)}
                  className="font-display w-full bg-transparent text-[14px] font-semibold text-[#f9fafb] outline-none"
                >
                  {AppConstants.games.map((g) => (
                    <option key={g} value={g} className="bg-[#0a0f18] text-white">
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </SectionCard>

          {/* Section 2: Schedule & Kickoff */}
          <SectionCard
            title="SCHEDULE & KICKOFF"
            icon={<Clock className="h-4 w-4 text-[#dfb76c]" />}
          >
            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Match Kickoff Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={startTimeInput}
                onChange={(e) => setStartTimeInput(e.target.value)}
                className={`luxury-input ${
                  parsedStart && parsedStart.getTime() > nowMs
                    ? 'border-[#10b981]/70'
                    : ''
                }`}
              />
            </div>
          </SectionCard>

          {/* Section 3: Room Credentials & Security */}
          <SectionCard
            title="ROOM CREDENTIALS & SECURITY"
            icon={<KeyRound className="h-4 w-4 text-[#dfb76c]" />}
          >
            {/* Give later toggle */}
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[14px] border border-[#161e2e] bg-[#111726] px-4 py-3">
              <div>
                <div className="font-display text-[14px] font-bold text-[#f9fafb]">
                  Set Room ID &amp; Password Later
                </div>
                <div className="text-[11px] text-[#6b7a90]">
                  Provide credentials closer to match kickoff
                </div>
              </div>
              <input
                type="checkbox"
                checked={giveLater}
                onChange={(e) => setGiveLater(e.target.checked)}
                className="peer sr-only"
              />
              <span className="relative h-6 w-11 shrink-0 rounded-full bg-[#1a2336] transition peer-checked:bg-[#dfb76c]">
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition ${
                    giveLater ? 'translate-x-5' : ''
                  }`}
                />
              </span>
            </label>

            {giveLater ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#dfb76c]/25 bg-[#dfb76c]/8 p-3">
                <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#dfb76c]" />
                <p className="text-[12px] leading-relaxed text-[#c0cad8]">
                  Room credentials will show as &quot;Pending&quot; for
                  participants. You can set them anytime before the match starts
                  from your room screen.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div>
                  <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                    In-Game Room ID
                  </label>
                  <div className="relative">
                    <Hash className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
                    <input
                      type="text"
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                      placeholder="Enter your in-game room ID"
                      className="luxury-input pl-11"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                    Room Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#dfb76c]" />
                    <input
                      type={obscurePassword ? 'password' : 'text'}
                      value={roomPassword}
                      onChange={(e) => setRoomPassword(e.target.value)}
                      placeholder="Enter room password"
                      className="luxury-input pl-11 pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setObscurePassword((v) => !v)}
                      className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[#6b7a90] hover:text-[#c0cad8]"
                      aria-label={
                        obscurePassword ? 'Show password' : 'Hide password'
                      }
                    >
                      {obscurePassword ? (
                        <Eye className="h-4.5 w-4.5" />
                      ) : (
                        <EyeOff className="h-4.5 w-4.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Reveal timer */}
            <div className="pt-1">
              <div className="font-display text-[11px] font-bold tracking-[0.8px] text-[#6b7a90]">
                CREDENTIALS REVEAL TIMER
              </div>
              <p className="mt-1 text-[12px] text-[#c0cad8]">
                Choose when registered players can view the credentials:
              </p>

              <div className="mt-2.5 flex flex-wrap gap-2">
                <TimerChip
                  active={revealMode === 'immediate'}
                  icon={<Zap className="h-3.5 w-3.5" />}
                  label="Immediately"
                  onClick={() => setRevealMode('immediate')}
                />
                <TimerChip
                  active={revealMode === '15min'}
                  icon={<Timer className="h-3.5 w-3.5" />}
                  label="15m Before Start"
                  onClick={() => setRevealMode('15min')}
                />
                <TimerChip
                  active={revealMode === '30min'}
                  icon={<Timer className="h-3.5 w-3.5" />}
                  label="30m Before Start"
                  onClick={() => setRevealMode('30min')}
                />
                <TimerChip
                  active={revealMode === 'custom'}
                  icon={<Calendar className="h-3.5 w-3.5" />}
                  label="Custom Timer"
                  onClick={() => setRevealMode('custom')}
                />
              </div>

              {revealMode === 'custom' && (
                <div className="mt-3">
                  <input
                    type="datetime-local"
                    value={customRevealInput}
                    onChange={(e) => setCustomRevealInput(e.target.value)}
                    className="luxury-input"
                  />
                </div>
              )}

              <div
                className={`mt-2.5 flex items-center gap-2 rounded-[10px] border bg-[#111726] px-3.5 py-2.5 text-[12px] text-[#c0cad8] ${
                  revealMode === 'immediate'
                    ? 'border-[#10b981]/30'
                    : 'border-[#dfb76c]/30'
                }`}
              >
                {revealMode === 'immediate' ? (
                  <Eye className="h-4 w-4 shrink-0 text-[#10b981]" />
                ) : (
                  <Clock className="h-4 w-4 shrink-0 text-[#dfb76c]" />
                )}
                <span>{getTimerExplanation()}</span>
              </div>
            </div>
          </SectionCard>

          {/* Section 4: Capacity & Rewards */}
          <SectionCard
            title="CAPACITY & REWARDS"
            icon={<Award className="h-4 w-4 text-[#dfb76c]" />}
          >
            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Max Players (2 - 100)
              </label>
              <div className="relative">
                <Users className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
                <input
                  type="number"
                  min={2}
                  max={100}
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(e.target.value)}
                  placeholder="e.g. 100, 50, 32"
                  className="luxury-input pl-11"
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-[12px] text-[#6b7a90]">
                  Quick Capacity:
                </span>
                <div className="flex gap-1.5">
                  {AppConstants.playerCounts.map((count) => {
                    const selected = maxPlayers === String(count);
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setMaxPlayers(String(count))}
                        className={`font-display rounded-lg border px-2.5 py-1 text-[12px] font-bold transition ${
                          selected
                            ? 'border-[#dfb76c] bg-[#dfb76c] text-[#070a10]'
                            : 'border-[#161e2e] bg-[#111726] text-[#c0cad8] hover:border-[#dfb76c]/40'
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Prize Pool (Optional)
              </label>
              <div className="relative">
                <Trophy className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#dfb76c]" />
                <input
                  type="text"
                  value={prizePool}
                  onChange={(e) => setPrizePool(e.target.value)}
                  placeholder='e.g. ৳1,000 or "Season Pass"'
                  className="luxury-input pl-11"
                />
              </div>
            </div>

            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Rules &amp; Guidelines (Optional)
              </label>
              <textarea
                rows={3}
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                placeholder="Enter tournament format, map, weapon bans..."
                className="luxury-input resize-y"
              />
            </div>
          </SectionCard>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="gold-gradient-bg font-display flex h-[54px] w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-extrabold tracking-[0.3px] text-[#080c14] shadow-[0_5px_18px_rgba(223,183,108,0.35)] transition hover:brightness-105 disabled:opacity-65"
            >
              {submitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Award className="h-5 w-5" />
                  Launch VIP Tournament • {AppConstants.hostTournamentCost}{' '}
                  Coins
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Insufficient Coins Modal */}
      {shortfallInfo && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-slide-up w-full max-w-[420px] rounded-[20px] border border-[rgba(223,183,108,0.35)] bg-[#0a0f18] p-6 shadow-2xl">
            <div className="flex items-center gap-2.5">
              <Coins className="h-6 w-6 text-[#dfb76c]" />
              <h2 className="font-display text-[17px] font-extrabold text-[#f9fafb]">
                Not Enough Coins
              </h2>
            </div>
            <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-[#c0cad8]">
              {`Hosting a tournament requires ${shortfallInfo.requiredCoins} Coins, and you currently have ${shortfallInfo.available} Coins (need ${shortfallInfo.missing} more).\n\nEarn free coins via Daily Login (+${AppConstants.dailyLoginReward}) or by watching Rewarded Ads (+${AppConstants.watchAdReward}).`}
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setShortfallInfo(null)}
                className="font-display rounded-xl px-3.5 py-2 text-[13px] font-semibold text-[#6b7a90]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShortfallInfo(null);
                  await watchAdForCoins();
                }}
                className="font-display rounded-[10px] border border-[#38bdf8] px-3.5 py-2 text-[12.5px] font-bold text-[#38bdf8]"
              >
                Watch Ad +{AppConstants.watchAdReward}
              </button>
              <Link
                href="/wallet"
                className="gold-gradient-bg font-display rounded-[10px] px-4 py-2 text-[12.5px] font-extrabold text-[#070a10]"
              >
                Open Wallet
              </Link>
            </div>
          </div>
        </div>
      )}
    </AppFrame>
  );
}

function SectionCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="luxury-card-gold space-y-4 rounded-[18px] p-4.5">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="font-display text-[12px] font-extrabold tracking-[0.8px] text-[#f7e6c4]">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

function TimerChip({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`font-display inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-2 text-[12px] transition ${
        active
          ? 'border-[#dfb76c] bg-[#dfb76c]/15 font-bold text-white'
          : 'border-[#161e2e] bg-[#111726] font-semibold text-[#c0cad8] hover:border-[#dfb76c]/40'
      }`}
    >
      <span className={active ? 'text-[#f7e6c4]' : 'text-[#6b7a90]'}>{icon}</span>
      {label}
    </button>
  );
}
