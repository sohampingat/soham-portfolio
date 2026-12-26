import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Soham Pingat | Software Developer',
  description:
    'Software developer based in Pune. Explore my backend APIs, Java projects and research on emotion-adaptive interviews in virtual reality.',
  keywords: ['Soham Pingat', 'Software Developer', 'Java', 'Python', 'Node.js', 'REST APIs', 'Pune'],
  authors: [{ name: 'Soham Pingat' }],
  creator: 'Soham Pingat',
  openGraph: {
    title: 'Soham Pingat | Software Developer',
    description:
      'Software developer based in Pune. Explore my backend APIs, Java projects and research on emotion-adaptive interviews in virtual reality.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Soham Pingat Portfolio',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
