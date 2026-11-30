"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, KeyRound, PlayCircle } from "lucide-react";
import { VaultStrip } from "@/components/home/VaultStrip";

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
});

export function Hero() {
  const scrollToConsole = () => {
    document.getElementById("scenarios")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="relative overflow-hidden">
      {/* background: grid + animated spotlight */}
      <div className="pointer-events-none absolute inset-0">
        <div className="tech-grid absolute inset-0" />
        <div className="absolute left-1/2 top-[-12rem] h-[42rem] w-[64rem] animate-spotlight-drift rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.20),rgba(6,182,212,0.08)_45%,transparent_75%)] blur-2xl" />
        <div className="absolute right-[-10rem] top-40 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-obsidian" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pt-28">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div {...fade(0)} className="flex justify-center">
            <span className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-emerald-500/30 bg-emerald-500/[0.07] px-4 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-emerald-300 shadow-[0_0_24px_-6px_rgba(16,185,129,0.5)] sm:text-[11px]">
              <span className="absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.08),transparent)] bg-[length:200%_100%]" />
              <KeyRound className="relative h-3.5 w-3.5" />
              <span className="relative">NON-CUSTODIAL ARCHITECTURE • AI NEVER HOLDS PRIVATE KEYS</span>
            </span>
          </motion.div>

          <motion.h1
            {...fade(0.08)}
            className="mt-7 text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[64px]"
          >
            Autonomous Stablecoin Payroll, <span className="text-gradient">Guarded by Strict On-Chain Rules.</span>
          </motion.h1>

          <motion.p {...fade(0.16)} className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-slate-400 sm:text-lg">
            Define exact payout conditions in plain English. PayPilot verifies deliverables via bots, APIs &amp; on-chain proofs, enforces hard
            smart-contract spending caps, and executes USDC payouts on Solana.
          </motion.p>

          <motion.div {...fade(0.24)} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/product" className="btn-primary w-full px-6 py-3.5 sm:w-auto">
              Launch Treasury Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button type="button" onClick={scrollToConsole} className="btn-secondary w-full px-6 py-3.5 sm:w-auto">
              <PlayCircle className="h-4 w-4 text-emerald-400" />
              Test 6 Live Scenarios
            </button>
          </motion.div>
        </div>

        <motion.div {...fade(0.34)} className="mt-14 sm:mt-16">
          <VaultStrip />
        </motion.div>
      </div>
    </section>
  );
}
