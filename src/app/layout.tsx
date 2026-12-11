import type { Metadata } from "next";
import { Amiri, Noto_Naskh_Arabic, Plus_Jakarta_Sans, Scheherazade_New } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const notoNaskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-naskh",
  display: "swap",
});

const scheherazade = Scheherazade_New({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-scheherazade",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Noorani Qaida & Tajweed Academy — AI-Powered Arabic Reading",
  description:
    "Master Arabic letters, Harakaat, Noorani Qaida, and color-coded Tajweed rules with phoneme-level pronunciation assessment and qualified teacher verification.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${amiri.variable} ${notoNaskh.variable} ${scheherazade.variable}`}
    >
      <body className="min-h-screen bg-[#fbf9f2] text-[#14261c] antialiased">
        {children}
      </body>
    </html>
  );
}
