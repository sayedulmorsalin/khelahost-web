import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Delete Account',
  description:
    'Permanently delete your KhelaHost account, virtual Khela Coin wallet, and transaction history directly online or inside the Android app.',
  alternates: {
    canonical: '/delete-account',
  },
  openGraph: {
    title: 'Delete Account | KhelaHost',
    description:
      'Self-service account and data deletion instructions for KhelaHost.',
    url: '/delete-account',
  },
};

export default function DeleteAccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
