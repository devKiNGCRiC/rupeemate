import type { Metadata, Viewport } from "next";
import { Anek_Latin, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { AppDataProvider } from "@/components/AppDataProvider";
import ServiceWorker from "@/components/ServiceWorker";

// Anek Latin (Ek Type, Mumbai): variable width, condensed for headings.
const anek = Anek_Latin({
  variable: "--font-anek",
  subsets: ["latin"],
  axes: ["wdth"],
});

// IBM Plex Sans: tabular figures for every amount.
const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const description =
  "RupeeMate is a private expense tracker for India. Log expenses in rupees, set monthly budgets and see where your money goes. Your data stays in your browser.";

export const metadata: Metadata = {
  title: {
    default: "RupeeMate - Expense Tracker",
    template: "%s | RupeeMate",
  },
  description,
  applicationName: "RupeeMate",
  appleWebApp: { capable: true, title: "RupeeMate", statusBarStyle: "default" },
  openGraph: {
    title: "RupeeMate - Expense Tracker",
    description,
    siteName: "RupeeMate",
    type: "website",
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF6EF",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Font variables go on the root element so the :root theme tokens (--font-sans etc.) can resolve them
    <html lang="en-IN" className={`${anek.variable} ${plex.variable}`}>
      <body className="antialiased">
        <AppDataProvider>
          {children}
        </AppDataProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
