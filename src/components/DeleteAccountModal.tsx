'use client';

import React, { useState } from 'react';
import {
  EmailAuthProvider,
  deleteUser,
  reauthenticateWithCredential,
  type User,
} from 'firebase/auth';
import { Eye, EyeOff, Lock, Trash2, Loader2 } from 'lucide-react';
import { deleteUserWalletAndTransactions } from '@/lib/coinService';
import { getFriendlyAuthError } from '@/lib/shareHelper';
import { useAuth } from '@/contexts/AuthContext';

interface DeleteAccountModalProps {
  user: User;
  open: boolean;
  onClose: () => void;
  onDeleted?: () => void;
}

export default function DeleteAccountModal({
  user,
  open,
  onClose,
  onDeleted,
}: DeleteAccountModalProps) {
  const { showToast } = useAuth();
  const [password, setPassword] = useState('');
  const [obscure, setObscure] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  if (!open) return null;

  const hasEmail = Boolean(user.email && user.email.trim().length > 0);

  async function handleConfirmDelete(e: React.FormEvent) {
    e.preventDefault();
    const email = user.email?.trim() ?? '';
    const trimmedPassword = password.trim();

    if (hasEmail && !trimmedPassword) {
      setErrorText('Enter your current password to confirm');
      return;
    }

    setDeleting(true);
    setErrorText(null);

    try {
      if (hasEmail) {
        const cred = EmailAuthProvider.credential(email, trimmedPassword);
        await reauthenticateWithCredential(user, cred);
      }

      await deleteUserWalletAndTransactions(user.uid);
      await deleteUser(user);

      setPassword('');
      onClose();
      showToast('Your account has been permanently deleted.', 'info');
      if (onDeleted) onDeleted();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : undefined;
      if (code) {
        setErrorText(getFriendlyAuthError(code));
      } else {
        setErrorText(
          `Failed to delete account: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Delete Account Permanently"
    >
      <div className="animate-slide-up w-full max-w-[430px] rounded-[18px] border border-[#ef4444]/45 bg-[#0a0f18] p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ef4444]/15 text-[#ef4444]">
            <Trash2 className="h-5 w-5" />
          </div>
          <h2 className="font-display text-[17px] font-extrabold text-[#f9fafb]">
            Delete Account Permanently?
          </h2>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-[#c0cad8]">
          This permanently deletes your login account, wallet balance, and coin
          transaction history. This action cannot be undone.
        </p>

        <form onSubmit={handleConfirmDelete} className="mt-4 space-y-4">
          {hasEmail && (
            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#ef4444]" />
                <input
                  type={obscure ? 'password' : 'text'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorText(null);
                  }}
                  disabled={deleting}
                  placeholder="Enter your current password"
                  className={`luxury-input pl-10 pr-10 text-[13.5px] ${
                    errorText ? 'luxury-input-error' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setObscure((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6b7a90] hover:text-[#c0cad8]"
                  aria-label={obscure ? 'Show password' : 'Hide password'}
                >
                  {obscure ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errorText && (
                <p className="mt-1.5 text-[12px] font-medium text-[#ef4444]">
                  {errorText}
                </p>
              )}
            </div>
          )}

          {!hasEmail && errorText && (
            <p className="text-[12px] font-medium text-[#ef4444]">{errorText}</p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                setPassword('');
                setErrorText(null);
                onClose();
              }}
              className="font-display rounded-xl px-4 py-2.5 text-[13px] font-semibold text-[#6b7a90] transition hover:text-[#c0cad8] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={deleting}
              className="font-display inline-flex min-w-[136px] items-center justify-center gap-2 rounded-[10px] bg-[#ef4444] px-4 py-2.5 text-[13px] font-extrabold text-white transition hover:bg-red-500 disabled:opacity-60"
            >
              {deleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Delete Forever'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
