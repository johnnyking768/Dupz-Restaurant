import type { Metadata } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import { AppProvider } from "@/components/providers/app-provider";
import { ChatWidget } from "@/components/public/chat-widget";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "DUPZ RESTAURANT | Premium Ordering, Reservations, and Operations",
    template: "%s | DUPZ RESTAURANT",
  },
  description:
    "A premium full-stack restaurant ordering, reservation, loyalty, kitchen, and management platform.",
  openGraph: {
    title: "DUPZ RESTAURANT",
    description:
      "Order chef-led dishes, reserve a table, track delivery, and manage restaurant operations.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=82",
        width: 1600,
        height: 1000,
        alt: "A premium dinner table filled with colorful dishes",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full bg-cream text-charcoal">
        <AppProvider>
          <SiteHeader />
          <main className="min-h-screen">{children}</main>
          <SiteFooter />
          <ChatWidget />
        </AppProvider>
      </body>
    </html>
  );
}
