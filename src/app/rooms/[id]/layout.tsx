import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tournament Room',
  description: 'Live KhelaHost tournament room with countdown, credentials, roster, and winner claims.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function RoomLayout({ children }: { children: React.ReactNode }) {
  return children;
}
