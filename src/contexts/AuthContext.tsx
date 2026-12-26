'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CheckCircle2, Info, AlertCircle, Coins, X } from 'lucide-react';
import { AppConstants } from '@/lib/constants';
import { auth } from '@/lib/firebase';
import {
  CoinActionError,
  claimDailyLoginBonus,
  claimWatchAdReward,
  ensureWalletAndAutoDaily,
  subscribeWallet,
} from '@/lib/coinService';
import { canWatchAdToday, type UserWallet } from '@/lib/types';
import WebRewardedAdModal from '@/components/WebRewardedAdModal';

export type ToastVariant = 'success' | 'info' | 'error' | 'coin';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface AuthContextValue {
  user: User | null;
  authLoading: boolean;
  isGuest: boolean;
  isSignedIn: boolean;
  wallet: UserWallet | null;
  walletLoading: boolean;
  showToast: (message: string, variant?: ToastVariant) => void;
  claimDailyBonus: () => Promise<boolean>;
  watchAdForCoins: () => Promise<boolean>;
  claimingDaily: boolean;
  watchingAd: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [walletLoading, setWalletLoading] = useState(false);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [claimingDaily, setClaimingDaily] = useState(false);
  const [watchingAd, setWatchingAd] = useState(false);
  const [adResolver, setAdResolver] = useState<((completed: boolean) => void) | null>(
    null
  );

  const syncedUidRef = useRef<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const id = Date.now();
    setToast({ id, message, variant });
    toastTimerRef.current = setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 3400);
  }, []);

  useEffect(() => {
    let walletUnsub: (() => void) | null = null;

    const authUnsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);

      if (walletUnsub) {
        walletUnsub();
        walletUnsub = null;
      }

      if (!nextUser || nextUser.isAnonymous) {
        setWallet(null);
        setWalletLoading(false);
        syncedUidRef.current = null;
        return;
      }

      setWalletLoading(true);
      walletUnsub = subscribeWallet(
        nextUser.uid,
        (nextWallet) => {
          setWallet(nextWallet);
          setWalletLoading(false);
        },
        () => {
          setWalletLoading(false);
        }
      );

      if (syncedUidRef.current !== nextUser.uid) {
        syncedUidRef.current = nextUser.uid;
        try {
          const result = await ensureWalletAndAutoDaily(nextUser);
          if (result.signupBonusGranted) {
            showToast(
              `Welcome to KhelaHost! +${AppConstants.signupBonusCoins} Coins added to your wallet.`,
              'coin'
            );
          } else if (result.dailyBonusGranted) {
            const streak = result.wallet?.dailyLoginStreak ?? 1;
            showToast(
              `Daily Login Bonus! +${AppConstants.dailyLoginReward} Coins earned (Day ${streak} streak).`,
              'coin'
            );
          }
        } catch {
          if (syncedUidRef.current === nextUser.uid) {
            syncedUidRef.current = null;
          }
        }
      }
    });

    return () => {
      authUnsub();
      if (walletUnsub) walletUnsub();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [showToast]);

  const isGuest = !user || user.isAnonymous;
  const isSignedIn = Boolean(user && !user.isAnonymous);

  const claimDailyBonus = useCallback(async () => {
    if (!user || user.isAnonymous || claimingDaily) return false;
    setClaimingDaily(true);
    try {
      const earned = await claimDailyLoginBonus(user);
      showToast(`+${earned} Coins Daily Login Bonus claimed!`, 'coin');
      return true;
    } catch (err) {
      if (err instanceof CoinActionError) {
        showToast(err.message, 'info');
      } else {
        showToast('Could not claim daily bonus. Please try again.', 'error');
      }
      return false;
    } finally {
      setClaimingDaily(false);
    }
  }, [user, claimingDaily, showToast]);

  const openRewardedAdModal = useCallback(() => {
    return new Promise<boolean>((resolve) => {
      setAdResolver(() => resolve);
    });
  }, []);

  const watchAdForCoins = useCallback(async () => {
    if (!user || user.isAnonymous || watchingAd) return false;
    if (wallet && !canWatchAdToday(wallet)) {
      showToast(
        `Daily rewarded ad limit reached (${AppConstants.maxDailyAdWatches}/${AppConstants.maxDailyAdWatches}). Come back tomorrow!`,
        'info'
      );
      return false;
    }

    setWatchingAd(true);
    try {
      const completed = await openRewardedAdModal();
      if (!completed) {
        showToast(
          `Watch the full ad to earn +${AppConstants.watchAdReward} Coins.`,
          'info'
        );
        return false;
      }
      const earned = await claimWatchAdReward(user);
      showToast(`+${earned} Coins earned from Rewarded Ad!`, 'coin');
      return true;
    } catch (err) {
      if (err instanceof CoinActionError) {
        showToast(err.message, 'error');
      } else {
        showToast('Could not complete rewarded ad right now.', 'error');
      }
      return false;
    } finally {
      setWatchingAd(false);
    }
  }, [user, watchingAd, wallet, showToast, openRewardedAdModal]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isGuest,
        isSignedIn,
        wallet,
        walletLoading,
        showToast,
        claimDailyBonus,
        watchAdForCoins,
        claimingDaily,
        watchingAd,
      }}
    >
      {children}

      {/* Built-in Interactive Web Rewarded Ad Modal */}
      {adResolver && (
        <WebRewardedAdModal
          durationSeconds={AppConstants.webAdDurationSeconds}
          rewardAmount={AppConstants.watchAdReward}
          onFinish={(completed) => {
            const resolve = adResolver;
            setAdResolver(null);
            resolve(completed);
          }}
        />
      )}

      {/* Global Floating Toast (SnackBar equivalent) */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[100] flex justify-center px-4">
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-auto animate-slide-up flex max-w-md items-center gap-2.5 rounded-2xl border px-4 py-3 text-[13px] font-semibold text-white shadow-2xl ${
              toast.variant === 'error'
                ? 'border-red-400/30 bg-[#ef4444]'
                : toast.variant === 'success' || toast.variant === 'coin'
                  ? 'border-emerald-300/30 bg-[#10b981]'
                  : 'border-[rgba(223,183,108,0.35)] bg-[#182236]'
            }`}
          >
            {toast.variant === 'coin' && <Coins className="h-4.5 w-4.5 shrink-0" />}
            {toast.variant === 'success' && (
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
            )}
            {toast.variant === 'error' && (
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            )}
            {toast.variant === 'info' && <Info className="h-4.5 w-4.5 shrink-0" />}
            <span className="leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-1 rounded-full p-0.5 opacity-80 transition hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}
