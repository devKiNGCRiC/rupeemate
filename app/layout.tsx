import type { Metadata, Viewport } from "next";
import { Anek_Latin, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { AppDataProvider } from "@/components/AppDataProvider";
import AppLayout from "@/components/AppLayout";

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
    <html lang="en-IN">
      <body
        className={`${anek.variable} ${plex.variable} antialiased`}
      >
        <AppDataProvider>
          <AppLayout>{children}</AppLayout>
        </AppDataProvider>
      </body>
    </html>
  );
}
