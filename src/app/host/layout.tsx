import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Host a Tournament',
  description:
    'Launch your own custom esports tournament lobby on KhelaHost with scheduled kickoff, automated Room ID & Password reveal timers, and winner claim tracking.',
  alternates: {
    canonical: '/host',
  },
  openGraph: {
    title: 'Host a Tournament | KhelaHost',
    description:
      'Create custom esports rooms with automated password timers, live rosters, and 3-hour winner screenshot verification.',
    url: '/host',
  },
};

export default function HostLayout({ children }: { children: React.ReactNode }) {
  return children;
}
