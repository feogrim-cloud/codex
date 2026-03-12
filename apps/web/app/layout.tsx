import "./globals.css";
import Link from "next/link";
import type { ReactNode } from "react";

const nav = [
  ["Dashboard", "/projects"],
  ["Queries", "/analytics/queries"],
  ["URLs", "/analytics/urls"],
  ["Exports", "/exports"],
  ["Admin", "/admin/jobs"]
] as const;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <div className="min-h-screen">
          <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
              <Link href="/" className="font-semibold">SEO Pulse</Link>
              <nav className="flex gap-4 text-sm text-slate-300">
                {nav.map(([title, href]) => (
                  <Link key={href} href={href} className="hover:text-white">
                    {title}
                  </Link>
                ))}
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-7xl p-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
