import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { TreasuryProvider } from "@/context/TreasuryContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { KillSwitchBanner } from "@/components/layout/KillSwitchBanner";
import { WalletModal } from "@/components/layout/WalletModal";
import { Toaster } from "@/components/layout/Toaster";

export const metadata: Metadata = {
  title: {
    default: "PayPilot AI — Autonomous USDC Treasury on Solana",
    template: "%s · PayPilot AI",
  },
  description:
    "Autonomous stablecoin payroll guarded by strict on-chain rules. PayPilot verifies deliverables via read-only connectors, enforces hard spending caps and settles USDC payouts on Solana — without ever touching private keys.",
  authors: [{ name: "adelweb3", url: "https://github.com/adelweb3" }],
  keywords: ["Solana", "USDC", "treasury", "payroll", "AI agent", "non-custodial", "multisig"],
};

export const viewport: Viewport = {
  themeColor: "#060913",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen overflow-x-hidden">
        <TreasuryProvider>
          <Navbar />
          <KillSwitchBanner />
          <main>{children}</main>
          <Footer />
          <WalletModal />
          <Toaster />
        </TreasuryProvider>
      </body>
    </html>
  );
}
