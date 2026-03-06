import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Outreach Tracker | NuPeeks',
  description: 'CRM-style dashboard for tracking prospect outreach',

  openGraph: {
    title: 'Outreach Tracker CRM',
    description: 'Cold outreach CRM, track every prospect and follow-up',
    url: 'https://outreach-tracker-nupeeks.vercel.app',
    siteName: 'Outreach Tracker CRM',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Outreach Tracker CRM' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Outreach Tracker CRM',
    description: 'Cold outreach CRM, track every prospect and follow-up',
    images: ['/opengraph-image'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
