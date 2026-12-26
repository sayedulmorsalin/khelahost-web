'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Coins,
  Gamepad2,
  LayoutGrid,
  Loader2,
  Search,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { formatDateTimeFull } from '@/lib/format';
import { subscribePublicRooms } from '@/lib/roomService';
import { getEffectiveEntryCost, type TournamentRoom } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import AppFrame from '@/components/AppFrame';
import GameIcon from '@/components/GameIcon';
import CoinBalancePill from '@/components/CoinBalancePill';

function JoinContent() {
  const searchParams = useSearchParams();
  const initialGame = searchParams.get('game');
  const { user, isSignedIn, wallet } = useAuth();

  const [selectedFilter, setSelectedFilter] = useState(
    initialGame && AppConstants.games.includes(initialGame as never)
      ? initialGame
      : 'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [rooms, setRooms] = useState<TournamentRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribePublicRooms(
      (list) => {
        setRooms(list);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const categories = ['All', ...AppConstants.games];
  const q = searchQuery.trim().toLowerCase();
  const filteredRooms = rooms.filter((room) => {
    const matchCat = selectedFilter === 'All' || room.game === selectedFilter;
    const matchSearch =
      !q ||
      room.name.toLowerCase().includes(q) ||
      room.game.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <AppFrame>
      <div className="animate-fade-in min-h-screen pb-10">
        {/* Header */}
        <header className="flex items-center gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl border border-[#1a2336] bg-[#0a0f18] text-[#f9fafb] transition hover:border-[#dfb76c]/40"
            aria-label="Back to Home"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[18px] font-extrabold tracking-[-0.3px] text-[#f9fafb]">
              Public Tournaments
            </h1>
            <p className="text-[12px] text-[#6b7a90]">
              Unlock any arena for {AppConstants.joinTournamentCost} Coins
            </p>
          </div>
          {isSignedIn && <CoinBalancePill wallet={wallet} />}
        </header>

        {/* Search */}
        <div className="px-4 pt-1">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#6b7a90]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tournament name or game..."
              className="luxury-input py-3 pl-10 pr-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6b7a90] hover:text-[#f9fafb]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Chips */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
          {categories.map((cat) => {
            const selected = selectedFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedFilter(cat)}
                className={`font-display inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-bold transition ${
                  selected
                    ? 'border-[#dfb76c] bg-[#dfb76c] text-[#070a10]'
                    : 'border-[rgba(223,183,108,0.22)] bg-[#0a0f18] text-[#f9fafb] hover:border-[#dfb76c]/50'
                }`}
              >
                {cat === 'All' ? (
                  <>
                    <LayoutGrid
                      className={`h-3.5 w-3.5 ${
                        selected ? 'text-[#070a10]' : 'text-[#f7e6c4]'
                      }`}
                    />
                    All Games
                  </>
                ) : (
                  <>
                    <GameIcon game={cat} size={18} radius={4} showBorder={false} />
                    {cat}
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Tournament List */}
        <div className="px-4 pt-1">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-7 w-7 animate-spin text-[#dfb76c]" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-[#ef4444]/40 bg-[#ef4444]/10 p-5 text-center text-[13px] text-[#ef4444]">
              Error loading tournaments: {error}
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-20 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#dfb76c]/10 text-[#f7e6c4]">
                <Gamepad2 className="h-10 w-10" />
              </span>
              <h2 className="font-display mt-4 text-[18px] font-bold text-[#f9fafb]">
                No Tournaments Found
              </h2>
              <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-[#c0cad8]">
                {searchQuery || selectedFilter !== 'All'
                  ? 'No matching tournaments for your search or filter.'
                  : 'There are no active public tournaments right now. Be the first to host one!'}
              </p>
              {(searchQuery || selectedFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFilter('All');
                    setSearchQuery('');
                  }}
                  className="font-display mt-4 rounded-xl border border-[rgba(223,183,108,0.3)] px-5 py-2.5 text-[13px] font-bold text-[#f7e6c4] hover:bg-[#111726]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredRooms.map((room) => (
                <TournamentListCard
                  key={room.id}
                  room={room}
                  uid={user?.uid ?? ''}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppFrame>
  );
}

function TournamentListCard({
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

  const statusTone = isCompleted
    ? 'bg-[#dfb76c]/15 text-[#f7e6c4]'
    : isStarted
      ? 'bg-[#10b981]/15 text-[#10b981]'
      : isFull
        ? 'bg-[#ef4444]/15 text-[#ef4444]'
        : 'bg-[#dfb76c]/15 text-[#f7e6c4]';

  return (
    <Link
      href={`/rooms/${room.id}`}
      className={`block rounded-[18px] p-4.5 transition hover:brightness-110 ${
        isCompleted || isStarted ? 'luxury-card-gold' : 'luxury-card border-[rgba(223,183,108,0.24)]'
      }`}
    >
      {/* Top row */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-lg border border-[#161e2e] bg-[#111726] px-2.5 py-1.5">
          <GameIcon game={room.game} size={22} radius={5} showBorder={false} />
          <span className="font-display text-[12px] font-semibold text-[#f9fafb]">
            {room.game}
          </span>
        </div>

        <span
          className={`font-display inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-extrabold tracking-[0.5px] ${statusTone}`}
        >
          {isCompleted && <Trophy className="h-3 w-3 text-[#dfb76c]" />}
          {isStarted && (
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
          )}
          {isCompleted
            ? 'FINISHED'
            : isStarted
              ? 'LIVE NOW'
              : isFull
                ? 'FULL'
                : 'REGISTERING'}
        </span>
      </div>

      {/* Title & time */}
      <h2 className="font-display mt-3 truncate text-[17px] font-bold text-[#f9fafb]">
        {room.name}
      </h2>
      <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#c0cad8]">
        <Clock className="h-3.5 w-3.5 text-[#6b7a90]" />
        {formatDateTimeFull(room.startTime)}
      </div>

      {/* Capacity bar */}
      <div className="mt-3.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#6b7a90]">Participants</span>
          <span
            className={`font-display text-[12px] font-bold ${
              isFull ? 'text-[#ef4444]' : 'text-[#f9fafb]'
            }`}
          >
            {room.players.length} / {room.maxPlayers} players
          </span>
        </div>
        <div className="mt-1.5 h-[5px] w-full overflow-hidden rounded-full bg-[#111726]">
          <div
            className={`h-full rounded-full ${
              isFull ? 'bg-[#ef4444]' : ratio > 80 ? 'bg-[#dfb76c]' : 'bg-[#dfb76c]'
            }`}
            style={{ width: `${ratio}%` }}
          />
        </div>
      </div>

      <div className="my-3 h-px bg-[#161e2e]" />

      {/* Bottom row */}
      <div className="flex flex-wrap items-center gap-2">
        {room.prizePool && (
          <span className="inline-flex max-w-[160px] items-center gap-1 rounded-md bg-[#dfb76c]/12 px-2 py-1 font-display text-[11px] font-bold text-[#dfb76c]">
            <Trophy className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{room.prizePool}</span>
          </span>
        )}

        <span
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-display text-[11px] font-bold ${
            hasAccess
              ? 'bg-[#10b981]/14 text-[#10b981]'
              : 'bg-[#dfb76c]/12 text-[#f7e6c4]'
          }`}
        >
          {hasAccess ? (
            <ShieldCheck className="h-3.5 w-3.5" />
          ) : (
            <Coins className="h-3.5 w-3.5 text-[#dfb76c]" />
          )}
          {hasAccess ? 'Unlocked' : `${entryCost} Coins`}
        </span>

        <span className="font-display ml-auto inline-flex items-center gap-1 text-[13px] font-extrabold text-[#dfb76c]">
          {hasAccess ? 'Open Room' : 'Enter Arena'}
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}

export default function JoinPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#05070b]">
          <Loader2 className="h-7 w-7 animate-spin text-[#dfb76c]" />
        </div>
      }
    >
      <JoinContent />
    </Suspense>
  );
}
