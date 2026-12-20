import type { Metadata, Viewport } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://everlensweddings.com';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#090C0E',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'DNA Weddings | Archival Wedding Photography & Cinematography',
    template: '%s | DNA Weddings',
  },
  description:
    'Modern editorial wedding photography and cinematic film commissions. Documented like art, preserved for generations.',
  keywords: [
    'Wedding Photography',
    'Cinematic Wedding Film',
    'DNA Weddings',
    'Carthage Wedding',
    'Sidi Bou Said Wedding',
    'Destination Wedding Photographer',
    'Archival Wedding Collection',
  ],
  authors: [{ name: 'DNA Weddings' }],
  creator: 'DNA Weddings',
  publisher: 'DNA Weddings',
  openGraph: {
    title: 'DNA Weddings | Archival Wedding Photography & Cinematography',
    description:
      'Modern editorial wedding photography and cinematic film commissions. Documented like art, preserved for generations.',
    url: siteUrl,
    siteName: 'DNA Weddings',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DNA Weddings | Archival Wedding Photography & Cinematography',
    description:
      'Modern editorial wedding photography and cinematic film commissions. Documented like art, preserved for generations.',
  },
  icons: {
    icon: [
      { url: '/favicon.svg?v=dna', type: 'image/svg+xml' },
      { url: '/icon?v=dna', type: 'image/png', sizes: '32x32' },
    ],
    apple: [
      { url: '/apple-icon?v=dna', type: 'image/png', sizes: '180x180' },
    ],
  },

};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Manrope:wght@300;400;500;600;700;800&family=Yellowtail&family=Beau+Rivage&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#090C0E] text-[#F4F7F8] font-sans min-h-screen antialiased selection:bg-[#01A8B5] selection:text-[#090C0E]">
        <div className="grain" aria-hidden="true" />
        {children}
      </body>

    </html>
  );
}
