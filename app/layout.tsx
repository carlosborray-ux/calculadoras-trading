import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trading Calculators",
  description: "Financial calculators for traders — Drawdown Recovery, Compound Interest, Equity Simulator",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ minHeight: '100vh', background: 'var(--bg)' }}>{children}</body>
    </html>
  );
}
