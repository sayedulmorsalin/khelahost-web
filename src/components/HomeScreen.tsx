'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Coins,
  Compass,
  Gamepad2,
  KeyRound,
  Loader2,
  Medal,
  PlayCircle,
  PlusCircle,
  Trophy,
  Users,
} from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { formatTimeDateShort } from '@/lib/format';
import { subscribePublicRooms } from '@/lib/roomService';
import {
  canClaimDailyReward,
  getEffectiveEntryCost,
  remainingAdsToday,
  type TournamentRoom,
} from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import AppFrame from '@/components/AppFrame';
import GameIcon from '@/components/GameIcon';
import CoinBalancePill from '@/components/CoinBalancePill';
import AccountMenuModal from '@/components/AccountMenuModal';
import AuthRequiredModal from '@/components/AuthRequiredModal';
import DeleteAccountModal from '@/components/DeleteAccountModal';

export default function HomeScreen() {
  const router = useRouter();
  const {
    user,
    isGuest,
    wallet,
    claimDailyBonus,
    watchAdForCoins,
    claimingDaily,
    watchingAd,
  } = useAuth();

  const [rooms, setRooms] = useState<TournamentRoom[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [authPrompt, setAuthPrompt] = useState<{
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    const unsub = subscribePublicRooms(
      (list) => {
        setRooms(list);
        setRoomsLoading(false);
      },
      () => setRoomsLoading(false)
    );
    return () => unsub();
  }, []);

  const displayName = !isGuest
    ? user?.displayName?.trim() || user?.email?.split('@')[0] || 'Host'
    : 'Guest';

  const canDaily = wallet ? canClaimDailyReward(wallet) : false;
  const adsLeft = wallet ? remainingAdsToday(wallet) : 0;
  const streak = wallet?.dailyLoginStreak ?? 0;

  function handleHostClick() {
    if (isGuest) {
      setAuthPrompt({
        title: 'Sign In Required to Host',
        message: `To host tournaments, collect ${AppConstants.hostTournamentCost} Coin fees, and manage room credentials, please sign in or create an account.\n\nNew accounts get +${AppConstants.signupBonusCoins} Welcome Coins!`,
      });
    } else {
      router.push('/host');
    }
  }

  function showGuestBenefits() {
    setAuthPrompt({
      title: 'Sign In to Unlock Full Access',
      message: `Hosting and joining tournaments require a signed-in account (${AppConstants.hostTournamentCost} Coins each).\n\nCreate a free account to receive +${AppConstants.signupBonusCoins} Welcome Coins!`,
    });
  }

  return (
    <AppFrame>
      <div className="animate-fade-in pb-7">
        {/* Top App Bar */}
        <header className="flex items-center gap-2 px-4 py-3">
          <div className="h-[38px] w-[38px] shrink-0 overflow-hidden rounded-xl border border-[#dfb76c]/40 p-[2px]">
            <img
              src="/assets/icon/app_icon.png"
              alt="KhelaHost"
              className="h-full w-full rounded-[9px] object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-display text-[17px] leading-tight font-extrabold tracking-[0.5px] text-white">
              KHELA<span className="text-[#dfb76c]">HOST</span>
            </div>
            <div className="flex items-center gap-1 text-[#7a5f26]">
              <Award className="h-2.5 w-2.5 shrink-0 text-[#dfb76c]" />
              <span className="font-display truncate text-[9px] font-bold tracking-[0.9px]">
                VIP TOURNAMENT CLUB
              </span>
            </div>
          </div>

          {!isGuest ? (
            <CoinBalancePill wallet={wallet} />
          ) : (
            <button
              type="button"
              onClick={showGuestBenefits}
              className="font-display shrink-0 rounded-[14px] border border-[#dfb76c]/40 bg-[#dfb76c]/14 px-2.5 py-1.5 text-[11px] font-extrabold text-[#f7e6c4] transition hover:bg-[#dfb76c]/22"
            >
              +{AppConstants.signupBonusCoins} Coins
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl border bg-[#0a0f18] px-2.5 py-1.5 transition hover:bg-[#111726] ${
              isGuest ? 'border-[#1a2336]' : 'border-[#dfb76c]/35'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isGuest ? 'bg-[#dfb76c]' : 'bg-[#10b981]'
              }`}
            />
            <span
              className={`font-display max-w-[78px] truncate text-[12px] font-bold ${
                isGuest ? 'text-[#f9fafb]' : 'text-[#f7e6c4]'
              }`}
            >
              {displayName}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 ${
                isGuest ? 'text-[#6b7a90]' : 'text-[#dfb76c]'
              }`}
            />
          </button>
        </header>

        {/* Luxury Executive VIP Arena Card */}
        <section className="px-5 pt-1.5 pb-4.5">
          <div className="luxury-hero rounded-[22px] p-5.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfb76c]/45 bg-[#dfb76c]/16 px-2.5 py-1">
                <Award className="h-3.5 w-3.5 text-[#dfb76c]" />
                <span className="font-display text-[10px] font-extrabold tracking-[1px] text-[#f7e6c4]">
                  VIP ARENA PASS
                </span>
              </div>
              <span className="font-display text-[9.5px] font-bold tracking-[1.2px] text-[#7a5f26]">
                OFFICIAL ESPORTS
              </span>
            </div>

            <h1 className="font-display mt-3.5 text-[22px] font-extrabold tracking-[-0.4px] text-white">
              Executive Tournament Lounge
            </h1>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#c0cad8]">
              Host exclusive tournament lobbies with automated room keys,
              verified host credentials, and real-time live participant
              tracking.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(223,183,108,0.22)] bg-[#0f1524] px-2.5 py-1.5 font-display text-[11px] font-bold text-[#f7e6c4]">
                <KeyRound className="h-3 w-3 text-[#dfb76c]" />
                Automated Key Reveal
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(223,183,108,0.22)] bg-[#0f1524] px-2.5 py-1.5 font-display text-[11px] font-bold text-[#f7e6c4]">
                <Gamepad2 className="h-3 w-3 text-[#dfb76c]" />
                8 Official Titles
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(223,183,108,0.22)] bg-[#0f1524] px-2.5 py-1.5 font-display text-[11px] font-bold text-[#f7e6c4]">
                <Medal className="h-3 w-3 text-[#dfb76c]" />
                Verified VIP Hosts
              </span>
            </div>
          </div>
        </section>

        {/* Quick Actions: Host & Explore */}
        <section className="grid grid-cols-2 gap-3 px-5">
          <button
            type="button"
            onClick={handleHostClick}
            className="gold-gradient-bg group flex h-[130px] flex-col justify-between rounded-[20px] border border-[#fff1d0] p-4 text-left shadow-[0_5px_18px_rgba(223,183,108,0.35)] transition hover:brightness-105"
          >
            <div className="flex w-full items-center justify-between">
              <span className="flex h-9.5 w-9.5 items-center justify-center rounded-[10px] border border-[#dfb76c] bg-[#0a0e18] text-[#dfb76c]">
                <PlusCircle className="h-5 w-5" />
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#dfb76c]/50 bg-[#0a0e18]/85 text-[#dfb76c] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
            <div>
              <div className="font-display text-[15px] font-extrabold tracking-[-0.2px] text-[#070a10]">
                Host Match
              </div>
              <div className="mt-0.5 truncate text-[11px] font-semibold text-[#2a2312]">
                {AppConstants.hostTournamentCost} Coins • Room &amp; timer
              </div>
            </div>
          </button>

          <Link
            href="/join"
            className="group flex h-[130px] flex-col justify-between rounded-[20px] border border-[rgba(223,183,108,0.28)] bg-gradient-to-br from-[#131b2a] to-[#070b13] p-4 text-left shadow-[0_4px_12px_rgba(0,0,0,0.25)] transition hover:border-[#dfb76c]/50"
          >
            <div className="flex w-full items-center justify-between">
              <span className="flex h-9.5 w-9.5 items-center justify-center rounded-[10px] border border-[#dfb76c]/30 bg-[#dfb76c]/15 text-[#f7e6c4]">
                <Compass className="h-5 w-5" />
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(223,183,108,0.28)] bg-[#111726] text-[#f7e6c4] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
            <div>
              <div className="font-display text-[15px] font-extrabold tracking-[-0.2px] text-white">
                Explore Rooms
              </div>
              <div className="mt-0.5 truncate text-[11px] font-medium text-[#6b7a90]">
                {isGuest
                  ? 'Browse lobbies • Sign in to join'
                  : `${AppConstants.joinTournamentCost} Coins to join & unlock`}
              </div>
            </div>
          </Link>
        </section>

        {/* Quick Coins & Rewards Bar */}
        {!isGuest && (
          <section className="px-5 pt-3.5">
            <div className="luxury-card-gold rounded-2xl p-3.5">
              <div className="flex items-center gap-2">
                <Coins className="h-4.5 w-4.5 shrink-0 text-[#dfb76c]" />
                <span className="font-display flex-1 truncate text-[13px] font-bold text-[#f9fafb]">
                  {wallet
                    ? `${wallet.coins} Coins • Host / Entry: ${AppConstants.hostTournamentCost}`
                    : 'Loading wallet...'}
                </span>
                {streak > 0 && (
                  <span className="font-display rounded-lg border border-[#38bdf8]/35 bg-[#38bdf8]/14 px-2 py-0.5 text-[10px] font-extrabold text-[#38bdf8]">
                    Day {streak}
                  </span>
                )}
                <Link
                  href="/wallet"
                  className="font-display text-[12px] font-extrabold text-[#f7e6c4] hover:underline"
                >
                  Wallet →
                </Link>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!wallet || !canDaily || claimingDaily}
                  onClick={claimDailyBonus}
                  className={`font-display flex h-9 items-center justify-center gap-1.5 rounded-[10px] border px-2.5 text-[11.5px] font-extrabold transition ${
                    wallet && canDaily
                      ? 'border-[#dfb76c]/50 bg-[#dfb76c]/16 text-[#dfb76c] hover:bg-[#dfb76c]/24'
                      : 'cursor-not-allowed border-[#1a2336] bg-[#111726]/70 text-[#6b7a90]'
                  }`}
                >
                  {claimingDaily ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : canDaily ? (
                    <Calendar className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#10b981]" />
                  )}
                  <span className="truncate">
                    {canDaily
                      ? `Daily +${AppConstants.dailyLoginReward}`
                      : 'Daily Claimed'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!wallet || adsLeft <= 0 || watchingAd}
                  onClick={watchAdForCoins}
                  className={`font-display flex h-9 items-center justify-center gap-1.5 rounded-[10px] border px-2.5 text-[11.5px] font-extrabold transition ${
                    wallet && adsLeft > 0
                      ? 'border-[#38bdf8]/50 bg-[#38bdf8]/16 text-[#38bdf8] hover:bg-[#38bdf8]/24'
                      : 'cursor-not-allowed border-[#1a2336] bg-[#111726]/70 text-[#6b7a90]'
                  }`}
                >
                  {watchingAd ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <PlayCircle className="h-3.5 w-3.5" />
                  )}
                  <span className="truncate">
                    {adsLeft > 0
                      ? `Watch Ad +${AppConstants.watchAdReward} (${adsLeft}/${AppConstants.maxDailyAdWatches})`
                      : 'Ads Done Today'}
                  </span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* My Hosted Tournaments Bar */}
        {!isGuest && (
          <section className="px-5 pt-3">
            <Link
              href="/my-tournaments"
              className="luxury-card flex items-center gap-3 rounded-[14px] px-4 py-3 transition hover:border-[#dfb76c]/35"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#dfb76c]/12 text-[#f7e6c4]">
                <Trophy className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[13px] font-bold text-[#f9fafb]">
                  My Hosted Tournaments
                </div>
                <div className="text-[11px] text-[#6b7a90]">
                  Manage passwords, players &amp; match status
                </div>
              </div>
              <ChevronRight className="h-4.5 w-4.5 text-[#6b7a90]" />
            </Link>
          </section>
        )}

        {/* Featured Titles */}
        <section className="pt-5.5">
          <div className="mb-2.5 flex items-center justify-between px-5">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#dfb76c]" />
              <h2 className="font-display text-[16px] font-extrabold tracking-[-0.2px] text-[#f9fafb]">
                Featured Titles
              </h2>
            </div>
            <Link
              href="/join"
              className="font-display text-[12px] font-bold text-[#dfb76c] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-5 pb-1">
            {AppConstants.games.map((game) => (
              <Link
                key={game}
                href={`/join?game=${encodeURIComponent(game)}`}
                className="flex w-[112px] shrink-0 flex-col items-center rounded-[18px] border border-[rgba(223,183,108,0.22)] bg-gradient-to-br from-[#111726] to-[#080c14] px-2 py-3 text-center shadow-[0_3px_10px_rgba(0,0,0,0.25)] transition hover:border-[#dfb76c]/55"
              >
                <GameIcon game={game} size={50} radius={12} />
                <span className="font-display mt-2 w-full truncate text-[11px] font-bold text-[#f9fafb]">
                  {game}
                </span>
                <span className="font-display mt-1 rounded bg-[#dfb76c]/12 px-1.5 py-0.5 text-[8px] font-extrabold tracking-[0.5px] text-[#dfb76c]">
                  PRO LEAGUE
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Active Tournaments */}
        <section className="px-5 pt-5.5">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#10b981]" />
              <h2 className="font-display text-[16px] font-bold text-[#f9fafb]">
                Active Tournaments
              </h2>
            </div>
            <Link
              href="/join"
              className="font-display text-[12px] font-semibold text-[#f7e6c4] hover:underline"
            >
              Explore
            </Link>
          </div>

          {roomsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-[#dfb76c]" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="luxury-card flex flex-col items-center rounded-2xl p-6 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dfb76c]/10 text-[#f7e6c4]">
                <Gamepad2 className="h-6 w-6" />
              </span>
              <h3 className="font-display mt-2.5 text-[14px] font-bold text-[#f9fafb]">
                No Active Tournaments
              </h3>
              <p className="mt-1 text-[12px] text-[#c0cad8]">
                Create the first match room and invite players!
              </p>
              <button
                type="button"
                onClick={handleHostClick}
                className="gold-gradient-bg font-display mt-3.5 inline-flex items-center gap-1.5 rounded-[10px] px-4 py-2 text-[12.5px] font-extrabold text-[#070a10]"
              >
                <PlusCircle className="h-4 w-4" />
                Host Tournament
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {rooms.slice(0, 5).map((room) => (
                <LiveTournamentCard
                  key={room.id}
                  room={room}
                  uid={user?.uid ?? ''}
                />
              ))}
            </div>
          )}
        </section>

        {/* Footer Statistics & Legal Links */}
        <footer className="px-5 pt-5">
          <div className="flex items-center justify-around rounded-[14px] border border-[#1a2336] bg-[#0a0f18] px-4 py-3.5">
            <StatItem icon={<Users className="h-4.5 w-4.5" />} title="50K+" subtitle="Players" />
            <div className="h-7 w-px bg-[#161e2e]" />
            <StatItem icon={<Trophy className="h-4.5 w-4.5" />} title="1K+" subtitle="Tournaments" />
            <div className="h-7 w-px bg-[#161e2e]" />
            <StatItem icon={<Gamepad2 className="h-4.5 w-4.5" />} title="8" subtitle="Games" />
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[12px]">
            <Link
              href="/privacy-policy"
              className="px-1.5 py-1 font-semibold text-[#6b7a90] transition hover:text-[#f7e6c4]"
            >
              Privacy Policy
            </Link>
            <span className="text-[#6b7a90]">•</span>
            <Link
              href="/terms-and-conditions"
              className="px-1.5 py-1 font-semibold text-[#6b7a90] transition hover:text-[#f7e6c4]"
            >
              Terms &amp; Conditions
            </Link>
            <span className="text-[#6b7a90]">•</span>
            {!isGuest ? (
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="px-1.5 py-1 font-semibold text-[#ef4444] transition hover:underline"
              >
                Delete Account
              </button>
            ) : (
              <Link
                href="/delete-account"
                className="px-1.5 py-1 font-semibold text-[#6b7a90] transition hover:text-[#ef4444]"
              >
                Delete Account
              </Link>
            )}
          </div>
        </footer>
      </div>

      {/* Modals */}
      <AccountMenuModal
        open={menuOpen}
        user={user}
        isGuest={isGuest}
        onClose={() => setMenuOpen(false)}
        onDeleteAccount={() => setDeleteOpen(true)}
      />

      {authPrompt && (
        <AuthRequiredModal
          open
          title={authPrompt.title}
          message={authPrompt.message}
          onClose={() => setAuthPrompt(null)}
        />
      )}

      {user && !isGuest && (
        <DeleteAccountModal
          user={user}
          open={deleteOpen}
          onClose={() => setDeleteOpen(false)}
        />
      )}
    </AppFrame>
  );
}

function LiveTournamentCard({
  room,
  uid,
}: {
  room: TournamentRoom;
  uid: string;
}) {
  const hasAccess =
    Boolean(uid) &&
    (room.hostId === uid || room.players.some((p) => p.uid === uid));
  const isFull = room.players.length >= room.maxPlayers;
  const isStarted = room.status === 'started';
  const isCompleted = room.status === 'completed';
  const ratio = Math.min(
    100,
    Math.max(0, (room.players.length / Math.max(1, room.maxPlayers)) * 100)
  );
  const entryCost = getEffectiveEntryCost(room);

  const badgeTone = isCompleted
    ? 'border-[#dfb76c]/35 bg-[#dfb76c]/15 text-[#f7e6c4]'
    : isStarted
      ? 'border-[#10b981]/35 bg-[#10b981]/15 text-[#10b981]'
      : isFull
        ? 'border-[#ef4444]/35 bg-[#ef4444]/15 text-[#ef4444]'
        : 'border-[#dfb76c]/35 bg-[#dfb76c]/15 text-[#f7e6c4]';

  return (
    <Link
      href={`/rooms/${room.id}`}
      className={`block rounded-[18px] p-4 transition hover:brightness-110 ${
        isCompleted || isStarted ? 'luxury-card-gold' : 'luxury-card border-[rgba(223,183,108,0.22)]'
      }`}
    >
      <div className="flex items-center gap-3">
        <GameIcon game={room.game} size={40} radius={10} />
        <div className="min-w-0 flex-1">
          <div className="font-display truncate text-[15px] font-extrabold text-[#f9fafb]">
            {room.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
            <span className="font-semibold text-[#f7e6c4]">{room.game}</span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#6b7a90]" />
            <span className="font-display text-[9.5px] font-bold tracking-[0.5px] text-[#6b7a90]">
              OFFICIAL LOBBY
            </span>
          </div>
        </div>
        <span
          className={`font-display inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-extrabold tracking-[0.5px] ${badgeTone}`}
        >
          {isCompleted && <Trophy className="h-3 w-3 text-[#dfb76c]" />}
          {isStarted && (
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
          )}
          {isCompleted ? 'FINISHED' : isStarted ? 'LIVE' : isFull ? 'FULL' : 'OPEN'}
        </span>
      </div>

      {/* Capacity progress bar */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#111726]">
        <div
          className={`h-full rounded-full ${
            isFull ? 'bg-[#ef4444]' : ratio > 80 ? 'bg-[#dfb76c]' : 'bg-[#b38838]'
          }`}
          style={{ width: `${ratio}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
        <span className="inline-flex items-center gap-1 text-[#6b7a90]">
          <Clock className="h-3.5 w-3.5" />
          {formatTimeDateShort(room.startTime)}
        </span>

        {room.prizePool && (
          <span className="inline-flex max-w-[140px] items-center gap-1 rounded border border-[#dfb76c]/30 bg-[#dfb76c]/15 px-1.5 py-0.5 font-display text-[10.5px] font-extrabold text-[#f7e6c4]">
            <Trophy className="h-3 w-3 shrink-0 text-[#dfb76c]" />
            <span className="truncate">{room.prizePool}</span>
          </span>
        )}

        <div className="ml-auto flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-display text-[10px] font-extrabold ${
              hasAccess
                ? 'bg-[#10b981]/14 text-[#10b981]'
                : 'bg-[#dfb76c]/14 text-[#f7e6c4]'
            }`}
          >
            {hasAccess ? (
              <CheckCircle2 className="h-2.5 w-2.5" />
            ) : (
              <Coins className="h-2.5 w-2.5 text-[#dfb76c]" />
            )}
            {hasAccess ? 'UNLOCKED' : `${entryCost} Coins`}
          </span>

          <span className="font-display inline-flex items-center gap-1 font-bold text-[#f9fafb]">
            <Users className="h-3.5 w-3.5 text-[#6b7a90]" />
            {room.players.length}/{room.maxPlayers}
          </span>
        </div>
      </div>
    </Link>
  );
}

function StatItem({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[#f7e6c4]">{icon}</span>
      <div>
        <div className="font-display text-[14px] font-bold leading-tight text-[#f9fafb]">
          {title}
        </div>
        <div className="text-[10px] text-[#6b7a90]">{subtitle}</div>
      </div>
    </div>
  );
}
