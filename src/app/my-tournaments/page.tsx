'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  KeyRound,
  Loader2,
  Lock,
  Plus,
  Timer,
  Trophy,
  Users,
} from 'lucide-react';
import { formatDateTimeFull, formatTimeOnly } from '@/lib/format';
import { subscribeAllHostRooms } from '@/lib/roomService';
import { roomHasCredentials, type TournamentRoom } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import AppFrame from '@/components/AppFrame';
import GameIcon from '@/components/GameIcon';
import CoinBalancePill from '@/components/CoinBalancePill';

type TabKey = 'All' | 'Active' | 'Completed' | 'Closed';

export default function MyTournamentsPage() {
  const { user, authLoading, isGuest, wallet } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('All');
  const [rooms, setRooms] = useState<TournamentRoom[]>([]);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user || user.isAnonymous) return;
    const uid = user.uid;
    const unsub = subscribeAllHostRooms(
      uid,
      (list) => {
        setRooms(list);
        setLoadedUid(uid);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoadedUid(uid);
      }
    );
    return () => unsub();
  }, [user]);

  const loading = Boolean(user && !user.isAnonymous && loadedUid !== user.uid);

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
          <Lock className="h-12 w-12 text-[#dfb76c]" />
          <h1 className="font-display mt-4 text-[20px] font-bold text-[#f9fafb]">
            Account Required
          </h1>
          <p className="mt-2 max-w-sm text-[13px] text-[#c0cad8]">
            Please sign in with an email account to view and manage your
            tournaments.
          </p>
          <Link
            href="/"
            className="gold-gradient-bg font-display mt-6 rounded-[14px] px-6 py-3 text-[14px] font-extrabold text-[#070a10]"
          >
            Back to Home
          </Link>
        </div>
      </AppFrame>
    );
  }

  const filtered = rooms.filter((r) => {
    if (activeTab === 'Active')
      return r.status === 'waiting' || r.status === 'started';
    if (activeTab === 'Completed') return r.status === 'completed';
    if (activeTab === 'Closed') return r.status === 'closed';
    return true;
  });

  const initial = (
    user.displayName?.trim()?.[0] ||
    user.email?.[0] ||
    'H'
  ).toUpperCase();

  return (
    <AppFrame>
      <div className="animate-fade-in min-h-screen pb-10">
        {/* Header */}
        <header className="flex items-center gap-2.5 px-4 py-3">
          <Link
            href="/"
            className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl border border-[#1a2336] bg-[#0a0f18] text-[#f9fafb] hover:border-[#dfb76c]/40"
            aria-label="Back to Home"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[18px] font-extrabold tracking-[-0.3px] text-[#f9fafb]">
              My Tournaments
            </h1>
            <p className="truncate text-[12px] text-[#6b7a90]">
              Manage your hosted rooms &amp; credentials
            </p>
          </div>
          <CoinBalancePill wallet={wallet} />
          <Link
            href="/host"
            className="gold-gradient-bg flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[#070a10] hover:brightness-105"
            title="Host Tournament"
          >
            <Plus className="h-5 w-5 stroke-[2.5]" />
          </Link>
        </header>

        {/* Host Profile Card */}
        <section className="px-4 pb-3">
          <div className="luxury-card-gold flex items-center gap-3 rounded-2xl px-4 py-3">
            <div className="gold-icon-gradient font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[16px] font-bold text-[#070a10]">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display truncate text-[14px] font-bold text-[#f9fafb]">
                {user.displayName?.trim() || 'Tournament Host'}
              </div>
              <div className="truncate text-[11px] text-[#6b7a90]">
                {user.email || 'Verified Account'}
              </div>
            </div>
            <span className="font-display rounded-md bg-[#10b981]/15 px-2 py-0.5 text-[10px] font-extrabold tracking-[0.5px] text-[#10b981]">
              HOST
            </span>
          </div>
        </section>

        {/* Filter Tabs */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3">
          {(['All', 'Active', 'Completed', 'Closed'] as TabKey[]).map((tab) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`font-display shrink-0 rounded-[10px] border px-3.5 py-1.5 text-[12px] font-bold transition ${
                  selected
                    ? 'border-[#dfb76c] bg-[#dfb76c] text-[#070a10]'
                    : 'border-[#1a2336] bg-[#0a0f18] text-[#c0cad8] hover:border-[#dfb76c]/40'
                }`}
              >
                {tab === 'All' ? 'All Rooms' : tab}
              </button>
            );
          })}
        </div>

        {/* Rooms list */}
        <div className="px-4">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-7 w-7 animate-spin text-[#dfb76c]" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-[#ef4444]/40 bg-[#ef4444]/10 p-5 text-center text-[13px] text-[#ef4444]">
              Error loading rooms: {error}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-20 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#dfb76c]/10 text-[#f7e6c4]">
                <Trophy className="h-10 w-10" />
              </span>
              <h2 className="font-display mt-4 text-[18px] font-bold text-[#f9fafb]">
                {activeTab === 'All'
                  ? 'No Tournaments Hosted Yet'
                  : `No ${activeTab} Tournaments`}
              </h2>
              <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-[#c0cad8]">
                {activeTab === 'All'
                  ? 'Create your first gaming match room and invite players with automated passwords.'
                  : `You have no ${activeTab} tournaments in your list.`}
              </p>
              <Link
                href="/host"
                className="gold-gradient-bg font-display mt-5 inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-[13px] font-extrabold text-[#070a10]"
              >
                <Plus className="h-4 w-4" />
                Host Tournament
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((room) => (
                <HostRoomCard key={room.id} room={room} nowMs={nowMs} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppFrame>
  );
}

function HostRoomCard({ room, nowMs }: { room: TournamentRoom; nowMs: number }) {
  const isClosed = room.status === 'closed';
  const isCompleted = room.status === 'completed';
  const isStarted = room.status === 'started';
  const hasCreds = roomHasCredentials(room);
  const lockedFuture =
    room.credentialsVisibleAt &&
    room.credentialsVisibleAt.getTime() > nowMs;

  const statusTone = isClosed
    ? 'text-[#ef4444] bg-[#ef4444]/15'
    : isCompleted
      ? 'text-[#dfb76c] bg-[#dfb76c]/15'
      : isStarted
        ? 'text-[#10b981] bg-[#10b981]/15'
        : 'text-[#f7e6c4] bg-[#dfb76c]/15';

  const statusDot = isClosed
    ? 'bg-[#ef4444]'
    : isCompleted
      ? 'bg-[#dfb76c]'
      : isStarted
        ? 'bg-[#10b981]'
        : 'bg-[#f7e6c4]';

  const statusLabel = isClosed
    ? 'CLOSED'
    : isCompleted
      ? 'COMPLETED'
      : isStarted
        ? 'LIVE NOW'
        : 'WAITING';

  return (
    <Link
      href={`/rooms/${room.id}?host=1`}
      className={`block rounded-[18px] p-4 transition hover:brightness-110 ${
        !isClosed ? 'luxury-card-gold' : 'luxury-card border-[#ef4444]/40'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-lg bg-[#111726] px-2 py-1">
          <GameIcon game={room.game} size={22} radius={5} showBorder={false} />
          <span className="font-display text-[11px] font-semibold text-[#c0cad8]">
            {room.game}
          </span>
        </div>
        <span
          className={`font-display inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-extrabold tracking-[0.5px] ${statusTone}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />
          {statusLabel}
        </span>
      </div>

      <h2
        className={`font-display mt-2.5 truncate text-[16px] font-bold ${
          isClosed ? 'text-[#6b7a90]' : 'text-[#f9fafb]'
        }`}
      >
        {room.name}
      </h2>

      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#c0cad8]">
        <Clock className="h-3.5 w-3.5 text-[#6b7a90]" />
        {formatDateTimeFull(room.startTime)}
      </div>

      <div className="my-3 h-px bg-[#161e2e]" />

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-display inline-flex items-center gap-1 rounded-md bg-[#dfb76c]/10 px-2 py-0.5 text-[11px] font-bold text-[#f7e6c4]">
          <Users className="h-3 w-3" />
          {room.players.length}/{room.maxPlayers} players
        </span>

        {!hasCreds ? (
          <span className="font-display inline-flex items-center gap-1 rounded-md bg-[#dfb76c]/12 px-2 py-0.5 text-[11px] font-bold text-[#dfb76c]">
            <KeyRound className="h-3 w-3" />
            ID/Pass Pending
          </span>
        ) : lockedFuture ? (
          <span className="font-display inline-flex items-center gap-1 rounded-md bg-[#dfb76c]/12 px-2 py-0.5 text-[11px] font-bold text-[#dfb76c]">
            <Timer className="h-3 w-3" />
            Unlocks {formatTimeOnly(room.credentialsVisibleAt!)}
          </span>
        ) : (
          <span className="font-display inline-flex items-center gap-1 rounded-md bg-[#10b981]/12 px-2 py-0.5 text-[11px] font-bold text-[#10b981]">
            <KeyRound className="h-3 w-3" />
            ID/Pass Ready
          </span>
        )}

        <span
          className={`font-display ml-auto inline-flex items-center gap-1 text-[12px] font-bold ${
            isCompleted
              ? 'text-[#f7e6c4]'
              : !isClosed
                ? 'text-[#dfb76c]'
                : 'text-[#6b7a90]'
          }`}
        >
          {isCompleted ? 'Claims & Payout' : !isClosed ? 'Manage' : 'View'}
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
