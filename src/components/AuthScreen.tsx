'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  createUserWithEmailAndPassword,
  signInAnonymously,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import {
  Award,
  Coins,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  User as UserIcon,
} from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { auth } from '@/lib/firebase';
import { setPendingSignupDisplayName } from '@/lib/coinService';
import { getFriendlyAuthError } from '@/lib/shareHelper';
import { useAuth } from '@/contexts/AuthContext';
import AppFrame from '@/components/AppFrame';

export default function AuthScreen({ onSuccess }: { onSuccess?: () => void }) {
  const { showToast } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [obscure, setObscure] = useState(true);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    displayName?: string;
    email?: string;
    password?: string;
  }>({});

  function validate(): boolean {
    const next: typeof errors = {};
    if (!isLogin && !displayName.trim()) {
      next.displayName = 'Please enter your display name';
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = 'Email is required';
    } else if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      next.email = 'Enter a valid email address';
    }
    if (!password) {
      next.password = 'Password is required';
    } else if (!isLogin && password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email.trim(), password.trim());
      } else {
        const cleanName = displayName.trim();
        if (cleanName) {
          setPendingSignupDisplayName(cleanName);
        }
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password.trim()
        );
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
        }
      }
      onSuccess?.();
    } catch (err: unknown) {
      setPendingSignupDisplayName(null);
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : undefined;
      showToast(getFriendlyAuthError(code), 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleGuest() {
    setLoading(true);
    try {
      await signInAnonymously(auth);
      onSuccess?.();
    } catch {
      showToast('Could not sign in as guest.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppFrame>
      <div className="animate-fade-in flex min-h-screen flex-col px-6 py-9">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="h-20 w-20 overflow-hidden rounded-[22px] border-[1.5px] border-[#f7e6c4]/50 shadow-[0_8px_28px_rgba(223,183,108,0.35)]">
            <img
              src="/assets/icon/app_icon.png"
              alt="KhelaHost"
              className="h-full w-full object-cover"
            />
          </div>
          <h1 className="font-display mt-4 text-[28px] font-black tracking-[1px] text-white">
            KHELA<span className="text-[#dfb76c]">HOST</span>
          </h1>
          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[rgba(223,183,108,0.28)] bg-[#dfb76c]/12 px-3 py-1">
            <Award className="h-3.5 w-3.5 text-[#dfb76c]" />
            <span className="font-display text-[10px] font-extrabold tracking-[1.2px] text-[#f7e6c4]">
              PREMIER VIP ESPORTS ARENA
            </span>
          </div>
        </div>

        {/* Auth Card */}
        <div className="luxury-card-gold mt-7 rounded-[24px] p-6">
          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 rounded-[14px] border border-[rgba(223,183,108,0.22)] bg-[#111726] p-1">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setErrors({});
              }}
              className={`font-display rounded-[10px] py-2.5 text-[13px] font-extrabold tracking-[0.3px] transition ${
                isLogin
                  ? 'gold-gradient-bg text-[#070a10] shadow-[0_2px_10px_rgba(223,183,108,0.3)]'
                  : 'text-[#6b7a90] hover:text-[#c0cad8]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setErrors({});
              }}
              className={`font-display rounded-[10px] py-2.5 text-[13px] font-extrabold tracking-[0.3px] transition ${
                !isLogin
                  ? 'gold-gradient-bg text-[#070a10] shadow-[0_2px_10px_rgba(223,183,108,0.3)]'
                  : 'text-[#6b7a90] hover:text-[#c0cad8]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Welcome Coins Banner (Sign Up only) */}
          {!isLogin && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#dfb76c]/40 bg-[#dfb76c]/12 px-3 py-2.5">
              <Coins className="h-4.5 w-4.5 shrink-0 text-[#dfb76c]" />
              <p className="text-[12px] font-semibold leading-snug text-[#f7e6c4]">
                New accounts get +{AppConstants.signupBonusCoins} Welcome Coins
                to host or join a tournament!
              </p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {!isLogin && (
              <div>
                <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                  Display Name
                </label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => {
                      setDisplayName(e.target.value);
                      setErrors((p) => ({ ...p, displayName: undefined }));
                    }}
                    placeholder="e.g. ProGamer99"
                    className={`luxury-input pl-11 ${
                      errors.displayName ? 'luxury-input-error' : ''
                    }`}
                  />
                </div>
                {errors.displayName && (
                  <p className="mt-1 text-[11.5px] font-medium text-[#ef4444]">
                    {errors.displayName}
                  </p>
                )}
              </div>
            )}

            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  placeholder="you@example.com"
                  className={`luxury-input pl-11 ${
                    errors.email ? 'luxury-input-error' : ''
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-[11.5px] font-medium text-[#ef4444]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="font-display mb-1.5 block text-[12px] font-semibold text-[#c0cad8]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#f7e6c4]" />
                <input
                  type={obscure ? 'password' : 'text'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  placeholder={isLogin ? 'Your password' : 'Min. 6 characters'}
                  className={`luxury-input pl-11 pr-11 ${
                    errors.password ? 'luxury-input-error' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setObscure((v) => !v)}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[#6b7a90] hover:text-[#c0cad8]"
                  aria-label={obscure ? 'Show password' : 'Hide password'}
                >
                  {obscure ? (
                    <Eye className="h-4.5 w-4.5" />
                  ) : (
                    <EyeOff className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-[11.5px] font-medium text-[#ef4444]">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="gold-gradient-bg font-display flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] text-[15px] font-extrabold tracking-[0.4px] text-[#070a10] shadow-[0_4px_16px_rgba(223,183,108,0.35)] transition hover:brightness-105 disabled:opacity-65"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    {isLogin ? (
                      <LogIn className="h-4.5 w-4.5" />
                    ) : (
                      <Award className="h-4.5 w-4.5" />
                    )}
                    {isLogin ? 'Sign In to Arena' : 'Join VIP Arena'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* OR Divider */}
        <div className="my-5 flex items-center gap-3.5">
          <div className="h-px flex-1 bg-[#161e2e]" />
          <span className="font-display text-[11px] font-bold text-[#6b7a90]">
            OR
          </span>
          <div className="h-px flex-1 bg-[#161e2e]" />
        </div>

        {/* Guest button */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGuest}
          className="font-display flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] border border-[rgba(223,183,108,0.28)] bg-transparent text-[14px] font-bold text-[#f9fafb] transition hover:bg-[#111726] disabled:opacity-60"
        >
          <UserIcon className="h-4.5 w-4.5 text-[#f7e6c4]" />
          Continue as Guest
        </button>

        <p className="mt-2.5 text-center text-[11px] text-[#6b7a90]">
          Guests can browse • Sign up for +{AppConstants.signupBonusCoins} Coins
          to host or join
        </p>

        {/* Legal Links */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <Link
            href="/privacy-policy"
            className="px-1.5 py-1 text-[12px] font-semibold text-[#f7e6c4] hover:underline"
          >
            Privacy Policy
          </Link>
          <span className="text-[12px] text-[#6b7a90]">•</span>
          <Link
            href="/terms-and-conditions"
            className="px-1.5 py-1 text-[12px] font-semibold text-[#f7e6c4] hover:underline"
          >
            Terms &amp; Conditions
          </Link>
          <span className="text-[12px] text-[#6b7a90]">•</span>
          <Link
            href="/delete-account"
            className="px-1.5 py-1 text-[12px] font-semibold text-[#f7e6c4]/85 hover:text-[#ef4444] hover:underline"
          >
            Delete Account
          </Link>
        </div>
      </div>
    </AppFrame>
  );
}
