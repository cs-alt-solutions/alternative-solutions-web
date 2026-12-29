/* src/app/layout.tsx */
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

// @ts-ignore - Forces TypeScript to ignore the fake CSS module error
import "./globals.css";

// IMPORT THEM HERE ON THE SERVER
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConditionalUI from '@/components/core/ConditionalUI';
import GlobalWatermark from '@/components/core/GlobalWatermark';
import PublicAnalytics from '@/components/core/PublicAnalytics';

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

// 🚀 Locks the screen scale so inputs don't auto-zoom on mobile devices
export const viewport: Viewport = {
  themeColor: '#09090b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: "Alternative Solutions IO | Custom Websites for Small Businesses",
  description: "Clean, fast, custom-built websites for small businesses—without the agency price tag or bloated DIY templates.",

  // 🚀 Namecheap Affiliate Ownership Verification Tag
  other: {
    'impact-site-verification': 'ddc889a0-746c-4f8e-bdcc-4990ee131995',
  },

  // 🚀 The iOS/Android App Overrides
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'HQ',
  },

  openGraph: {
    title: "Alternative Solutions IO",
    description: "Clean, fast, custom-built websites for small businesses—without the agency price tag or bloated DIY templates.",
    url: 'https://alternativesolutions.io',
    siteName: 'Alternative Solutions IO',
    images: [
      {
        url: 'https://alternativesolutions.io/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Alternative Solutions IO - Custom Websites for Small Businesses',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Alternative Solutions IO",
    description: "Clean, fast, custom-built websites for small businesses—without the agency price tag or bloated DIY templates.",
    images: ['https://alternativesolutions.io/og-image.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable} scroll-smooth`}
      data-scroll-behavior="smooth"
    >
      <body className="antialiased bg-bg-app text-white">

        {/* THE GLOBAL WATERMARK COMPONENT */}
        <GlobalWatermark />

        {/* WE PASS THE SERVER COMPONENTS THROUGH SLOTS */}
        <ConditionalUI navbar={<Navbar />} footer={<Footer />}>
          {children}
        </ConditionalUI>

        {/* PUBLIC-ONLY VERCEL + SUPABASE HQ ANALYTICS ENGINE */}
        <PublicAnalytics />

        {/* 🚀 PWA SERVICE WORKER REGISTRATION SCRIPT */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('ServiceWorker registration successful');
                    },
                    function(err) {
                      console.log('ServiceWorker registration failed: ', err);
                    }
                  );
                });
              }
            `,
          }}
        />

      </body>
    </html>
  );
}