'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AuthScreen from '@/components/AuthScreen';
import HomeScreen from '@/components/HomeScreen';

export default function Page() {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05070b]">
        <Loader2 className="h-7 w-7 animate-spin text-[#dfb76c]" />
      </div>
    );
  }

  if (user) {
    return <HomeScreen />;
  }

  return <AuthScreen />;
}
