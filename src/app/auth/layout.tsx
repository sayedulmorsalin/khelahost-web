import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In or Create Account',
  description: 'Sign in, create a KhelaHost account for +50 Welcome Coins, or continue as a guest.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
