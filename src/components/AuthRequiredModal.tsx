'use client';

import React from 'react';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { auth } from '@/lib/firebase';

interface AuthRequiredModalProps {
  open: boolean;
  title: string;
  message: string;
  actionLabel?: string;
  onClose: () => void;
}

export default function AuthRequiredModal({
  open,
  title,
  message,
  actionLabel = 'Sign In / Create Account',
  onClose,
}: AuthRequiredModalProps) {
  const router = useRouter();
  if (!open) return null;

  async function handleSignIn() {
    onClose();
    await signOut(auth);
    router.push('/');
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-slide-up w-full max-w-[420px] rounded-[18px] border border-[rgba(223,183,108,0.35)] bg-[#0a0f18] p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dfb76c]/15 text-[#f7e6c4]">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="font-display text-[16px] font-extrabold text-[#f9fafb]">
            {title}
          </h2>
        </div>

        <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-[#c0cad8]">
          {message}
        </p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="font-display rounded-xl px-4 py-2.5 text-[13px] font-semibold text-[#6b7a90] transition hover:text-[#c0cad8]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSignIn}
            className="gold-gradient-bg font-display rounded-[10px] px-4 py-2.5 text-[13px] font-extrabold text-[#070a10] transition hover:brightness-105"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
