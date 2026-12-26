'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Coins,
  Gift,
  Loader2,
  PlayCircle,
  PlusCircle,
  Trash2,
  Trophy,
} from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { auth } from '@/lib/firebase';
import { subscribeTransactions } from '@/lib/coinService';
import { formatTxDate } from '@/lib/format';
import {
  adsWatchedTodayFor,
  canClaimDailyReward,
  remainingAdsToday,
  type CoinTransaction,
} from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import AppFrame from '@/components/AppFrame';
import DeleteAccountModal from '@/components/DeleteAccountModal';

export default function WalletPage() {
  const router = useRouter();
  const {
    user,
    authLoading,
    isGuest,
    wallet,
    claimDailyBonus,
    watchAdForCoins,
    claimingDaily,
    watchingAd,
  } = useAuth();

  const [txs, setTxs] = useState<CoinTransaction[]>([]);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (!user || user.isAnonymous) return;
    const uid = user.uid;
    const unsub = subscribeTransactions(uid, (list) => {
      setTxs(list);
      setLoadedUid(uid);
    });
    return () => unsub();
  }, [user]);

  const txLoading = Boolean(user && !user.isAnonymous && loadedUid !== user.uid);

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
          <Coins className="h-13 w-13 text-[#dfb76c]" />
          <h1 className="font-display mt-4 text-[19px] font-extrabold text-[#f9fafb]">
            Sign In for Coins &amp; Rewards
          </h1>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[#c0cad8]">
            Create a free account to get {AppConstants.signupBonusCoins} Welcome
            Coins, claim daily login points, watch rewarded ads, and host
            tournaments.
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
            Back to Home
          </Link>
        </div>
      </AppFrame>
    );
  }

  const coins = wallet?.coins ?? 0;
  const canClaimDaily = wallet ? canClaimDailyReward(wallet) : false;
  const adsRemaining = wallet ? remainingAdsToday(wallet) : 0;
  const adsUsed = wallet ? adsWatchedTodayFor(wallet) : 0;
  const streak = wallet?.dailyLoginStreak ?? 0;
  const canHost = coins >= AppConstants.hostTournamentCost;

  return (
    <AppFrame>
      <div className="animate-fade-in min-h-screen pb-10">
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
              Coins &amp; Rewards
            </h1>
            <p className="text-[12px] text-[#7a5f26]">
              Earn coins &amp; launch official tournaments
            </p>
          </div>
        </header>

        {/* Hero Balance Card */}
        <section className="px-4 pt-1 pb-4">
          <div className="luxury-wallet-hero rounded-[22px] p-5.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display rounded-lg border border-[#dfb76c]/35 bg-[#dfb76c]/14 px-2.5 py-1 text-[10px] font-extrabold tracking-[1px] text-[#f7e6c4]">
                KHELA COIN WALLET
              </span>
              <span className="font-display text-[11px] font-bold text-[#7a5f26]">
                Host / Entry: {AppConstants.hostTournamentCost} Coins
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3.5">
              <div className="gold-icon-gradient flex h-12 w-12 items-center justify-center rounded-full text-[#070a10]">
                <Coins className="h-7 w-7" />
              </div>
              <div>
                <div className="font-display text-[32px] leading-none font-black text-white">
                  {wallet ? coins : '--'}
                </div>
                <div className="mt-1 text-[12px] text-[#c0cad8]">
                  Available Coins
                </div>
              </div>
            </div>

            <div className="mt-4.5 flex items-center justify-around rounded-[14px] border border-[#1a2336] bg-[#0a0e17] px-3.5 py-2.5">
              <MiniStat
                label="Earned"
                value={`+${wallet?.totalEarned ?? 0}`}
                color="text-[#10b981]"
              />
              <div className="h-6 w-px bg-[#161e2e]" />
              <MiniStat
                label="Spent"
                value={`${wallet?.totalSpent ?? 0}`}
                color="text-[#f7e6c4]"
              />
              <div className="h-6 w-px bg-[#161e2e]" />
              <MiniStat
                label="Streak"
                value={`${streak}d`}
                color="text-[#38bdf8]"
              />
            </div>

            <Link
              href="/host"
              className={`font-display mt-4 flex h-[46px] w-full items-center justify-center gap-2 rounded-xl text-[13px] font-extrabold transition ${
                canHost
                  ? 'gold-gradient-bg text-[#070a10] hover:brightness-105'
                  : 'border border-[#1a2336] bg-[#111726] text-[#c0cad8] hover:border-[#dfb76c]/35'
              }`}
            >
              <PlusCircle className="h-4.5 w-4.5" />
              {canHost
                ? `Host Tournament (${AppConstants.hostTournamentCost} Coins)`
                : `Need ${AppConstants.hostTournamentCost - coins} More Coins to Host`}
            </Link>
          </div>
        </section>

        {/* Earn More Coins */}
        <section className="px-4">
          <h2 className="font-display mb-2.5 text-[12px] font-extrabold tracking-[0.9px] text-[#f7e6c4]">
            EARN MORE COINS
          </h2>

          <div className="space-y-3">
            <EarnActionCard
              icon={<Calendar className="h-5 w-5" />}
              accent="gold"
              title="Daily Login Bonus"
              subtitle={
                canClaimDaily
                  ? `Claim +${AppConstants.dailyLoginReward} Coins for logging in today`
                  : `Already claimed today • Current streak: ${streak} day${streak === 1 ? '' : 's'}`
              }
              reward={`+${AppConstants.dailyLoginReward}`}
              buttonLabel={canClaimDaily ? 'Claim Now' : 'Claimed'}
              enabled={Boolean(wallet) && canClaimDaily && !claimingDaily}
              loading={claimingDaily}
              onClick={claimDailyBonus}
            />

            <EarnActionCard
              icon={<PlayCircle className="h-5 w-5" />}
              accent="sapphire"
              title="Watch Rewarded Ad"
              subtitle={
                adsRemaining > 0
                  ? `Earn +${AppConstants.watchAdReward} Coins per full ad (${adsUsed}/${AppConstants.maxDailyAdWatches} watched today)`
                  : `Daily limit reached (${AppConstants.maxDailyAdWatches}/${AppConstants.maxDailyAdWatches}). Resets tomorrow!`
              }
              reward={`+${AppConstants.watchAdReward}`}
              buttonLabel={adsRemaining > 0 ? 'Watch Ad' : 'Limit Reached'}
              enabled={Boolean(wallet) && adsRemaining > 0 && !watchingAd}
              loading={watchingAd}
              onClick={watchAdForCoins}
            />
          </div>
        </section>

        {/* Coin Activity */}
        <section className="px-4 pt-6">
          <h2 className="font-display mb-2.5 text-[12px] font-extrabold tracking-[0.9px] text-[#c0cad8]">
            COIN ACTIVITY
          </h2>

          {txLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-[#dfb76c]" />
            </div>
          ) : txs.length === 0 ? (
            <div className="luxury-card rounded-2xl p-5 text-center text-[13px] text-[#6b7a90]">
              No coin transactions yet.
            </div>
          ) : (
            <div className="space-y-2">
              {txs.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </div>
          )}
        </section>

        {/* Delete Account Danger Card */}
        <section className="px-4 pt-5">
          <div className="flex items-center gap-3 rounded-2xl border border-[#ef4444]/30 bg-[#0a0f18] p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#ef4444]/14 text-[#ef4444]">
              <Trash2 className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-display text-[13.5px] font-bold text-[#f9fafb]">
                Delete Account
              </div>
              <div className="text-[11.5px] text-[#6b7a90]">
                Permanently delete your account &amp; coin wallet
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="font-display shrink-0 rounded-[10px] border border-[#ef4444] px-3.5 py-2 text-[12px] font-extrabold text-[#ef4444] transition hover:bg-[#ef4444]/12"
            >
              Delete
            </button>
          </div>
          <div className="mt-2.5 text-center">
            <Link
              href="/delete-account"
              className="text-[11.5px] text-[#6b7a90] hover:text-[#f7e6c4] hover:underline"
            >
              Learn more about data retention &amp; account deletion →
            </Link>
          </div>
        </section>
      </div>

      <DeleteAccountModal
        user={user}
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => router.replace('/')}
      />
    </AppFrame>
  );
}

function MiniStat({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="text-center">
      <div className={`font-display text-[14px] font-extrabold ${color}`}>
        {value}
      </div>
      <div className="mt-0.5 text-[10.5px] text-[#6b7a90]">{label}</div>
    </div>
  );
}

function EarnActionCard({
  icon,
  accent,
  title,
  subtitle,
  reward,
  buttonLabel,
  enabled,
  loading,
  onClick,
}: {
  icon: React.ReactNode;
  accent: 'gold' | 'sapphire';
  title: string;
  subtitle: string;
  reward: string;
  buttonLabel: string;
  enabled: boolean;
  loading: boolean;
  onClick: () => void;
}) {
  const accentText = accent === 'gold' ? 'text-[#dfb76c]' : 'text-[#38bdf8]';
  const accentBg = accent === 'gold' ? 'bg-[#dfb76c]/14 border-[#dfb76c]/35' : 'bg-[#38bdf8]/14 border-[#38bdf8]/35';
  const cardBorder = enabled
    ? accent === 'gold'
      ? 'border-[#dfb76c]/45'
      : 'border-[#38bdf8]/45'
    : 'border-[#1a2336]';
  const btnClass = enabled
    ? accent === 'gold'
      ? 'bg-[#dfb76c] text-[#070a10] hover:brightness-105'
      : 'bg-[#38bdf8] text-[#070a10] hover:brightness-105'
    : 'cursor-not-allowed bg-[#111726] text-[#6b7a90]';

  return (
    <div
      className={`luxury-card flex items-center gap-3.5 rounded-[18px] p-4 ${cardBorder}`}
    >
      <div
        className={`flex h-11.5 w-11.5 shrink-0 items-center justify-center rounded-[14px] border ${accentBg} ${accentText}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-display text-[14px] font-bold text-[#f9fafb]">
            {title}
          </span>
          <span className="font-display rounded-md bg-[#dfb76c]/15 px-1.5 py-0.5 text-[10px] font-extrabold text-[#f7e6c4]">
            {reward} Coins
          </span>
        </div>
        <p className="mt-1 text-[11.5px] leading-snug text-[#c0cad8]">
          {subtitle}
        </p>
      </div>
      <button
        type="button"
        disabled={!enabled}
        onClick={onClick}
        className={`font-display flex h-9.5 min-w-[92px] shrink-0 items-center justify-center rounded-[10px] px-3 text-[11.5px] font-extrabold transition ${btnClass}`}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : buttonLabel}
      </button>
    </div>
  );
}

function TransactionRow({ tx }: { tx: CoinTransaction }) {
  const isCredit = tx.amount >= 0;
  const color = isCredit ? 'text-[#10b981]' : 'text-[#ef4444]';
  const bg = isCredit ? 'bg-[#10b981]/12' : 'bg-[#ef4444]/12';

  const Icon =
    tx.type === 'signup_bonus'
      ? Gift
      : tx.type === 'daily_login'
        ? Calendar
        : tx.type === 'watch_ad'
          ? PlayCircle
          : tx.type === 'host_tournament'
            ? Trophy
            : Coins;

  return (
    <div className="flex items-center gap-3 rounded-[14px] border border-[#1a2336] bg-[#0a0f18] px-3.5 py-3">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${bg} ${color}`}
      >
        <Icon className="h-4.5 w-4.5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-display truncate text-[13px] font-bold text-[#f9fafb]">
          {tx.description || tx.type}
        </div>
        <div className="text-[11px] text-[#6b7a90]">
          {formatTxDate(tx.createdAt)}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div className={`font-display text-[14px] font-extrabold ${color}`}>
          {isCredit ? '+' : ''}
          {tx.amount}
        </div>
        <div className="text-[10.5px] text-[#6b7a90]">
          Bal: {tx.balanceAfter}
        </div>
      </div>
    </div>
  );
}
