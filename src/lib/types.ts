import { Timestamp } from 'firebase/firestore';
import { AppConstants } from './constants';

export type RoomStatus = 'waiting' | 'started' | 'completed' | 'closed';
export type ClaimStatus = 'pending' | 'approved' | 'rejected';

export interface Player {
  uid: string;
  name: string;
  joinedAt: Date;
}

export interface TournamentRoom {
  id: string;
  name: string;
  game: string;
  roomId: string;
  roomPassword: string;
  maxPlayers: number;
  prizePool?: string | null;
  rules?: string | null;
  startTime: Date;
  createdAt: Date;
  hostId: string;
  players: Player[];
  status: RoomStatus;
  credentialsVisibleAt?: Date | null;
  completedAt?: Date | null;
  entryCoinCost?: number | null;
  hostCoinCost?: number | null;
}

export interface UserWallet {
  uid: string;
  displayName: string;
  email: string;
  coins: number;
  totalEarned: number;
  totalSpent: number;
  lastDailyClaimDay?: string | null;
  dailyLoginStreak: number;
  adWatchDay?: string | null;
  adWatchCountToday: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CoinTransaction {
  id: string;
  type:
    | 'signup_bonus'
    | 'daily_login'
    | 'watch_ad'
    | 'host_tournament'
    | 'join_tournament'
    | string;
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: Date;
}

export interface WinnerClaim {
  id: string;
  roomId: string;
  playerUid: string;
  playerName: string;
  phoneNumber: string;
  paymentMethod: string;
  screenshotUrl: string;
  note?: string | null;
  status: ClaimStatus;
  submittedAt: Date;
  reviewedAt?: Date | null;
  hostComment?: string | null;
}

// --- Parsing helpers ---

export function parseDate(val: unknown): Date {
  if (val instanceof Timestamp) return val.toDate();
  if (
    typeof val === 'object' &&
    val !== null &&
    'toDate' in val &&
    typeof (val as { toDate: unknown }).toDate === 'function'
  ) {
    return (val as { toDate: () => Date }).toDate();
  }
  if (val instanceof Date) return val;
  if (typeof val === 'string') {
    const parsed = new Date(val);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }
  if (typeof val === 'number') return new Date(val);
  return new Date();
}

export function parseIntSafe(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) return Math.trunc(val);
  if (typeof val === 'string') {
    const n = Number.parseInt(val, 10);
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
}

export function formatDayKey(dt: Date): string {
  const y = String(dt.getFullYear()).padStart(4, '0');
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// --- Domain helpers (matching Dart model getters) ---

export function getEffectiveEntryCost(room: TournamentRoom): number {
  return room.entryCoinCost ?? AppConstants.joinTournamentCost;
}

export function roomHasCredentials(room: TournamentRoom): boolean {
  return room.roomId.trim().length > 0 || room.roomPassword.trim().length > 0;
}

export function areCredentialsRevealed(room: TournamentRoom, now = new Date()): boolean {
  if (!room.credentialsVisibleAt) return true;
  return now.getTime() >= room.credentialsVisibleAt.getTime();
}

export function getClaimDeadline(room: TournamentRoom): Date | null {
  if (!room.completedAt) return null;
  return new Date(
    room.completedAt.getTime() + AppConstants.winnerClaimWindowHours * 60 * 60 * 1000
  );
}

export function isClaimWindowExpired(room: TournamentRoom, now = new Date()): boolean {
  if (room.status !== 'completed') return false;
  const deadline = getClaimDeadline(room);
  if (!deadline) return false;
  return now.getTime() >= deadline.getTime();
}

export function nextStreakFor(wallet: UserWallet, now: Date): number {
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayKey = formatDayKey(yesterday);
  if (wallet.lastDailyClaimDay === yesterdayKey) {
    return wallet.dailyLoginStreak + 1;
  }
  return 1;
}

export function canClaimDailyReward(wallet: UserWallet, now = new Date()): boolean {
  return wallet.lastDailyClaimDay !== formatDayKey(now);
}

export function isReturningDay(wallet: UserWallet, now = new Date()): boolean {
  return formatDayKey(wallet.createdAt) !== formatDayKey(now);
}

export function adsWatchedTodayFor(wallet: UserWallet, now = new Date()): number {
  return wallet.adWatchDay === formatDayKey(now) ? wallet.adWatchCountToday : 0;
}

export function remainingAdsToday(wallet: UserWallet, now = new Date()): number {
  const used = adsWatchedTodayFor(wallet, now);
  return Math.max(0, AppConstants.maxDailyAdWatches - used);
}

export function canWatchAdToday(wallet: UserWallet, now = new Date()): boolean {
  return remainingAdsToday(wallet, now) > 0;
}
