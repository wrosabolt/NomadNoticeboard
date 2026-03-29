import type { Metadata } from 'next';
import { Bree_Serif, Ubuntu } from 'next/font/google';
import './globals.css';
import Providers from '../components/Providers';

const breeSerif = Bree_Serif({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bree-serif',
  display: 'swap',
});

const ubuntu = Ubuntu({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-ubuntu',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Nomad Notice Board - Connect, Discover, Explore',
  description: 'A global community platform for digital nomads to share accommodations, co-working spaces, adventures, meetups, and opportunities around the world.',
  keywords: 'digital nomad, travel, co-working, accommodation, hostel, meetups, freelance, adventures',
  authors: [{ name: 'Nomad Notice Board' }],
  icons: {
    icon: '/icon.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Nomad Notice Board',
  },
  openGraph: {
    title: 'Nomad Notice Board - Connect with Digital Nomads Worldwide',
    description: 'Discover accommodations, co-working spaces, and adventures. Connect with fellow digital nomads around the globe.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nomad Notice Board',
    description: 'A global community platform for digital nomads',
  },
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover" />
        <meta name="color-scheme" content="dark" />
      </head>
      <body className={`${ubuntu.variable} ${breeSerif.variable} font-sans`} suppressHydrationWarning>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
