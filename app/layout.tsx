import type {Metadata} from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css'; // Global styles

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'EcoWatch - Anonymous Pollution Reporting platform',
  description: 'EcoWatch is a global, gamified social platform anonymously reporting ecology concerns, waste heaps, blocked storm waterways & plastic litter. Empower societies, claim milestone voucher codes!',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased text-gray-900 bg-gray-50/50 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-300" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
