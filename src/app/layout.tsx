import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { APP_CONFIG } from "@/lib/appConfig";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${APP_CONFIG.name} — CBSE Class 6–8 French & German Chapter Tutor`,
  description: APP_CONFIG.tagline,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_CONFIG.name,
  },
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900 flex flex-col">
        <div className="flex-1">{children}</div>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-4xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <strong>{APP_CONFIG.name}</strong> • Private AI study companion for
              your own legally owned CBSE textbooks.
            </p>
            <div className="flex items-center gap-4 font-semibold text-slate-600">
              <Link href="/" className="hover:text-indigo-700">
                Home
              </Link>
              <Link href="/progress" className="hover:text-indigo-700">
                Progress
              </Link>
              {APP_CONFIG.paymentsEnabled && (
                <Link href="/pricing" className="hover:text-indigo-700">
                  Exam Passes
                </Link>
              )}
              <Link href="/legal" className="hover:text-indigo-700">
                Privacy &amp; Copyright
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
