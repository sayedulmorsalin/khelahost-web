'use client';

import React from 'react';
import Link from 'next/link';
import { Coins } from 'lucide-react';
import type { UserWallet } from '@/lib/types';

export default function CoinBalancePill({
  wallet,
  href = '/wallet',
}: {
  wallet: UserWallet | null;
  href?: string;
}) {
  return (
    <Link
      href={href}
      title="Open Coins & Rewards Wallet"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#dfb76c]/45 bg-[#111726] px-2.5 py-1.5 transition hover:border-[#dfb76c] hover:bg-[#182236]"
    >
      <span className="gold-icon-gradient flex h-4.5 w-4.5 items-center justify-center rounded-full text-[#070a10]">
        <Coins className="h-3 w-3 stroke-[2.5]" />
      </span>
      <span className="font-display text-[12px] font-extrabold text-[#f7e6c4]">
        {wallet ? wallet.coins : '--'}
      </span>
    </Link>
  );
}
