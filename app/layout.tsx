import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Navigation from '@/components/Navigation';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Visclub De Leemkuilen Bree',
  description: 'Visclub De Leemkuilen Bree - Vergunningen en informatie',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body className={inter.className}>
        <Navigation />
        {children}
      </body>
    </html>
  );
}
