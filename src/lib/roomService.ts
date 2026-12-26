import {
  Timestamp,
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type DocumentSnapshot,
  type Transaction,
  type Unsubscribe,
} from 'firebase/firestore';
import { AppConstants } from './constants';
import { auth, db } from './firebase';
import {
  CoinActionError,
  InsufficientCoinsError,
  createInitialWallet,
  transactionsColRef,
  walletDocRef,
  walletFromData,
  walletToFirestoreMap,
} from './coinService';
import {
  parseDate,
  parseIntSafe,
  type ClaimStatus,
  type Player,
  type RoomStatus,
  type TournamentRoom,
  type UserWallet,
  type WinnerClaim,
} from './types';

const ROOMS_COLLECTION = 'tournament_rooms';

function requireSignedInAccount(expectedUid: string, action: string) {
  const user = auth.currentUser;
  if (!user || user.isAnonymous || user.uid !== expectedUid) {
    throw new CoinActionError(
      `Please sign in with an email account to ${action}.`
    );
  }
}

function playerFromRaw(raw: unknown): Player | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const map = raw as Record<string, unknown>;
  return {
    uid: map.uid != null ? String(map.uid) : '',
    name: map.name != null ? String(map.name) : 'Unknown',
    joinedAt: parseDate(map.joinedAt),
  };
}

function playerToMap(player: Player) {
  return {
    uid: player.uid,
    name: player.name,
    joinedAt: Timestamp.fromDate(player.joinedAt),
  };
}

function roomFromData(data: DocumentData, docId: string): TournamentRoom {
  const rawPlayers = Array.isArray(data.players) ? data.players : [];
  const players = rawPlayers
    .map(playerFromRaw)
    .filter((p): p is Player => p !== null);

  const statusRaw = data.status != null ? String(data.status) : 'waiting';
  const status: RoomStatus =
    statusRaw === 'started' ||
    statusRaw === 'completed' ||
    statusRaw === 'closed'
      ? statusRaw
      : 'waiting';

  return {
    id: docId,
    name: data.name != null ? String(data.name) : '',
    game: data.game != null ? String(data.game) : '',
    roomId: data.roomId != null ? String(data.roomId) : '',
    roomPassword: data.roomPassword != null ? String(data.roomPassword) : '',
    maxPlayers: parseIntSafe(data.maxPlayers, 100),
    prizePool: data.prizePool != null ? String(data.prizePool) : null,
    rules: data.rules != null ? String(data.rules) : null,
    startTime: parseDate(data.startTime),
    createdAt: parseDate(data.createdAt),
    hostId: data.hostId != null ? String(data.hostId) : '',
    players,
    status,
    credentialsVisibleAt: data.credentialsVisibleAt
      ? parseDate(data.credentialsVisibleAt)
      : null,
    completedAt: data.completedAt ? parseDate(data.completedAt) : null,
    entryCoinCost:
      data.entryCoinCost != null
        ? parseIntSafe(data.entryCoinCost, AppConstants.joinTournamentCost)
        : null,
    hostCoinCost:
      data.hostCoinCost != null
        ? parseIntSafe(data.hostCoinCost, AppConstants.hostTournamentCost)
        : null,
  };
}

function roomFromSnap(snap: DocumentSnapshot): TournamentRoom | null {
  try {
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data) return null;
    return roomFromData(data, snap.id);
  } catch {
    return null;
  }
}

function claimFromSnap(snap: DocumentSnapshot): WinnerClaim | null {
  try {
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data) return null;
    const statusRaw = data.status != null ? String(data.status) : 'pending';
    const status: ClaimStatus =
      statusRaw === 'approved' || statusRaw === 'rejected'
        ? statusRaw
        : 'pending';
    return {
      id: snap.id,
      roomId: data.roomId != null ? String(data.roomId) : '',
      playerUid: data.playerUid != null ? String(data.playerUid) : '',
      playerName: data.playerName != null ? String(data.playerName) : 'Player',
      phoneNumber: data.phoneNumber != null ? String(data.phoneNumber) : '',
      paymentMethod:
        data.paymentMethod != null ? String(data.paymentMethod) : 'bKash',
      screenshotUrl:
        data.screenshotUrl != null ? String(data.screenshotUrl) : '',
      note: data.note != null ? String(data.note) : null,
      status,
      submittedAt: parseDate(data.submittedAt),
      reviewedAt: data.reviewedAt ? parseDate(data.reviewedAt) : null,
      hostComment: data.hostComment != null ? String(data.hostComment) : null,
    };
  } catch {
    return null;
  }
}

function debitWalletInTx(
  tx: Transaction,
  params: {
    uid: string;
    cost: number;
    txType: string;
    description: string;
    now: Date;
    preReadUserSnap: DocumentSnapshot;
    displayName?: string | null;
    email?: string | null;
  }
) {
  const userRef = walletDocRef(params.uid);
  const txCol = transactionsColRef(params.uid);

  let wallet: UserWallet;
  if (!params.preReadUserSnap.exists() || !params.preReadUserSnap.data()) {
    wallet = createInitialWallet({
      uid: params.uid,
      displayName: params.displayName ?? '',
      email: params.email ?? '',
      now: params.now,
    });
    tx.set(userRef, walletToFirestoreMap(wallet));
    tx.set(doc(txCol), {
      type: 'signup_bonus',
      amount: AppConstants.signupBonusCoins,
      balanceAfter: wallet.coins,
      description: 'Account Creation Welcome Bonus',
      createdAt: Timestamp.fromDate(params.now),
    });
  } else {
    wallet = walletFromData(params.preReadUserSnap.data()!, params.preReadUserSnap.id);
  }

  if (wallet.coins < params.cost) {
    throw new InsufficientCoinsError(wallet.coins, params.cost);
  }

  const newCoins = wallet.coins - params.cost;
  const newTotalSpent = wallet.totalSpent + params.cost;

  tx.update(userRef, {
    coins: newCoins,
    totalSpent: newTotalSpent,
    updatedAt: Timestamp.fromDate(params.now),
  });
  tx.set(doc(txCol), {
    type: params.txType,
    amount: -params.cost,
    balanceAfter: newCoins,
    description: params.description,
    createdAt: Timestamp.fromDate(params.now),
  });
}

export interface CreateRoomInput {
  name: string;
  game: string;
  roomId: string;
  roomPassword: string;
  maxPlayers: number;
  prizePool?: string | null;
  rules?: string | null;
  startTime: Date;
  hostId: string;
  hostDisplayName: string;
  hostEmail?: string | null;
  credentialsVisibleAt?: Date | null;
}

export async function createRoomWithCoins(
  input: CreateRoomInput,
  hostCost = AppConstants.hostTournamentCost
): Promise<string> {
  requireSignedInAccount(input.hostId, 'host a tournament');
  const now = new Date();
  const userRef = walletDocRef(input.hostId);
  const roomRef = doc(collection(db, ROOMS_COLLECTION));

  const hostPlayer: Player = {
    uid: input.hostId,
    name: input.hostDisplayName,
    joinedAt: now,
  };

  await runTransaction(db, async (tx) => {
    const userSnap = await tx.get(userRef);
    debitWalletInTx(tx, {
      uid: input.hostId,
      cost: hostCost,
      txType: 'host_tournament',
      description: `Hosted: ${input.name}`,
      now,
      preReadUserSnap: userSnap,
      displayName: input.hostDisplayName,
      email: input.hostEmail,
    });

    tx.set(roomRef, {
      name: input.name,
      game: input.game,
      roomId: input.roomId,
      roomPassword: input.roomPassword,
      maxPlayers: input.maxPlayers,
      prizePool: input.prizePool?.trim() ? input.prizePool.trim() : null,
      rules: input.rules?.trim() ? input.rules.trim() : null,
      startTime: Timestamp.fromDate(input.startTime),
      createdAt: Timestamp.fromDate(now),
      hostId: input.hostId,
      players: [playerToMap(hostPlayer)],
      status: 'waiting',
      credentialsVisibleAt: input.credentialsVisibleAt
        ? Timestamp.fromDate(input.credentialsVisibleAt)
        : null,
      completedAt: null,
      hostCoinCost: hostCost,
      entryCoinCost: AppConstants.joinTournamentCost,
    });
  });

  return roomRef.id;
}

export async function joinRoomWithCoins(
  docId: string,
  player: Player,
  params: {
    entryCost?: number;
    displayName?: string | null;
    email?: string | null;
  } = {}
): Promise<void> {
  requireSignedInAccount(player.uid, 'join a tournament');
  const entryCost = params.entryCost ?? AppConstants.joinTournamentCost;
  const now = new Date();
  const roomRef = doc(db, ROOMS_COLLECTION, docId);
  const userRef = walletDocRef(player.uid);

  await runTransaction(db, async (tx) => {
    const roomSnap = await tx.get(roomRef);
    const userSnap = await tx.get(userRef);

    if (!roomSnap.exists() || !roomSnap.data()) {
      throw new Error('Tournament room no longer exists.');
    }
    const room = roomFromData(roomSnap.data()!, roomSnap.id);
    if (room.status === 'completed' || room.status === 'closed') {
      throw new Error('Registration is closed because the match has ended.');
    }
    if (
      room.hostId === player.uid ||
      room.players.some((p) => p.uid === player.uid)
    ) {
      return;
    }
    if (room.players.length >= room.maxPlayers) {
      throw new Error('This tournament room is already full.');
    }

    if (entryCost > 0) {
      debitWalletInTx(tx, {
        uid: player.uid,
        cost: entryCost,
        txType: 'join_tournament',
        description: `Joined: ${room.name}`,
        now,
        preReadUserSnap: userSnap,
        displayName: params.displayName ?? player.name,
        email: params.email,
      });
    }

    const updatedPlayers = [
      ...room.players.map(playerToMap),
      playerToMap(player),
    ];
    tx.update(roomRef, { players: updatedPlayers });
  });
}

export async function removePlayerFromRoom(
  docId: string,
  playerUid: string
): Promise<void> {
  const roomRef = doc(db, ROOMS_COLLECTION, docId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists() || !snap.data()) return;
    const rawPlayers = Array.isArray(snap.data()!.players)
      ? snap.data()!.players
      : [];
    const updatedPlayers = rawPlayers.filter(
      (p: unknown) =>
        typeof p === 'object' &&
        p !== null &&
        String((p as Record<string, unknown>).uid ?? '') !== playerUid
    );
    tx.update(roomRef, { players: updatedPlayers });
  });
}

export async function updateRoomStatus(
  docId: string,
  status: RoomStatus
): Promise<void> {
  const updates: Record<string, unknown> = { status };
  if (status === 'completed') {
    updates.completedAt = Timestamp.now();
  } else if (status === 'waiting' || status === 'started') {
    updates.completedAt = null;
  }
  await updateDoc(doc(db, ROOMS_COLLECTION, docId), updates);
}

export async function closeRoom(docId: string): Promise<void> {
  await updateDoc(doc(db, ROOMS_COLLECTION, docId), { status: 'closed' });
}

export async function completeMatch(docId: string): Promise<void> {
  await updateDoc(doc(db, ROOMS_COLLECTION, docId), {
    status: 'completed',
    completedAt: Timestamp.now(),
  });
}

export async function resumeMatch(docId: string): Promise<void> {
  await updateDoc(doc(db, ROOMS_COLLECTION, docId), {
    status: 'started',
    completedAt: null,
  });
}

export async function updateRoomCredentials(
  docId: string,
  params: {
    roomId: string;
    roomPassword: string;
    credentialsVisibleAt?: Date | null;
    clearTimer?: boolean;
  }
): Promise<void> {
  await updateDoc(doc(db, ROOMS_COLLECTION, docId), {
    roomId: params.roomId.trim(),
    roomPassword: params.roomPassword.trim(),
    credentialsVisibleAt:
      params.clearTimer || !params.credentialsVisibleAt
        ? null
        : Timestamp.fromDate(params.credentialsVisibleAt),
  });
}

export async function revealCredentialsImmediately(
  docId: string
): Promise<void> {
  await updateDoc(doc(db, ROOMS_COLLECTION, docId), {
    credentialsVisibleAt: null,
  });
}

export async function submitWinnerClaim(
  docId: string,
  claim: Omit<WinnerClaim, 'id' | 'reviewedAt' | 'hostComment'>
): Promise<void> {
  const claimRef = doc(db, ROOMS_COLLECTION, docId, 'claims', claim.playerUid);
  await setDoc(
    claimRef,
    {
      roomId: claim.roomId,
      playerUid: claim.playerUid,
      playerName: claim.playerName,
      phoneNumber: claim.phoneNumber,
      paymentMethod: claim.paymentMethod,
      screenshotUrl: claim.screenshotUrl,
      note: claim.note ?? null,
      status: claim.status,
      submittedAt: Timestamp.fromDate(claim.submittedAt),
      reviewedAt: null,
      hostComment: null,
    },
    { merge: true }
  );
}

export async function updateClaimStatus(
  docId: string,
  claimPlayerUid: string,
  status: ClaimStatus,
  hostComment?: string
): Promise<void> {
  const updates: Record<string, unknown> = {
    status,
    reviewedAt: Timestamp.now(),
  };
  if (hostComment && hostComment.trim().length > 0) {
    updates.hostComment = hostComment.trim();
  }
  await updateDoc(
    doc(db, ROOMS_COLLECTION, docId, 'claims', claimPlayerUid),
    updates
  );
}

// --- Real-time Subscriptions ---

export function subscribePublicRooms(
  onData: (rooms: TournamentRoom[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, ROOMS_COLLECTION),
    (snap) => {
      const list: TournamentRoom[] = [];
      snap.docs.forEach((d) => {
        const room = roomFromSnap(d);
        if (room && room.status !== 'closed') {
          list.push(room);
        }
      });
      list.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeAllHostRooms(
  hostId: string,
  onData: (rooms: TournamentRoom[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, ROOMS_COLLECTION),
    where('hostId', '==', hostId)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: TournamentRoom[] = [];
      snap.docs.forEach((d) => {
        const room = roomFromSnap(d);
        if (room) list.push(room);
      });
      list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeRoom(
  docId: string,
  onData: (room: TournamentRoom | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, ROOMS_COLLECTION, docId),
    (snap) => {
      onData(roomFromSnap(snap));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeWinnerClaims(
  docId: string,
  onData: (claims: WinnerClaim[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, ROOMS_COLLECTION, docId, 'claims'),
    (snap) => {
      const list: WinnerClaim[] = [];
      snap.docs.forEach((d) => {
        const claim = claimFromSnap(d);
        if (claim) list.push(claim);
      });
      list.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
      onData(list);
    }
  );
}

export function subscribePlayerClaim(
  docId: string,
  playerUid: string,
  onData: (claim: WinnerClaim | null) => void
): Unsubscribe {
  if (!playerUid) {
    onData(null);
    return () => {};
  }
  return onSnapshot(
    doc(db, ROOMS_COLLECTION, docId, 'claims', playerUid),
    (snap) => {
      onData(claimFromSnap(snap));
    }
  );
}
