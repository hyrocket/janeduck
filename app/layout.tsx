import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { BottomNav } from "@/components/ui/nav";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://janeduck.com"),
  title: "JaneDuck — AI Writing Coach",
  description: "Vocabulary in action. AI writing coach for English learners.",
  openGraph: {
    title: "JaneDuck — AI Writing Coach",
    description: "Vocabulary in action. AI writing coach for English learners.",
    url: "https://janeduck.com",
    siteName: "JaneDuck",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "JaneDuck — AI Writing Coach",
    description: "Vocabulary in action. AI writing coach for English learners.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <BottomNav />
      </body>
    </html>
  );
}
