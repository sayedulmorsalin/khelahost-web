import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explore Public Tournaments',
  description:
    'Browse and search live esports tournaments across PUBG Mobile, Free Fire, eFootball, COD Mobile, Valorant Mobile, Mobile Legends, Clash Royale, and Clash of Clans.',
  alternates: {
    canonical: '/join',
  },
  openGraph: {
    title: 'Explore Public Tournaments | KhelaHost',
    description:
      'Browse and join custom esports rooms with real-time slot tracking and automated Room ID & Password reveals.',
    url: '/join',
  },
};

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return children;
}
