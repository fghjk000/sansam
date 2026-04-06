import type { Metadata } from 'next';
import { Inter, Roboto_Mono, Playfair_Display, Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import Layout from '@/components/common/Layout';
import RecoilRootWrapper from '@/components/common/ClientRoot';

const geistSans = Inter({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Roboto_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const playfairDisplay = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
});

const cormorantGaramond = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Social E-commerce Platform',
  description: 'Social e-commerce platform for fashion',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable} ${cormorantGaramond.variable} antialiased`}
      >
        <RecoilRootWrapper>
          <Layout>{children}</Layout>
        </RecoilRootWrapper>
      </body>
    </html>
  );
}
