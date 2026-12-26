'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  EmailAuthProvider,
  deleteUser,
  reauthenticateWithCredential,
  signOut,
} from 'firebase/auth';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Trash2,
} from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { auth } from '@/lib/firebase';
import { deleteUserWalletAndTransactions } from '@/lib/coinService';
import { getFriendlyAuthError } from '@/lib/shareHelper';
import { useAuth } from '@/contexts/AuthContext';
import LegalLayout, { LegalSection } from '@/components/LegalLayout';

export default function DeleteAccountPage() {
  const router = useRouter();
  const { user, authLoading, isGuest, wallet, showToast } = useAuth();

  const [password, setPassword] = useState('');
  const [obscure, setObscure] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [deletedSuccess, setDeletedSuccess] = useState(false);

  async function handleDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!user || user.isAnonymous) return;

    const email = user.email?.trim() ?? '';
    if (email && !password.trim()) {
      setErrorText('Please enter your current password to confirm deletion.');
      return;
    }
    if (!confirmed) {
      setErrorText('Please confirm that you understand this action is permanent.');
      return;
    }

    setDeleting(true);
    setErrorText(null);
    try {
      if (email) {
        const cred = EmailAuthProvider.credential(email, password.trim());
        await reauthenticateWithCredential(user, cred);
      }

      await deleteUserWalletAndTransactions(user.uid);
      await deleteUser(user);

      setPassword('');
      setDeletedSuccess(true);
      showToast('Your account has been permanently deleted.', 'info');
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
    <LegalLayout
      activePath="/delete-account"
      badge="Account Management"
      title="Delete Your KhelaHost Account"
      intro="You can permanently delete your KhelaHost account, virtual Khela Coin wallet, and coin transaction history directly on this page or inside the Android app."
      meta={[
        <>
          Website:{' '}
          <strong className="font-semibold text-[#f7e6c4]">
            <a
              href={AppConstants.websiteUrl}
              className="text-[#dfb76c] underline underline-offset-2"
            >
              khelahost.netlify.app
            </a>
          </strong>
        </>,
        <>
          Package ID: <strong className="font-semibold text-[#f7e6c4]">{AppConstants.packageId}</strong>
        </>,
      ]}
    >
      {/* Interactive Self-Service Deletion Card */}
      <article className="rounded-[18px] border border-[#ef4444]/40 bg-gradient-to-br from-[#1b0f14] to-[#080c14] p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ef4444]/15 text-[#ef4444]">
            {deletedSuccess ? (
              <CheckCircle2 className="h-5 w-5 text-[#10b981]" />
            ) : (
              <Trash2 className="h-5 w-5" />
            )}
          </span>
          <div>
            <h2 className="font-display text-[18px] font-bold text-[#f9fafb]">
              {deletedSuccess
                ? 'Account Permanently Deleted'
                : 'Self-Service Account Deletion'}
            </h2>
            <p className="text-[12.5px] text-[#c0cad8]">
              {deletedSuccess
                ? 'Your Firebase login, coin wallet, and transaction ledger have been removed.'
                : 'Delete your account immediately without contacting support.'}
            </p>
          </div>
        </div>

        <div className="mt-5">
          {authLoading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-[#dfb76c]" />
            </div>
          ) : deletedSuccess ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#10b981]/35 bg-[#10b981]/10 p-4 text-[13.5px] text-[#a7f3d0]">
                Your account deletion is complete. You can close this page or
                return to KhelaHost anytime as a new user.
              </div>
              <Link
                href="/"
                className="gold-gradient-bg font-display inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-[13px] font-extrabold text-[#070a10]"
              >
                Return to Home
              </Link>
            </div>
          ) : !user || isGuest ? (
            <div className="space-y-4 rounded-xl border border-[#1a2336] bg-[#0a0f18] p-4.5">
              <p className="text-[13.5px] leading-relaxed text-[#c0cad8]">
                {isGuest && user
                  ? 'You are currently browsing as a temporary Guest. Sign out and sign in with your registered email account to permanently delete it.'
                  : 'Sign in with your registered email and password account to verify ownership and delete your account right here.'}
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    if (user) await signOut(auth);
                    router.push('/auth');
                  }}
                  className="gold-gradient-bg font-display inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[13px] font-extrabold text-[#070a10]"
                >
                  <LogIn className="h-4 w-4" />
                  Sign In to Delete Account
                </button>
                <Link
                  href="/"
                  className="font-display inline-flex items-center rounded-xl border border-[#1a2336] px-4 py-2.5 text-[13px] font-semibold text-[#c0cad8] hover:border-[#dfb76c]/40"
                >
                  Open Web App
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDelete} className="space-y-4">
              <div className="rounded-xl border border-[#1a2336] bg-[#0a0f18] p-4">
                <div className="text-[12px] text-[#6b7a90]">Signed in as</div>
                <div className="font-display mt-0.5 text-[15px] font-bold text-[#f9fafb]">
                  {user.displayName || 'Tournament Host'} ({user.email})
                </div>
                {wallet && (
                  <div className="mt-1 text-[12px] text-[#c0cad8]">
                    Current wallet balance:{' '}
                    <strong className="text-[#f7e6c4]">
                      {wallet.coins} Coins
                    </strong>{' '}
                    (will be permanently lost)
                  </div>
                )}
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-[#ef4444]/35 bg-[#ef4444]/10 p-3.5 text-[12.5px] leading-relaxed text-red-200">
                <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#ef4444]" />
                <span>
                  This permanently deletes your login credentials,{' '}
                  <code className="rounded bg-black/30 px-1">users/{user.uid}</code>{' '}
                  wallet document, and all coin transaction history. This cannot
                  be undone.
                </span>
              </div>

              {user.email && (
                <div>
                  <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                    Confirm Current Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#ef4444]" />
                    <input
                      type={obscure ? 'password' : 'text'}
                      value={password}
                      disabled={deleting}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorText(null);
                      }}
                      placeholder="Enter your current password"
                      className="luxury-input pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setObscure((v) => !v)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6b7a90]"
                    >
                      {obscure ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-[#c0cad8]">
                <input
                  type="checkbox"
                  checked={confirmed}
                  disabled={deleting}
                  onChange={(e) => {
                    setConfirmed(e.target.checked);
                    setErrorText(null);
                  }}
                  className="mt-1 h-4 w-4 accent-[#ef4444]"
                />
                <span>
                  I understand that deleting my KhelaHost account is permanent
                  and all coins, streaks, and transaction logs will be erased
                  immediately.
                </span>
              </label>

              {errorText && (
                <p className="text-[12.5px] font-medium text-[#ef4444]">
                  {errorText}
                </p>
              )}

              <button
                type="submit"
                disabled={deleting}
                className="font-display inline-flex h-11.5 items-center justify-center gap-2 rounded-xl bg-[#ef4444] px-6 text-[13.5px] font-extrabold text-white transition hover:bg-red-500 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete My Account Forever
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </article>

      <LegalSection id="steps" num={1} title="Steps to Delete In-App or on Web">
        <ul>
          <li>
            Sign in to your account inside the <strong>KhelaHost</strong>{' '}
            Android app or at{' '}
            <a
              href={AppConstants.websiteUrl}
              className="text-[#dfb76c] underline underline-offset-2"
            >
              {AppConstants.websiteUrl}
            </a>
            .
          </li>
          <li>
            Tap your <strong>profile chip</strong> in the top-right corner and
            select <strong>Delete Account</strong>, OR click{' '}
            <strong>Delete Account</strong> at the bottom of the home screen or
            inside <strong>Coins &amp; Rewards Wallet</strong>.
          </li>
          <li>
            Enter your current password to confirm and tap{' '}
            <strong>Delete Forever</strong>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection
        id="deleted-data"
        num={2}
        title="Data That Is Immediately Deleted"
      >
        <ul>
          <li>
            Your Firebase Authentication account (email, password login, and
            UID).
          </li>
          <li>
            Your virtual Khela Coin wallet document (<code>users/{'{uid}'}</code>
            ), login streak, and daily ad count.
          </li>
          <li>
            Your complete coin transaction history (
            <code>users/{'{uid}'}/coin_transactions</code>).
          </li>
        </ul>
        <p>
          Note: Already-created historical tournament records or winner
          screenshots hosted on third-party providers (Freeimage.host /
          Catbox.moe) may require a support request via{' '}
          <a
            href={AppConstants.githubRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#dfb76c] underline underline-offset-2"
          >
            github.com/sayedulmorsalin/khelahost
          </a>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
