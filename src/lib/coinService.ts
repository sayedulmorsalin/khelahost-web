import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  writeBatch,
  type DocumentData,
  type DocumentSnapshot,
  type Transaction,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { AppConstants } from './constants';
import { db } from './firebase';
import {
  adsWatchedTodayFor,
  canClaimDailyReward,
  formatDayKey,
  isReturningDay,
  nextStreakFor,
  parseDate,
  parseIntSafe,
  type CoinTransaction,
  type UserWallet,
} from './types';

export class CoinActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CoinActionError';
  }
}

export class InsufficientCoinsError extends Error {
  available: number;
  requiredCoins: number;
  missing: number;

  constructor(available: number, requiredCoins: number) {
    super(`Insufficient coins: have ${available}, need ${requiredCoins}.`);
    this.name = 'InsufficientCoinsError';
    this.available = available;
    this.requiredCoins = requiredCoins;
    this.missing = Math.max(0, requiredCoins - available);
  }
}

export interface WalletInitResult {
  wallet: UserWallet | null;
  signupBonusGranted: boolean;
  dailyBonusGranted: boolean;
}

let pendingSignupDisplayName: string | null = null;

export function setPendingSignupDisplayName(name: string | null) {
  pendingSignupDisplayName = name;
}

export function walletDocRef(uid: string) {
  return doc(db, 'users', uid);
}

export function transactionsColRef(uid: string) {
  return collection(db, 'users', uid, 'coin_transactions');
}

export function walletFromData(
  data: DocumentData,
  docId: string
): UserWallet {
  const createdAt = parseDate(data.createdAt);
  const updatedAt = data.updatedAt ? parseDate(data.updatedAt) : createdAt;
  return {
    uid: data.uid != null ? String(data.uid) : docId,
    displayName: data.displayName != null ? String(data.displayName) : '',
    email: data.email != null ? String(data.email) : '',
    coins: parseIntSafe(data.coins, 0),
    totalEarned: parseIntSafe(data.totalEarned, 0),
    totalSpent: parseIntSafe(data.totalSpent, 0),
    lastDailyClaimDay:
      data.lastDailyClaimDay != null ? String(data.lastDailyClaimDay) : null,
    dailyLoginStreak: parseIntSafe(data.dailyLoginStreak, 0),
    adWatchDay: data.adWatchDay != null ? String(data.adWatchDay) : null,
    adWatchCountToday: parseIntSafe(data.adWatchCountToday, 0),
    createdAt,
    updatedAt,
  };
}

export function walletFromSnap(snap: DocumentSnapshot): UserWallet | null {
  try {
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data) return null;
    return walletFromData(data, snap.id);
  } catch {
    return null;
  }
}

export function transactionFromSnap(
  snap: DocumentSnapshot
): CoinTransaction | null {
  try {
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data) return null;
    return {
      id: snap.id,
      type: data.type != null ? String(data.type) : 'unknown',
      amount: parseIntSafe(data.amount, 0),
      balanceAfter: parseIntSafe(data.balanceAfter, 0),
      description: data.description != null ? String(data.description) : '',
      createdAt: parseDate(data.createdAt),
    };
  } catch {
    return null;
  }
}

export function walletToFirestoreMap(wallet: UserWallet) {
  return {
    uid: wallet.uid,
    displayName: wallet.displayName,
    email: wallet.email,
    coins: wallet.coins,
    totalEarned: wallet.totalEarned,
    totalSpent: wallet.totalSpent,
    lastDailyClaimDay: wallet.lastDailyClaimDay ?? null,
    dailyLoginStreak: wallet.dailyLoginStreak,
    adWatchDay: wallet.adWatchDay ?? null,
    adWatchCountToday: wallet.adWatchCountToday,
    createdAt: Timestamp.fromDate(wallet.createdAt),
    updatedAt: Timestamp.fromDate(wallet.updatedAt),
  };
}

export function createInitialWallet(params: {
  uid: string;
  displayName?: string;
  email?: string;
  now: Date;
}): UserWallet {
  const todayKey = formatDayKey(params.now);
  return {
    uid: params.uid,
    displayName: params.displayName ?? '',
    email: params.email ?? '',
    coins: AppConstants.signupBonusCoins,
    totalEarned: AppConstants.signupBonusCoins,
    totalSpent: 0,
    lastDailyClaimDay: null,
    dailyLoginStreak: 0,
    adWatchDay: todayKey,
    adWatchCountToday: 0,
    createdAt: params.now,
    updatedAt: params.now,
  };
}

export function subscribeWallet(
  uid: string,
  onData: (wallet: UserWallet | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    walletDocRef(uid),
    (snap) => {
      onData(walletFromSnap(snap));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeTransactions(
  uid: string,
  onData: (txs: CoinTransaction[]) => void,
  maxItems = 30
): Unsubscribe {
  const q = query(
    transactionsColRef(uid),
    orderBy('createdAt', 'desc'),
    limit(maxItems)
  );
  return onSnapshot(q, (snap) => {
    const items: CoinTransaction[] = [];
    snap.docs.forEach((d) => {
      const tx = transactionFromSnap(d);
      if (tx) items.push(tx);
    });
    onData(items);
  });
}

export async function ensureWalletAndAutoDaily(
  user: User,
  now = new Date()
): Promise<WalletInitResult> {
  if (user.isAnonymous) {
    return { wallet: null, signupBonusGranted: false, dailyBonusGranted: false };
  }

  const todayKey = formatDayKey(now);
  const pendingName = pendingSignupDisplayName;
  pendingSignupDisplayName = null;

  const resolvedName =
    pendingName && pendingName.trim().length > 0
      ? pendingName.trim()
      : user.displayName && user.displayName.trim().length > 0
        ? user.displayName.trim()
        : user.email?.split('@')[0] || 'Host';
  const resolvedEmail = user.email?.trim() || '';

  const userRef = walletDocRef(user.uid);
  const txCol = transactionsColRef(user.uid);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(userRef);

    if (!snap.exists() || !snap.data()) {
      const initial = createInitialWallet({
        uid: user.uid,
        displayName: resolvedName,
        email: resolvedEmail,
        now,
      });
      tx.set(userRef, walletToFirestoreMap(initial));
      const newTxRef = doc(txCol);
      tx.set(newTxRef, {
        type: 'signup_bonus',
        amount: AppConstants.signupBonusCoins,
        balanceAfter: initial.coins,
        description: 'Account Creation Welcome Bonus',
        createdAt: Timestamp.fromDate(now),
      });
      return {
        wallet: initial,
        signupBonusGranted: true,
        dailyBonusGranted: false,
      };
    }

    const existing = walletFromData(snap.data(), snap.id);
    const updates: Record<string, unknown> = {};

    if (!existing.displayName && resolvedName) {
      updates.displayName = resolvedName;
    }
    if (!existing.email && resolvedEmail) {
      updates.email = resolvedEmail;
    }

    if (isReturningDay(existing, now) && canClaimDailyReward(existing, now)) {
      const streak = nextStreakFor(existing, now);
      const newCoins = existing.coins + AppConstants.dailyLoginReward;
      const newTotalEarned = existing.totalEarned + AppConstants.dailyLoginReward;

      updates.coins = newCoins;
      updates.totalEarned = newTotalEarned;
      updates.lastDailyClaimDay = todayKey;
      updates.dailyLoginStreak = streak;
      updates.updatedAt = Timestamp.fromDate(now);

      tx.update(userRef, updates);
      const newTxRef = doc(txCol);
      tx.set(newTxRef, {
        type: 'daily_login',
        amount: AppConstants.dailyLoginReward,
        balanceAfter: newCoins,
        description: `Daily Login Bonus (Day ${streak})`,
        createdAt: Timestamp.fromDate(now),
      });

      return {
        wallet: {
          ...existing,
          displayName: existing.displayName || resolvedName,
          email: existing.email || resolvedEmail,
          coins: newCoins,
          totalEarned: newTotalEarned,
          lastDailyClaimDay: todayKey,
          dailyLoginStreak: streak,
          updatedAt: now,
        },
        signupBonusGranted: false,
        dailyBonusGranted: true,
      };
    }

    if (Object.keys(updates).length > 0) {
      updates.updatedAt = Timestamp.fromDate(now);
      tx.update(userRef, updates);
    }

    return {
      wallet: existing,
      signupBonusGranted: false,
      dailyBonusGranted: false,
    };
  });
}

async function readOrSeedWalletInTx(
  tx: Transaction,
  user: User,
  now: Date
): Promise<UserWallet> {
  const userRef = walletDocRef(user.uid);
  const snap = await tx.get(userRef);
  if (snap.exists() && snap.data()) {
    return walletFromData(snap.data(), snap.id);
  }

  const wallet = createInitialWallet({
    uid: user.uid,
    displayName: user.displayName?.trim() || '',
    email: user.email?.trim() || '',
    now,
  });
  tx.set(userRef, walletToFirestoreMap(wallet));
  const newTxRef = doc(transactionsColRef(user.uid));
  tx.set(newTxRef, {
    type: 'signup_bonus',
    amount: AppConstants.signupBonusCoins,
    balanceAfter: wallet.coins,
    description: 'Account Creation Welcome Bonus',
    createdAt: Timestamp.fromDate(now),
  });
  return wallet;
}

export async function claimDailyLoginBonus(
  user: User,
  now = new Date()
): Promise<number> {
  if (user.isAnonymous) {
    throw new CoinActionError('Sign in with an email account to claim daily coins.');
  }

  const todayKey = formatDayKey(now);
  const userRef = walletDocRef(user.uid);
  const txCol = transactionsColRef(user.uid);

  return runTransaction(db, async (tx) => {
    const wallet = await readOrSeedWalletInTx(tx, user, now);
    if (!canClaimDailyReward(wallet, now)) {
      throw new CoinActionError(
        'Daily login bonus already claimed today. Come back tomorrow!'
      );
    }

    const streak = nextStreakFor(wallet, now);
    const newCoins = wallet.coins + AppConstants.dailyLoginReward;
    const newTotalEarned = wallet.totalEarned + AppConstants.dailyLoginReward;

    tx.update(userRef, {
      coins: newCoins,
      totalEarned: newTotalEarned,
      lastDailyClaimDay: todayKey,
      dailyLoginStreak: streak,
      updatedAt: Timestamp.fromDate(now),
    });
    tx.set(doc(txCol), {
      type: 'daily_login',
      amount: AppConstants.dailyLoginReward,
      balanceAfter: newCoins,
      description: `Daily Login Bonus (Day ${streak})`,
      createdAt: Timestamp.fromDate(now),
    });

    return AppConstants.dailyLoginReward;
  });
}

export async function claimWatchAdReward(
  user: User,
  now = new Date()
): Promise<number> {
  if (user.isAnonymous) {
    throw new CoinActionError('Sign in with an email account to earn ad rewards.');
  }

  const todayKey = formatDayKey(now);
  const userRef = walletDocRef(user.uid);
  const txCol = transactionsColRef(user.uid);

  return runTransaction(db, async (tx) => {
    const wallet = await readOrSeedWalletInTx(tx, user, now);
    const watchedToday = adsWatchedTodayFor(wallet, now);
    if (watchedToday >= AppConstants.maxDailyAdWatches) {
      throw new CoinActionError(
        `Daily rewarded ad limit reached (${AppConstants.maxDailyAdWatches}/${AppConstants.maxDailyAdWatches}). Try again tomorrow!`
      );
    }

    const nextCount = watchedToday + 1;
    const newCoins = wallet.coins + AppConstants.watchAdReward;
    const newTotalEarned = wallet.totalEarned + AppConstants.watchAdReward;

    tx.update(userRef, {
      coins: newCoins,
      totalEarned: newTotalEarned,
      adWatchDay: todayKey,
      adWatchCountToday: nextCount,
      updatedAt: Timestamp.fromDate(now),
    });
    tx.set(doc(txCol), {
      type: 'watch_ad',
      amount: AppConstants.watchAdReward,
      balanceAfter: newCoins,
      description: `Watched Rewarded Ad (${nextCount}/${AppConstants.maxDailyAdWatches} today)`,
      createdAt: Timestamp.fromDate(now),
    });

    return AppConstants.watchAdReward;
  });
}

export async function deleteUserWalletAndTransactions(uid: string): Promise<void> {
  const snap = await getDocs(transactionsColRef(uid));
  const chunkSize = 400;
  for (let i = 0; i < snap.docs.length; i += chunkSize) {
    const batch = writeBatch(db);
    snap.docs.slice(i, i + chunkSize).forEach((d) => {
      batch.delete(d.ref);
    });
    await batch.commit();
  }
  await deleteDoc(walletDocRef(uid));
}
