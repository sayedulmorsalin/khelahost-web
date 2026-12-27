import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Hosted Tournaments',
  description: 'Manage your hosted KhelaHost tournament rooms, credentials, and winner claims.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function MyTournamentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
