'use client';

import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  CloudUpload,
  Copy,
  Edit3,
  Image as ImageIcon,
  Inbox,
  Info,
  Loader2,
  Lock,
  Maximize2,
  Smartphone,
  TimerOff,
  Trophy,
  User as UserIcon,
  X,
  ZoomIn,
} from 'lucide-react';
import { formatClaimDate } from '@/lib/format';
import {
  subscribePlayerClaim,
  subscribeWinnerClaims,
  updateClaimStatus,
} from '@/lib/roomService';
import { copyToClipboard } from '@/lib/shareHelper';
import {
  getClaimDeadline,
  isClaimWindowExpired,
  type TournamentRoom,
  type WinnerClaim,
} from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import ClaimWindowTimer from '@/components/ClaimWindowTimer';
import ImageViewerModal from '@/components/ImageViewerModal';
import WinnerClaimModal from '@/components/WinnerClaimModal';

export default function WinnerClaimsSection({
  room,
  uid,
  isHost,
}: {
  room: TournamentRoom;
  uid: string;
  isHost: boolean;
}) {
  const { showToast } = useAuth();
  const [claims, setClaims] = useState<WinnerClaim[]>([]);
  const [myClaim, setMyClaim] = useState<WinnerClaim | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ url: string; title: string } | null>(
    null
  );
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [reviewState, setReviewState] = useState<{
    claim: WinnerClaim;
    approve: boolean;
  } | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [, setTick] = useState(0);

  const subKey = `${room.id}:${uid}:${isHost ? 'host' : 'player'}`;

  useEffect(() => {
    if (isHost) {
      const unsub = subscribeWinnerClaims(room.id, (list) => {
        setClaims(list);
        setLoadedKey(subKey);
      });
      return () => unsub();
    }
    const unsub = subscribePlayerClaim(room.id, uid, (claim) => {
      setMyClaim(claim);
      setLoadedKey(subKey);
    });
    return () => unsub();
  }, [room.id, uid, isHost, subKey]);

  const loading = loadedKey !== subKey;

  const deadline = getClaimDeadline(room);
  const expired = isClaimWindowExpired(room);
  const registeredPlayer = room.players.find((p) => p.uid === uid);

  async function submitReview() {
    if (!reviewState) return;
    setReviewSaving(true);
    try {
      await updateClaimStatus(
        room.id,
        reviewState.claim.playerUid,
        reviewState.approve ? 'approved' : 'rejected',
        reviewComment
      );
      showToast(
        reviewState.approve
          ? `Claim for ${reviewState.claim.playerName} approved!`
          : `Claim for ${reviewState.claim.playerName} rejected.`,
        reviewState.approve ? 'success' : 'error'
      );
      setReviewState(null);
      setReviewComment('');
    } catch (err) {
      showToast(
        `Failed to update claim: ${err instanceof Error ? err.message : String(err)}`,
        'error'
      );
    } finally {
      setReviewSaving(false);
    }
  }

  // --- HOST VIEW ---
  if (isHost) {
    return (
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#dfb76c]" />
          <h2 className="font-display text-[13px] font-bold tracking-[1px] text-[#f9fafb]">
            WINNER CLAIMS &amp; PAYOUTS
          </h2>
          <span
            className={`font-display ml-auto rounded-lg border px-2 py-0.5 text-[11px] font-bold ${
              claims.length > 0
                ? 'border-[#dfb76c]/40 bg-[#dfb76c]/15 text-[#f7e6c4]'
                : 'border-[#1a2336] bg-[#111726] text-[#6b7a90]'
            }`}
          >
            {claims.length} submitted
          </span>
        </div>

        {room.status === 'completed' && deadline && (
          <ClaimWindowTimer deadline={deadline} />
        )}

        {loading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-[#dfb76c]" />
          </div>
        ) : claims.length === 0 ? (
          <div className="luxury-card flex flex-col items-center rounded-[14px] p-5 text-center">
            <Inbox className="h-8 w-8 text-[#6b7a90]" />
            <div className="font-display mt-2 text-[13px] font-semibold text-[#f9fafb]">
              No winner claims submitted yet
            </div>
            <p className="mt-1 text-[11.5px] text-[#6b7a90]">
              When players finish the match, they can submit their victory
              screenshots and payout numbers here for you to verify.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {claims.map((claim) => {
              const tone =
                claim.status === 'approved'
                  ? {
                      text: 'text-[#10b981]',
                      border: 'border-[#10b981]/50',
                      bg: 'bg-[#10b981]/15',
                      label: 'APPROVED & PAID',
                    }
                  : claim.status === 'rejected'
                    ? {
                        text: 'text-[#ef4444]',
                        border: 'border-[#ef4444]/50',
                        bg: 'bg-[#ef4444]/15',
                        label: 'REJECTED',
                      }
                    : {
                        text: 'text-[#dfb76c]',
                        border: 'border-[#dfb76c]/50',
                        bg: 'bg-[#dfb76c]/15',
                        label: 'PENDING REVIEW',
                      };

              return (
                <div
                  key={claim.id}
                  className={`luxury-card rounded-2xl p-4 ${tone.border}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dfb76c]/15 text-[#f7e6c4]">
                      <UserIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-display truncate text-[14px] font-bold text-[#f9fafb]">
                        {claim.playerName}
                      </div>
                      <div className="text-[11px] text-[#6b7a90]">
                        Submitted {formatClaimDate(claim.submittedAt)}
                      </div>
                    </div>
                    <span
                      className={`font-display shrink-0 rounded-lg border px-2 py-1 text-[10px] font-extrabold ${tone.bg} ${tone.border} ${tone.text}`}
                    >
                      {tone.label}
                    </span>
                  </div>

                  {/* Screenshot header */}
                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-display inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.5px] text-[#c0cad8]">
                      <ImageIcon className="h-3.5 w-3.5 text-[#f7e6c4]" />
                      VICTORY SCREENSHOT
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setViewer({
                          url: claim.screenshotUrl,
                          title: `${claim.playerName}'s Victory Proof`,
                        })
                      }
                      className="font-display inline-flex items-center gap-1 text-[11px] font-bold text-[#f7e6c4] hover:underline"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      View Fullscreen
                    </button>
                  </div>

                  {/* Screenshot thumbnail */}
                  <button
                    type="button"
                    onClick={() =>
                      setViewer({
                        url: claim.screenshotUrl,
                        title: `${claim.playerName}'s Victory Proof`,
                      })
                    }
                    className="relative mt-2 block h-[150px] w-full overflow-hidden rounded-[10px] border border-[#1a2336] bg-black"
                  >
                    <img
                      src={claim.screenshotUrl}
                      alt={`${claim.playerName} victory proof`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-[10.5px] font-semibold text-white">
                      <ZoomIn className="h-3.5 w-3.5" />
                      Tap to expand / zoom
                    </span>
                  </button>

                  {/* Phone & payment method */}
                  <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-[#1a2336] bg-[#111726] px-3 py-2.5">
                    <span className="font-display rounded-md bg-[#dfb76c]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#f7e6c4]">
                      {claim.paymentMethod.toUpperCase()}
                    </span>
                    <span className="font-display flex-1 select-all truncate text-[14px] font-bold text-[#f9fafb]">
                      {claim.phoneNumber}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await copyToClipboard(claim.phoneNumber);
                        showToast(`Copied ${claim.phoneNumber}`, 'info');
                      }}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-[#f7e6c4] hover:bg-[#182236]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </button>
                  </div>

                  {claim.note && (
                    <div className="mt-2 flex items-start gap-1.5 text-[12px] text-[#c0cad8]">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6b7a90]" />
                      <span>{claim.note}</span>
                    </div>
                  )}

                  {claim.hostComment && (
                    <div
                      className={`mt-2 rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium ${tone.bg} ${tone.text}`}
                    >
                      Host note: {claim.hostComment}
                    </div>
                  )}

                  {claim.status === 'pending' && (
                    <div className="mt-3 flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setReviewComment('');
                          setReviewState({ claim, approve: false });
                        }}
                        className="font-display flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#ef4444] py-2.5 text-[12.5px] font-bold text-[#ef4444] hover:bg-[#ef4444]/10"
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewComment('');
                          setReviewState({ claim, approve: true });
                        }}
                        className="font-display flex flex-[2] items-center justify-center gap-1.5 rounded-[10px] bg-[#10b981] py-2.5 text-[12.5px] font-bold text-white hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve &amp; Pay
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Review Modal */}
        {reviewState && (
          <div
            className="fixed inset-0 z-[92] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <div className="animate-slide-up w-full max-w-[420px] rounded-[18px] border border-[#1a2336] bg-[#0a0f18] p-6 shadow-2xl">
              <div className="flex items-center gap-2">
                {reviewState.approve && (
                  <BadgeCheck className="h-5.5 w-5.5 text-[#10b981]" />
                )}
                <h3
                  className={`font-display text-[17px] font-bold ${
                    reviewState.approve ? 'text-[#f9fafb]' : 'text-[#ef4444]'
                  }`}
                >
                  {reviewState.approve ? 'Approve & Mark Paid' : 'Reject Claim?'}
                </h3>
              </div>

              {reviewState.approve ? (
                <div className="mt-3 space-y-2.5">
                  <p className="text-[13px] text-[#c0cad8]">
                    Pay prize to {reviewState.claim.playerName} via{' '}
                    {reviewState.claim.paymentMethod}:
                  </p>
                  <div className="flex items-center gap-2 rounded-[10px] border border-[#1a2336] bg-[#111726] px-3 py-2">
                    <Smartphone className="h-4.5 w-4.5 text-[#f7e6c4]" />
                    <span className="font-display flex-1 text-[14px] font-bold text-[#f9fafb]">
                      {reviewState.claim.phoneNumber}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await copyToClipboard(reviewState.claim.phoneNumber);
                        showToast('Phone number copied!', 'info');
                      }}
                      className="rounded p-1.5 text-[#c0cad8] hover:bg-[#182236]"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-2.5 text-[13px] text-[#c0cad8]">
                  Enter reason for rejection so the player knows what went wrong:
                </p>
              )}

              <div className="mt-3.5">
                <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                  {reviewState.approve
                    ? 'Transaction ID / Note (Optional)'
                    : 'Reason (Optional)'}
                </label>
                <input
                  type="text"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  disabled={reviewSaving}
                  placeholder={
                    reviewState.approve
                      ? 'e.g. TrxID: 9X38174 sent via bKash'
                      : 'e.g. Screenshot does not match room or score'
                  }
                  className="luxury-input"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={reviewSaving}
                  onClick={() => setReviewState(null)}
                  className="font-display rounded-xl px-4 py-2 text-[13px] font-semibold text-[#6b7a90]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={reviewSaving}
                  onClick={submitReview}
                  className={`font-display inline-flex min-w-[120px] items-center justify-center rounded-[10px] px-4 py-2 text-[13px] font-bold text-white ${
                    reviewState.approve
                      ? 'bg-[#10b981] hover:bg-emerald-500'
                      : 'bg-[#ef4444] hover:bg-red-500'
                  }`}
                >
                  {reviewSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : reviewState.approve ? (
                    'Confirm Paid'
                  ) : (
                    'Reject Claim'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        <ImageViewerModal
          imageUrl={viewer?.url ?? null}
          title={viewer?.title}
          onClose={() => setViewer(null)}
        />
      </section>
    );
  }

  // --- PARTICIPANT VIEW ---
  if (!registeredPlayer) return null;

  if (myClaim) {
    const tone =
      myClaim.status === 'approved'
        ? {
            text: 'text-[#10b981]',
            border: 'border-[#10b981]/60',
            bg: 'bg-[#10b981]/15',
            label: 'APPROVED & PAID',
          }
        : myClaim.status === 'rejected'
          ? {
              text: 'text-[#ef4444]',
              border: 'border-[#ef4444]/60',
              bg: 'bg-[#ef4444]/15',
              label: 'REJECTED',
            }
          : {
              text: 'text-[#dfb76c]',
              border: 'border-[#dfb76c]/60',
              bg: 'bg-[#dfb76c]/15',
              label: 'PENDING REVIEW',
            };

    return (
      <section className={`luxury-card rounded-2xl p-4 ${tone.border}`}>
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#dfb76c]" />
          <span className="font-display text-[13px] font-bold tracking-[0.8px] text-[#f9fafb]">
            YOUR PRIZE CLAIM
          </span>
          <span
            className={`font-display ml-auto rounded-lg border px-2 py-1 text-[10px] font-extrabold ${tone.bg} ${tone.border} ${tone.text}`}
          >
            {tone.label}
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            setViewer({
              url: myClaim.screenshotUrl,
              title: 'Your Victory Proof',
            })
          }
          className="relative mt-3 block h-[130px] w-full overflow-hidden rounded-[10px] border border-[#1a2336] bg-black"
        >
          <img
            src={myClaim.screenshotUrl}
            alt="Your victory proof"
            className="h-full w-full object-cover"
          />
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-[10.5px] font-semibold text-white">
            <ZoomIn className="h-3.5 w-3.5" />
            View Full Screenshot
          </span>
        </button>

        <div className="mt-2.5 flex items-center gap-2 rounded-[10px] bg-[#111726] px-3 py-2 text-[13px] font-semibold text-[#f9fafb]">
          <Smartphone className="h-4 w-4 text-[#f7e6c4]" />
          {myClaim.paymentMethod}: {myClaim.phoneNumber}
        </div>

        {myClaim.hostComment && (
          <div
            className={`mt-2 rounded-lg px-3 py-2 text-[12px] font-semibold ${tone.bg} ${tone.text}`}
          >
            Host note: {myClaim.hostComment}
          </div>
        )}

        {myClaim.status !== 'approved' && (
          <div className="mt-3">
            {expired ? (
              <div className="flex items-center justify-center gap-1.5 rounded-lg border border-[#1a2336] bg-[#111726] px-3 py-2 text-[11.5px] text-[#6b7a90]">
                <Lock className="h-3.5 w-3.5" />
                3-Hour submission deadline ended. Under host review.
              </div>
            ) : (
              <div className="space-y-2">
                {deadline && (
                  <div className="flex items-center gap-2 text-[11px] text-[#6b7a90]">
                    <span>Window closes in:</span>
                    <ClaimWindowTimer
                      deadline={deadline}
                      compact
                      onExpired={() => setTick((t) => t + 1)}
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setClaimModalOpen(true)}
                  className="font-display flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#dfb76c] py-2.5 text-[12.5px] font-bold text-[#f7e6c4] hover:bg-[#dfb76c]/10"
                >
                  <Edit3 className="h-4 w-4" />
                  Update Proof / Phone Number
                </button>
              </div>
            )}
          </div>
        )}

        <WinnerClaimModal
          open={claimModalOpen}
          roomId={room.id}
          playerUid={uid}
          playerName={registeredPlayer.name}
          existingClaim={myClaim}
          claimDeadline={deadline}
          onClose={() => setClaimModalOpen(false)}
        />

        <ImageViewerModal
          imageUrl={viewer?.url ?? null}
          title={viewer?.title}
          onClose={() => setViewer(null)}
        />
      </section>
    );
  }

  const canClaim = room.status === 'completed' || room.status === 'started';
  if (!canClaim) return null;

  if (expired) {
    return (
      <section className="luxury-card flex items-center gap-3.5 rounded-2xl border-[#ef4444]/50 p-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ef4444]/15 text-[#ef4444]">
          <TimerOff className="h-6 w-6" />
        </span>
        <div>
          <div className="font-display text-[12.5px] font-extrabold tracking-[0.6px] text-[#ef4444]">
            3-HOUR CLAIM WINDOW EXPIRED
          </div>
          <p className="mt-0.5 text-[12px] text-[#c0cad8]">
            The 3-hour deadline after match completion has expired. No new
            victory screenshots can be submitted.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-[#dfb76c]/50 bg-gradient-to-br from-[#dfb76c]/20 to-[#111726] p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#dfb76c]/20 text-[#dfb76c]">
          <Trophy className="h-5.5 w-5.5" />
        </span>
        <div>
          <div className="font-display text-[13px] font-extrabold tracking-[0.8px] text-[#f7e6c4]">
            DID YOU WIN THIS MATCH?
          </div>
          <p className="mt-0.5 text-[12px] text-[#c0cad8]">
            You have 3 hours after match completion to upload your victory
            screenshot &amp; payment phone number.
          </p>
        </div>
      </div>

      {room.status === 'completed' && deadline && (
        <div className="mt-3">
          <ClaimWindowTimer
            deadline={deadline}
            onExpired={() => setTick((t) => t + 1)}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => setClaimModalOpen(true)}
        className="gold-gradient-bg font-display mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[13px] font-extrabold text-[#070a10] hover:brightness-105"
      >
        <CloudUpload className="h-4.5 w-4.5" />
        Upload Winner Screenshot &amp; Phone
      </button>

      <WinnerClaimModal
        open={claimModalOpen}
        roomId={room.id}
        playerUid={uid}
        playerName={registeredPlayer.name}
        claimDeadline={deadline}
        onClose={() => setClaimModalOpen(false)}
      />
    </section>
  );
}
