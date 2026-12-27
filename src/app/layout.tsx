import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { AppConstants } from '@/lib/constants';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const siteUrl = AppConstants.siteUrl;
const defaultTitle = 'KhelaHost — Esports Tournament Hosting & Lobby Manager';
const defaultDescription =
  'Host and join mobile & web esports tournaments for PUBG Mobile, Free Fire, eFootball, COD Mobile, Valorant Mobile, Mobile Legends, Clash Royale, and Clash of Clans with automated room keys and 3-hour winner claims.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'KhelaHost',
  title: {
    default: defaultTitle,
    template: '%s | KhelaHost',
  },
  description: defaultDescription,
  keywords: [
    'KhelaHost',
    'esports tournament hosting',
    'custom room manager',
    'PUBG Mobile tournament',
    'Free Fire custom room',
    'eFootball tournament',
    'Call of Duty Mobile tournament',
    'Valorant Mobile tournament',
    'Mobile Legends tournament',
    'Clash Royale tournament',
    'Clash of Clans tournament',
    'tournament lobby app',
  ],
  authors: [{ name: 'KhelaHost', url: siteUrl }],
  creator: 'KhelaHost',
  publisher: 'KhelaHost',
  category: 'gaming',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'KhelaHost',
    title: defaultTitle,
    description: defaultDescription,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'KhelaHost — VIP Esports Tournament Hosting',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
      { url: '/icons/Icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/Icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icons/Icon-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#05070B',
  width: 'device-width',
  initialScale: 1,
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'KhelaHost',
      url: siteUrl,
      logo: `${siteUrl}/icons/Icon-512.png`,
      sameAs: [AppConstants.githubRepoUrl],
    },
    {
      '@type': 'WebSite',
      name: 'KhelaHost',
      url: siteUrl,
      description: defaultDescription,
    },
    {
      '@type': 'WebApplication',
      name: 'KhelaHost',
      url: siteUrl,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Web, Android',
      description: defaultDescription,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
