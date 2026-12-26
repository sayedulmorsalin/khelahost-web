'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  CloudUpload,
  ImagePlus,
  Loader2,
  StickyNote,
  Smartphone,
  Trophy,
} from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { uploadProofImage } from '@/lib/imageUploadService';
import { submitWinnerClaim } from '@/lib/roomService';
import type { WinnerClaim } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import ClaimWindowTimer from '@/components/ClaimWindowTimer';

interface WinnerClaimModalProps {
  open: boolean;
  roomId: string;
  playerUid: string;
  playerName: string;
  existingClaim?: WinnerClaim | null;
  claimDeadline?: Date | null;
  onClose: () => void;
}

export default function WinnerClaimModal(props: WinnerClaimModalProps) {
  if (!props.open) return null;
  const formKey = `${props.roomId}:${props.playerUid}:${props.existingClaim?.submittedAt?.getTime() ?? 'new'}`;
  return <WinnerClaimModalInner key={formKey} {...props} />;
}

function WinnerClaimModalInner({
  roomId,
  playerUid,
  playerName,
  existingClaim,
  claimDeadline,
  onClose,
}: WinnerClaimModalProps) {
  const { showToast } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [phoneNumber, setPhoneNumber] = useState(
    existingClaim?.phoneNumber ?? ''
  );
  const [paymentMethod, setPaymentMethod] = useState<string>(
    existingClaim?.paymentMethod ?? 'bKash'
  );
  const [note, setNote] = useState(existingClaim?.note ?? '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.', 'error');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!phoneNumber.trim() || phoneNumber.trim().length < 6) {
      showToast('Please enter a valid payment phone number.', 'error');
      return;
    }
    if (claimDeadline && Date.now() >= claimDeadline.getTime()) {
      showToast(
        'The 3-hour submission window has expired. Submissions are now closed.',
        'error'
      );
      return;
    }
    if (!selectedFile && !existingClaim?.screenshotUrl) {
      showToast('Please select a winner victory screenshot proof.', 'error');
      return;
    }

    setUploading(true);
    setStatusMessage('Uploading screenshot to free image host...');

    try {
      let screenshotUrl = existingClaim?.screenshotUrl ?? '';
      if (selectedFile) {
        screenshotUrl = await uploadProofImage(selectedFile);
      }
      if (claimDeadline && Date.now() >= claimDeadline.getTime()) {
        throw new Error(
          'The 3-hour submission window expired before the claim could be saved.'
        );
      }

      setStatusMessage('Saving winner claim...');
      await submitWinnerClaim(roomId, {
        roomId,
        playerUid,
        playerName,
        phoneNumber: phoneNumber.trim(),
        paymentMethod,
        screenshotUrl,
        note: note.trim() || null,
        status: 'pending',
        submittedAt: new Date(),
      });

      showToast(
        'Winner proof & payment info submitted! Host notified.',
        'success'
      );
      onClose();
    } catch (err) {
      showToast(
        `Error uploading proof: ${err instanceof Error ? err.message : String(err)}`,
        'error'
      );
    } finally {
      setUploading(false);
      setStatusMessage('');
    }
  }

  const activePreview = previewUrl || existingClaim?.screenshotUrl || null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-slide-up max-h-[92vh] w-full max-w-[500px] overflow-y-auto rounded-t-[24px] border border-[#1a2336] bg-[#0a0f18] px-5 pt-4 pb-6 shadow-2xl sm:rounded-[24px]">
        <div className="mx-auto h-1 w-11 rounded-full bg-[#161e2e] sm:hidden" />

        {/* Title */}
        <div className="mt-3 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#dfb76c]/15 text-[#dfb76c]">
            <Trophy className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[17px] font-bold text-[#f9fafb]">
              {existingClaim ? 'Update Winner Proof' : 'Submit Winner Proof'}
            </h2>
            <p className="text-[11px] text-[#6b7a90]">
              Upload victory screenshot &amp; phone number to receive payment
            </p>
            {claimDeadline && (
              <div className="mt-2">
                <ClaimWindowTimer deadline={claimDeadline} compact />
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Screenshot Picker */}
          <div>
            <div className="font-display mb-2 text-[11px] font-bold tracking-[0.8px] text-[#f9fafb]">
              VICTORY SCREENSHOT PROOF *
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            {activePreview ? (
              <div className="luxury-card rounded-[14px] p-3">
                <div className="relative aspect-video overflow-hidden rounded-[10px] bg-black">
                  <img
                    src={activePreview}
                    alt="Victory Proof Preview"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-[10px] font-semibold text-white">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#10b981]" />
                    {previewUrl ? 'Ready to upload' : 'Saved screenshot'}
                  </span>
                </div>
                <div className="mt-2.5 flex justify-end">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="font-display inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#f7e6c4] hover:underline"
                  >
                    <ImagePlus className="h-4 w-4" />
                    Change Screenshot
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-[14px] border border-[#1a2336] bg-[#111726] p-5 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#dfb76c]/12 text-[#f7e6c4]">
                  <ImagePlus className="h-6 w-6" />
                </span>
                <div className="font-display mt-2.5 text-[13px] font-bold text-[#f9fafb]">
                  Select Winner Victory Screenshot
                </div>
                <p className="mt-1 text-[11px] text-[#6b7a90]">
                  Take a screenshot of the victory / Booyah screen and upload it
                </p>
                <div className="mt-3.5 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-display inline-flex items-center gap-1.5 rounded-[10px] border border-[#1a2336] bg-[#0a0f18] px-4 py-2 text-[12.5px] font-bold text-[#f9fafb] hover:border-[#dfb76c]/40"
                  >
                    <ImagePlus className="h-4 w-4" />
                    Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="font-display inline-flex items-center gap-1.5 rounded-[10px] border border-[#1a2336] bg-[#0a0f18] px-4 py-2 text-[12.5px] font-bold text-[#f9fafb] hover:border-[#dfb76c]/40"
                  >
                    <Camera className="h-4 w-4" />
                    Camera
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label className="font-display mb-1.5 block text-[11px] font-bold tracking-[0.8px] text-[#f9fafb]">
              PHONE NUMBER WHERE TO PAY *
            </label>
            <div className="relative">
              <Smartphone className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={uploading}
                placeholder="e.g. 017XXXXXXXX"
                className="luxury-input pl-11"
              />
            </div>
            <p className="mt-1 text-[11px] text-[#6b7a90]">
              Host will send the tournament prize to this number
            </p>
          </div>

          {/* Payment Method */}
          <div>
            <div className="font-display mb-2 text-[11px] font-bold tracking-[0.8px] text-[#f9fafb]">
              PAYMENT METHOD / WALLET
            </div>
            <div className="flex flex-wrap gap-2">
              {AppConstants.paymentMethods.map((method) => {
                const selected = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    disabled={uploading}
                    onClick={() => setPaymentMethod(method)}
                    className={`font-display rounded-[10px] border px-3 py-1.5 text-[12px] transition ${
                      selected
                        ? 'border-[#dfb76c] bg-[#dfb76c] font-bold text-[#070a10]'
                        : 'border-[#1a2336] bg-[#111726] font-semibold text-[#c0cad8] hover:border-[#dfb76c]/40'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Note */}
          <div>
            <label className="font-display mb-1.5 block text-[11px] font-bold tracking-[0.8px] text-[#f9fafb]">
              IN-GAME TAG OR EXTRA NOTE (OPTIONAL)
            </label>
            <div className="relative">
              <StickyNote className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={uploading}
                placeholder="e.g. In-game name: KingBooyah, Rank #1 (12 kills)"
                className="luxury-input pl-11"
              />
            </div>
          </div>

          {/* Actions */}
          {uploading ? (
            <div className="flex flex-col items-center rounded-[14px] border border-[#1a2336] bg-[#111726] py-4">
              <Loader2 className="h-6 w-6 animate-spin text-[#dfb76c]" />
              <p className="mt-2 text-[12px] font-semibold text-[#f7e6c4]">
                {statusMessage}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="font-display flex-1 rounded-xl border border-[#1a2336] py-3 text-[13px] font-semibold text-[#6b7a90] hover:text-[#c0cad8]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="gold-gradient-bg font-display flex flex-[2] items-center justify-center gap-2 rounded-xl py-3 text-[13px] font-extrabold text-[#070a10] hover:brightness-105"
              >
                <CloudUpload className="h-4.5 w-4.5" />
                {existingClaim ? 'Update Claim' : 'Submit & Claim Prize'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
