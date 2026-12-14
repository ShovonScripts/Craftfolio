import type { Metadata } from 'next';
import {
  Instrument_Serif,
  Inter,
  Manrope,
  Space_Grotesk,
  Syne,
} from 'next/font/google';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { fetchPublicPortfolio } from '@/lib/public-portfolio';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  variable: '--font-space-grotesk',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
  preload: false,
});

const syne = Syne({
  variable: '--font-syne',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
  preload: false,
});

const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  let faviconUrl: string | undefined;

  try {
    const portfolio = await fetchPublicPortfolio();
    if (
      typeof portfolio?.seo?.favicon_url === 'string' &&
      portfolio.seo.favicon_url
    ) {
      faviconUrl = portfolio.seo.favicon_url;
    }
  } catch {
    faviconUrl = undefined;
  }

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
    ),
    title: 'CraftFolio',
    description:
      'Self-hosted portfolio platform for video editors & graphic designers.',
    ...(faviconUrl
      ? {
          icons: {
            icon: faviconUrl,
            apple: faviconUrl,
          },
        }
      : {}),
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${instrumentSerif.variable} ${syne.variable} ${manrope.variable}`}
    >
      <body className="antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
