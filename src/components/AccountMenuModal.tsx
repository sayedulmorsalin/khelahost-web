'use client';

import React from 'react';
import Link from 'next/link';
import { signOut, type User } from 'firebase/auth';
import {
  ChevronRight,
  Coins,
  FileText,
  LogIn,
  LogOut,
  ShieldCheck,
  Trash2,
  Trophy,
} from 'lucide-react';
import { auth } from '@/lib/firebase';

interface AccountMenuModalProps {
  open: boolean;
  user: User | null;
  isGuest: boolean;
  onClose: () => void;
  onDeleteAccount: () => void;
}

export default function AccountMenuModal({
  open,
  user,
  isGuest,
  onClose,
  onDeleteAccount,
}: AccountMenuModalProps) {
  if (!open) return null;

  const displayName = user?.displayName;
  const email = user?.email;
  const initial = isGuest
    ? 'G'
    : (displayName?.trim()?.[0] || email?.[0] || 'U').toUpperCase();

  return (
    <div
      className="fixed inset-0 z-[85] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="animate-slide-up w-full max-w-[780px] rounded-t-[20px] border border-[#1a2336] bg-[#0a0f18] px-5 pt-3.5 pb-6 shadow-2xl sm:max-w-[460px] sm:rounded-[20px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1 w-9 rounded-full bg-[#161e2e] sm:hidden" />

        {/* Profile header */}
        <div className="mt-4 flex items-center gap-3">
          <div
            className={`font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[16px] font-bold ${
              isGuest
                ? 'bg-[#1e293b] text-white'
                : 'gold-icon-gradient text-[#070a10]'
            }`}
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-display truncate text-[15px] font-bold text-[#f9fafb]">
                {isGuest ? 'Guest Player' : displayName || 'Tournament Host'}
              </span>
              <span
                className={`font-display shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wide ${
                  isGuest
                    ? 'bg-[#111726] text-[#c0cad8]'
                    : 'bg-[#10b981]/15 text-[#10b981]'
                }`}
              >
                {isGuest ? 'GUEST' : 'VERIFIED'}
              </span>
            </div>
            <p className="truncate text-[12px] text-[#6b7a90]">
              {isGuest
                ? 'Browse-only • Sign in to host or join'
                : email || 'Signed in account'}
            </p>
          </div>
        </div>

        <div className="my-4 h-px bg-[#161e2e]" />

        {/* Menu items */}
        <div className="space-y-1">
          {!isGuest && (
            <>
              <Link
                href="/wallet"
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-[#111726]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#dfb76c]/14 text-[#f7e6c4]">
                  <Coins className="h-4.5 w-4.5" />
                </span>
                <span className="font-display flex-1 text-[13px] font-semibold text-[#f9fafb]">
                  Coins &amp; Rewards Wallet
                </span>
                <ChevronRight className="h-4.5 w-4.5 text-[#6b7a90]" />
              </Link>

              <Link
                href="/my-tournaments"
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-[#111726]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#dfb76c]/12 text-[#f7e6c4]">
                  <Trophy className="h-4.5 w-4.5" />
                </span>
                <span className="font-display flex-1 text-[13px] font-semibold text-[#f9fafb]">
                  My Hosted Tournaments
                </span>
                <ChevronRight className="h-4.5 w-4.5 text-[#6b7a90]" />
              </Link>
            </>
          )}

          <Link
            href="/privacy-policy"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-[#111726]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#dfb76c]/12 text-[#f7e6c4]">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <span className="font-display flex-1 text-[13px] font-semibold text-[#f9fafb]">
              Privacy Policy
            </span>
            <ChevronRight className="h-4.5 w-4.5 text-[#6b7a90]" />
          </Link>

          <Link
            href="/terms-and-conditions"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-[#111726]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#dfb76c]/12 text-[#f7e6c4]">
              <FileText className="h-4.5 w-4.5" />
            </span>
            <span className="font-display flex-1 text-[13px] font-semibold text-[#f9fafb]">
              Terms &amp; Conditions
            </span>
            <ChevronRight className="h-4.5 w-4.5 text-[#6b7a90]" />
          </Link>

          <button
            type="button"
            onClick={async () => {
              onClose();
              await signOut(auth);
            }}
            className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition hover:bg-[#111726]"
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                isGuest
                  ? 'bg-[#dfb76c]/12 text-[#f7e6c4]'
                  : 'bg-[#ef4444]/12 text-[#ef4444]'
              }`}
            >
              {isGuest ? (
                <LogIn className="h-4.5 w-4.5" />
              ) : (
                <LogOut className="h-4.5 w-4.5" />
              )}
            </span>
            <span
              className={`font-display flex-1 text-[13px] font-semibold ${
                isGuest ? 'text-[#f9fafb]' : 'text-[#ef4444]'
              }`}
            >
              {isGuest ? 'Sign In / Register Account' : 'Sign Out'}
            </span>
            <ChevronRight className="h-4.5 w-4.5 text-[#6b7a90]" />
          </button>

          {!isGuest && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onDeleteAccount();
              }}
              className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition hover:bg-[#ef4444]/10"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ef4444]/14 text-[#ef4444]">
                <Trash2 className="h-4.5 w-4.5" />
              </span>
              <span className="font-display flex-1 text-[13px] font-bold text-[#ef4444]">
                Delete Account
              </span>
              <ChevronRight className="h-4.5 w-4.5 text-[#ef4444]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
