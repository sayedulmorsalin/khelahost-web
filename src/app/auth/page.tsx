'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AuthScreen from '@/components/AuthScreen';

export default function AuthPage() {
  const router = useRouter();
  const { user, isGuest, authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user && !isGuest) {
      router.replace('/');
    }
  }, [authLoading, user, isGuest, router]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05070b]">
        <Loader2 className="h-7 w-7 animate-spin text-[#dfb76c]" />
      </div>
    );
  }

  return <AuthScreen onSuccess={() => router.replace('/')} />;
}
