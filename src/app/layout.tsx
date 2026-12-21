import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Space_Grotesk } from 'next/font/google';
import { CrtOverlay } from '@/components/ui/CrtOverlay';
import '@/styles/globals.css';

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-mono',
  display: 'swap',
});

const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'RENO.EXE — THE LAST DEVELOPER',
  description:
    'Portafolio interactivo narrativo: una terminal de la Resistencia contra SKYNET.',
};

export const viewport: Viewport = {
  themeColor: '#0B0D0E',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${mono.variable} ${display.variable}`}>
      <body>
        {children}
        <CrtOverlay />
      </body>
    </html>
  );
}
