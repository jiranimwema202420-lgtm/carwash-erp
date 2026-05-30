import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { AuthProvider } from "@/providers/AuthProvider";
import { ToastProvider } from "@/providers/ToastProvider";
import ErrorBoundary from "@/components/shared/ErrorBoundary";
import { ClientOnlyWidgets } from "@/components/layout/ClientOnlyWidgets";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap"
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap"
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#030303"
};

export const metadata: Metadata = {
  title: "AutoGlow Services | Premium Car Detailing & Paint Protection",
  description: "Enterprise-grade auto detailing, paint correction, ceramic coatings, and interior restoration services. Experience automotive perfection.",
  keywords: ["car detailing", "ceramic coating", "paint correction", "auto wash", "luxury car wash", "paint protection film", "Smart QR parking"],
  authors: [{ name: "AutoGlow Team", url: "https://autoglowservices.co.ke" }],
  creator: "AutoGlow Dev Group",
  publisher: "AutoGlow Services Limited",
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  openGraph: {
    title: "AutoGlow Services | Premium Auto Detailing & Smart QR Parking",
    description: "Experience the next level of automotive luxury, precision correction, and automated smart gate slot bookings.",
    url: "https://autoglowservices.co.ke",
    siteName: "AutoGlow Services",
    type: "website",
    locale: "en_US"
  },
  twitter: {
    card: "summary_large_image",
    title: "AutoGlow Services | Premium Automotive Correction",
    description: "Experience the next level of automotive luxury and smart slot reservations.",
    creator: "@AutoGlowServices"
  },
  category: "Automotive Services",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "AutoGlow",
    statusBarStyle: "black-translucent"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`} suppressHydrationWarning>
      <body className="antialiased overflow-x-hidden relative min-h-screen">
        {/* Glow ambient background graphics - Linear & Stripe style */}
        <div className="absolute top-0 left-0 right-0 -z-50 min-h-screen overflow-hidden pointer-events-none">
          {/* Deep neon teal ambient flare */}
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-neon-cyan/10 blur-[150px] opacity-40 animate-glow" />
          
          {/* Deep neon purple ambient flare */}
          <div className="absolute top-1/4 -right-40 w-[700px] h-[700px] rounded-full bg-neon-purple/5 blur-[170px] opacity-30" />
          
          {/* Deep pink ambient flare */}
          <div className="absolute bottom-10 left-1/3 w-[500px] h-[500px] rounded-full bg-neon-pink/5 blur-[140px] opacity-20" />
        </div>

        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <ErrorBoundary>
                {children}
                <ClientOnlyWidgets />
              </ErrorBoundary>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
