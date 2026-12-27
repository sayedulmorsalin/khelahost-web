import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Coins & Rewards Wallet',
  description: 'Manage your Khela Coins, claim daily bonuses, and view transaction history.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function WalletLayout({ children }: { children: React.ReactNode }) {
  return children;
}
